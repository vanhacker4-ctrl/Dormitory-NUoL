import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Pool } from "pg";
import { types } from "pg";
import { z } from "zod";
import {
  hasRolePermission,
  normalizePermissions,
  registerDormitoryModules,
  type AuthSessionPayload,
  type LeaderPermissions,
} from "./dormitoryModules";
import { verifyLeaderPassword } from "./passwordHash";

// Keep PostgreSQL DATE columns as exact YYYY-MM-DD strings without local TZ shifts
types.setTypeParser(1082, (val: string) => val);

const COMMON_ROOM_CODES = new Set(["101", "120", "212", "301"]);
const VALID_ROOM_CODES = new Set(
  [1, 2, 3].flatMap((fl) =>
    Array.from({ length: 20 }, (_, i) => String(fl * 100 + i + 1))
  )
);

const PHONE_REGEX = /^(\+?\d{1,3}[\s-]?)?0?\d[\d\s-]{6,13}\d$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const studentPayloadSchema = z
  .object({
    studentId: z.string().trim().min(1, "Student ID is required").max(40),
    fullName: z.string().trim().min(1, "Full name is required").max(120),
    gender: z.enum(["male", "female", "other"]),
    dateOfBirth: z
      .string()
      .trim()
      .refine(isValidIsoDate, "Invalid date of birth"),
    nationality: z.string().trim().min(1).max(60),
    phoneNumber: z
      .string()
      .trim()
      .refine(
        (val) =>
          PHONE_REGEX.test(val) &&
          val.replace(/\D/g, "").length >= 8 &&
          val.replace(/\D/g, "").length <= 15,
        "Invalid phone number format"
      ),
    email: z.string().trim().email("Invalid email format"),
    profilePhoto: z.string().max(400_000).default(""),
    university: z.string().trim().min(1).max(150),
    faculty: z.string().trim().min(1).max(150),
    major: z.string().trim().min(1).max(150),
    academicYear: z.union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(6),
    ]),
    scholarshipStatus: z.enum(["full", "partial", "self_funded"]),
    building: z.string().trim().min(1).max(120),
    floor: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    roomNumber: z.string().trim().min(1),
    bedNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    checkInDate: z.string().trim().refine(isValidIsoDate, "Invalid check-in date"),
    expectedCheckOutDate: z
      .string()
      .trim()
      .refine(isValidIsoDate, "Invalid check-out date"),
    accommodationStatus: z.enum(["staying", "checked_out", "pending"]),
  })
  .superRefine((data, ctx) => {
    if (data.expectedCheckOutDate <= data.checkInDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedCheckOutDate"],
        message: "Expected check-out date must be after check-in date",
      });
    }
    if (
      !VALID_ROOM_CODES.has(data.roomNumber) ||
      !data.roomNumber.startsWith(String(data.floor))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roomNumber"],
        message: "Room does not match selected floor",
      });
    }
    if (COMMON_ROOM_CODES.has(data.roomNumber)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roomNumber"],
        message: "Shared/common rooms cannot be assigned beds",
      });
    }
  });

const transferSchema = z.object({
  targetBuilding: z.string().trim().min(1),
  targetFloor: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  targetRoomNumber: z.string().trim().min(1),
  targetBedNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

type AdminTokenPayload = AuthSessionPayload;

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.byteLength !== bufB.byteLength) return false;
  return timingSafeEqual(bufA, bufB);
}

export interface DormitoryRuntimeEnv {
  ADMIN_AUTH_SECRET: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSCODE: string;
  STAFF_EMAIL?: string;
  STAFF_PASSCODE: string;
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_KEY: string;
  VAPID_SUBJECT?: string;
  NEON_BRANCH?: string;
  onBackgroundTask?: (promise: Promise<unknown>) => void;
}

export function validateDormitoryRuntimeEnv(
  runtimeEnv: Partial<DormitoryRuntimeEnv>
): void {
  const requiredKeys: Array<keyof DormitoryRuntimeEnv> = [
    "ADMIN_AUTH_SECRET",
    "ADMIN_PASSCODE",
    "STAFF_PASSCODE",
    "VAPID_PUBLIC_KEY",
    "VAPID_PRIVATE_KEY",
  ];

  const missing = requiredKeys.filter((key) => {
    const val = runtimeEnv[key];
    return typeof val !== "string" || val.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required backend environment variables: ${missing.join(", ")}. ` +
        `Copy .env.example to .env.local (or .dev.vars for Wrangler) and configure them.`
    );
  }
}

export function createDormitoryApp(
  pool: Pool,
  runtimeEnv: DormitoryRuntimeEnv
): Hono {
  validateDormitoryRuntimeEnv(runtimeEnv);
function signAdminToken(payload: AdminTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", runtimeEnv.ADMIN_AUTH_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyAdminToken(authHeader: string | undefined): AdminTokenPayload | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = createHmac("sha256", runtimeEnv.ADMIN_AUTH_SECRET)
    .update(encoded)
    .digest("base64url");
  if (!safeEqualString(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminTokenPayload;
    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now() ||
      (parsed.role !== "admin" &&
        parsed.role !== "staff" &&
        parsed.role !== "leader")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface DbStudentRow {
  id: string;
  student_id: string;
  full_name: string;
  gender: "male" | "female" | "other";
  date_of_birth: string;
  nationality: string;
  phone_number: string;
  email: string;
  profile_photo: string;
  university: string;
  faculty: string;
  major: string;
  academic_year: number;
  scholarship_status: "full" | "partial" | "self_funded";
  building: string;
  floor: number;
  room_number: string;
  bed_number: number;
  check_in_date: string;
  expected_check_out_date: string;
  accommodation_status: "staying" | "checked_out" | "pending";
  is_demo_data: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapRowToDto(row: DbStudentRow) {
  return {
    id: row.id,
    studentId: row.student_id,
    fullName: row.full_name,
    gender: row.gender,
    dateOfBirth: row.date_of_birth,
    nationality: row.nationality,
    phoneNumber: row.phone_number,
    email: row.email,
    profilePhotoUrl: row.profile_photo ?? "",
    university: row.university,
    faculty: row.faculty,
    major: row.major,
    academicYear: row.academic_year,
    scholarshipStatus: row.scholarship_status,
    building: row.building,
    floor: row.floor,
    roomNumber: row.room_number,
    bedNumber: row.bed_number,
    checkInDate: row.check_in_date,
    expectedCheckOutDate: row.expected_check_out_date,
    accommodationStatus: row.accommodation_status,
    isDemoData: row.is_demo_data,
    createdAtUtc:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updatedAtUtc:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

function mapPgError(err: unknown): { status: 400 | 409 | 500; detail: string } {
  const pgErr = err as { code?: string; constraint?: string; message?: string };
  if (pgErr?.code === "23505") {
    if (pgErr.constraint?.includes("student_id")) {
      return { status: 409, detail: "This Student ID already exists." };
    }
    if (pgErr.constraint?.includes("room_bed")) {
      return {
        status: 409,
        detail: "This bed is already occupied by another student.",
      };
    }
    return { status: 409, detail: "Duplicate record conflict in database." };
  }
  if (pgErr?.code === "23514") {
    return { status: 400, detail: "Data violates database check constraint." };
  }
  return { status: 500, detail: "Unexpected database error." };
}

const DEMO_SEED = [
  {
    id: "demo-stu-001",
    studentId: "NUOL-2026-001",
    fullName: "សុខ ដារ៉ា (Sok Dara)",
    gender: "male",
    dateOfBirth: "2004-05-14",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2001",
    email: "sok.dara@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Computer Engineering",
    academicYear: 3,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 2,
    roomNumber: "201",
    bedNumber: 1,
    checkInDate: "2026-09-01",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-002",
    studentId: "NUOL-2026-002",
    fullName: "សំអាត វិបុល (Samat Vibol)",
    gender: "male",
    dateOfBirth: "2005-02-19",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2002",
    email: "somath.vibol@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Information Technology",
    academicYear: 2,
    scholarshipStatus: "partial",
    building: "Dong Dok Dormitory A",
    floor: 2,
    roomNumber: "201",
    bedNumber: 2,
    checkInDate: "2026-09-01",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-003",
    studentId: "NUOL-2026-003",
    fullName: "ចាន់ធី សុភា (Chanthy Sophea)",
    gender: "female",
    dateOfBirth: "2004-11-08",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2003",
    email: "chanthy.sophea@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Economics & Business",
    major: "Finance & Banking",
    academicYear: 3,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 2,
    roomNumber: "205",
    bedNumber: 1,
    checkInDate: "2026-09-02",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-004",
    studentId: "NUOL-2026-004",
    fullName: "ខឹម ចន្ទ្រា (Khem Chantrea)",
    gender: "female",
    dateOfBirth: "2005-07-23",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2004",
    email: "khem.chantrea@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Architecture",
    major: "Urban Architecture",
    academicYear: 2,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 2,
    roomNumber: "205",
    bedNumber: 2,
    checkInDate: "2026-09-03",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-005",
    studentId: "NUOL-2026-005",
    fullName: "លី ម៉េងហួរ (Ly Menghour)",
    gender: "male",
    dateOfBirth: "2003-09-12",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2005",
    email: "ly.menghour@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Natural Sciences",
    major: "Applied Mathematics",
    academicYear: 4,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 1,
    roomNumber: "104",
    bedNumber: 1,
    checkInDate: "2026-09-01",
    expectedCheckOutDate: "2027-07-15",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-006",
    studentId: "NUOL-2026-006",
    fullName: "ភួង សុខហេង (Phuong Sokheng)",
    gender: "male",
    dateOfBirth: "2006-01-30",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2006",
    email: "phuong.sokheng@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Civil Engineering",
    academicYear: 1,
    scholarshipStatus: "partial",
    building: "Dong Dok Dormitory A",
    floor: 1,
    roomNumber: "105",
    bedNumber: 1,
    checkInDate: "2026-09-05",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-007",
    studentId: "NUOL-2026-007",
    fullName: "រស្មី កញ្ញា (Reaksmey Kagna)",
    gender: "female",
    dateOfBirth: "2003-04-04",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2007",
    email: "reaksmey.kagna@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Law & Political Science",
    major: "International Relations",
    academicYear: 4,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 3,
    roomNumber: "307",
    bedNumber: 1,
    checkInDate: "2026-09-01",
    expectedCheckOutDate: "2027-06-30",
    accommodationStatus: "staying",
  },
  {
    id: "demo-stu-008",
    studentId: "NUOL-2026-008",
    fullName: "សុវណ្ណ ប៊ុនធឿន (Sovann Bunthoeun)",
    gender: "male",
    dateOfBirth: "2004-08-18",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 2008",
    email: "sovann.b@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Agriculture",
    major: "Agronomy",
    academicYear: 3,
    scholarshipStatus: "partial",
    building: "Dong Dok Dormitory A",
    floor: 3,
    roomNumber: "309",
    bedNumber: 2,
    checkInDate: "2026-09-10",
    expectedCheckOutDate: "2027-07-01",
    accommodationStatus: "pending",
  },
  {
    id: "demo-stu-009",
    studentId: "NUOL-2025-109",
    fullName: "វណ្ណា ស្រីនីត (Vanna Sreynith)",
    gender: "female",
    dateOfBirth: "2002-12-01",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 1909",
    email: "vanna.sreynith@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Letters",
    major: "English Literature",
    academicYear: 4,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: 1,
    roomNumber: "109",
    bedNumber: 1,
    checkInDate: "2025-09-01",
    expectedCheckOutDate: "2026-07-30",
    accommodationStatus: "checked_out",
  },
  {
    id: "demo-stu-010",
    studentId: "NUOL-2025-214",
    fullName: "ប៊ុន ម៉េងលី (Bun Mengly)",
    gender: "male",
    dateOfBirth: "2003-03-22",
    nationality: "Cambodian",
    phoneNumber: "+856 20 5510 1914",
    email: "bun.mengly@nuol.edu.la",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Social Sciences",
    major: "Public Administration",
    academicYear: 4,
    scholarshipStatus: "partial",
    building: "Dong Dok Dormitory A",
    floor: 2,
    roomNumber: "216",
    bedNumber: 1,
    checkInDate: "2025-09-05",
    expectedCheckOutDate: "2026-08-15",
    accommodationStatus: "checked_out",
  },
];

const SELECT_ALL_SQL = `
  SELECT
    id, student_id, full_name, gender,
    TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
    nationality, phone_number, email, profile_photo,
    university, faculty, major, academic_year, scholarship_status,
    building, floor, room_number, bed_number,
    TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
    TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
    accommodation_status, is_demo_data, created_at, updated_at
  FROM students
`;

const app = new Hono();

app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (c) =>
  c.json({
    service: "nuol-dormitory-api",
    status: "ok",
    branch: runtimeEnv.NEON_BRANCH ?? "unknown",
  })
);

app.get("/api/v1/health", async (c) => {
  try {
    const res = await pool.query(
      "SELECT current_database() AS db, version() AS pg_version, COUNT(*)::int AS student_count FROM students"
    );
    const row = res.rows[0];
    return c.json({
      ok: true,
      database: row.db,
      branch: runtimeEnv.NEON_BRANCH ?? "unknown",
      studentCount: row.student_count,
    });
  } catch (err) {
    console.error("Health check error:", err);
    return c.json({ ok: false, error: "Database connection failed" }, 500);
  }
});

/**
 * Privacy-safe public room/bed occupancy feed (no student PII returned).
 */
app.get("/api/v1/availability", async (c) => {
  const res = await pool.query<{
    id: string;
    floor: number;
    room_number: string;
    bed_number: number;
    accommodation_status: "staying" | "pending" | "checked_out";
  }>(
    `SELECT id, floor, room_number, bed_number, accommodation_status
     FROM students
     ORDER BY room_number ASC, bed_number ASC`
  );

  return c.json(
    res.rows.map((r) => ({
      id: r.id,
      floor: r.floor,
      roomNumber: r.room_number,
      bedNumber: r.bed_number,
      accommodationStatus: r.accommodation_status,
    }))
  );
});

/**
 * Public student self-registration endpoint.
 * Always enforces accommodationStatus = 'pending'.
 */
app.post("/api/v1/students/self-register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const rawStudent = body?.student ?? body;
  const parsed = studentPayloadSchema.safeParse({
    ...rawStudent,
    accommodationStatus: "pending",
  });
  if (!parsed.success) {
    return c.json(
      {
        title: "Validation Failed",
        status: 400,
        detail: parsed.error.issues[0]?.message ?? "Invalid registration input",
      },
      400
    );
  }

  const d = parsed.data;
  const newId = `stu-${randomUUID()}`;
  try {
    const res = await pool.query<DbStudentRow>(
      `INSERT INTO students (
        id, student_id, full_name, gender, date_of_birth, nationality,
        phone_number, email, profile_photo, university, faculty, major,
        academic_year, scholarship_status, building, floor, room_number,
        bed_number, check_in_date, expected_check_out_date,
        accommodation_status, is_demo_data
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'pending',FALSE
      )
      RETURNING
        id, student_id, full_name, gender,
        TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        nationality, phone_number, email, profile_photo,
        university, faculty, major, academic_year, scholarship_status,
        building, floor, room_number, bed_number,
        TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
        TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
        accommodation_status, is_demo_data, created_at, updated_at`,
      [
        newId,
        d.studentId,
        d.fullName,
        d.gender,
        d.dateOfBirth,
        d.nationality,
        d.phoneNumber,
        d.email,
        d.profilePhoto,
        d.university,
        d.faculty,
        d.major,
        d.academicYear,
        d.scholarshipStatus,
        d.building,
        d.floor,
        d.roomNumber,
        d.bedNumber,
        d.checkInDate,
        d.expectedCheckOutDate,
      ]
    );
    return c.json(mapRowToDto(res.rows[0]), 201);
  } catch (err) {
    const mapped = mapPgError(err);
    return c.json(
      { title: "Registration Failed", status: mapped.status, detail: mapped.detail },
      mapped.status
    );
  }
});

function matchConfiguredCredential(
  identifier: string,
  secret: string,
  configuredEmail: string | undefined,
  fallbackUsername: string,
  expectedSecret: string
): boolean {
  if (!identifier || !secret || !expectedSecret) return false;
  const normalizedEmail = configuredEmail?.trim().toLowerCase();
  const idMatches = normalizedEmail
    ? identifier === normalizedEmail
    : identifier === fallbackUsername;
  return idMatches && safeEqualString(secret, expectedSecret);
}

/**
 * Admin / Staff sign-in endpoint issuing a signed HMAC bearer token.
 */
app.post("/api/v1/admin/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const identifier = String(body?.email ?? body?.username ?? "")
    .trim()
    .toLowerCase();
  const passcode = String(body?.password ?? body?.passcode ?? "").trim();

  let role: "admin" | "staff" | "leader" | null = null;
  let displayName = "";
  let leaderSlot: 1 | 2 | 3 | undefined;
  let assignedFloor: 1 | 2 | 3 | null | undefined;
  let permissions: LeaderPermissions | undefined;

  if (
    matchConfiguredCredential(
      identifier,
      passcode,
      runtimeEnv.ADMIN_EMAIL,
      "admin",
      runtimeEnv.ADMIN_PASSCODE
    )
  ) {
    role = "admin";
    displayName = runtimeEnv.ADMIN_EMAIL?.trim() || "Dormitory Super Admin";
  } else if (
    matchConfiguredCredential(
      identifier,
      passcode,
      runtimeEnv.STAFF_EMAIL,
      "staff",
      runtimeEnv.STAFF_PASSCODE
    )
  ) {
    role = "staff";
    displayName = runtimeEnv.STAFF_EMAIL?.trim() || "Dormitory Staff Operator";
  } else if (identifier && passcode) {
    try {
      const leaderRes = await pool.query<{
        slot_number: 1 | 2 | 3;
        email: string;
        display_name: string;
        assigned_floor: 1 | 2 | 3 | null;
        password_hash: string;
        is_active: boolean;
        permissions: Partial<LeaderPermissions>;
      }>(
        `SELECT slot_number, email, display_name, assigned_floor, password_hash, is_active, permissions
         FROM student_leaders
         WHERE LOWER(TRIM(email)) = $1 AND is_active = TRUE
         LIMIT 1`,
        [identifier]
      );
      const leader = leaderRes.rows[0];
      if (leader && verifyLeaderPassword(passcode, leader.password_hash)) {
        role = "leader";
        displayName = leader.display_name;
        leaderSlot = Number(leader.slot_number) as 1 | 2 | 3;
        assignedFloor =
          leader.assigned_floor === null
            ? null
            : (Number(leader.assigned_floor) as 1 | 2 | 3);
        permissions = normalizePermissions(leader.permissions);
      }
    } catch (err) {
      const pgErr = err as { code?: string; message?: string };
      console.error("[admin/login] Database lookup error:", pgErr?.message ?? err);
      const detail =
        pgErr?.code === "42P01"
          ? "Database schema is not initialized. Run `npm run db:migrate` first."
          : "Database connection failed. Check DATABASE_URL in .env.local.";
      return c.json(
        {
          title: "Service Unavailable",
          status: 503,
          detail,
        },
        503
      );
    }
  }

  if (!role) {
    return c.json(
      {
        title: "Unauthorized",
        status: 401,
        detail: "Invalid administrator or leader email or password.",
      },
      401
    );
  }

  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const token = signAdminToken({
    sub: identifier,
    role,
    displayName,
    exp: expiresAt,
    leaderSlot,
    assignedFloor,
    permissions,
  });

  return c.json({
    token,
    role,
    username: identifier,
    displayName,
    leaderSlot,
    assignedFloor,
    permissions,
    expiresAt: new Date(expiresAt).toISOString(),
  });
});

// Middleware guarding all admin/staff/leader student routes
app.use("/api/v1/students", async (c, next) => {
  const session = verifyAdminToken(c.req.header("authorization"));
  if (!session) {
    return c.json(
      { title: "Unauthorized", status: 401, detail: "Admin sign-in required." },
      401
    );
  }
  if (session.role === "leader") {
    if (c.req.method !== "GET" || !hasRolePermission(session, "canViewStudents")) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Student Leaders cannot modify student records directly.",
        },
        403
      );
    }
  }
  c.set("adminSession" as never, session as never);
  await next();
});

app.use("/api/v1/students/*", async (c, next) => {
  if (c.req.path === "/api/v1/students/self-register") {
    return next();
  }
  const session = verifyAdminToken(c.req.header("authorization"));
  if (!session) {
    return c.json(
      { title: "Unauthorized", status: 401, detail: "Admin sign-in required." },
      401
    );
  }
  if (session.role === "leader") {
    return c.json(
      {
        title: "Forbidden",
        status: 403,
        detail: "Only Admin or Staff can mutate student records.",
      },
      403
    );
  }
  c.set("adminSession" as never, session as never);
  await next();
});

app.get("/api/v1/students", async (c) => {
  const session = c.get("adminSession" as never) as AdminTokenPayload;
  const res = await pool.query<DbStudentRow>(
    `${SELECT_ALL_SQL} ORDER BY created_at DESC`
  );
  const canSeePII =
    session.role !== "leader" || hasRolePermission(session, "canViewSensitivePII");
  return c.json(
    res.rows.map((row) => {
      const dto = mapRowToDto(row);
      if (canSeePII) return dto;
      return {
        ...dto,
        phoneNumber: "•••• ••••",
        email: "***@***",
        dateOfBirth: "••••-••-••",
      };
    })
  );
});

app.post("/api/v1/students", async (c) => {
  const body = await c.req.json().catch(() => null);
  const rawStudent = body?.student ?? body;
  const parsed = studentPayloadSchema.safeParse(rawStudent);
  if (!parsed.success) {
    return c.json(
      {
        title: "Validation Failed",
        status: 400,
        detail: parsed.error.issues[0]?.message ?? "Invalid student payload",
      },
      400
    );
  }

  const d = parsed.data;
  const newId = `stu-${randomUUID()}`;
  try {
    const res = await pool.query<DbStudentRow>(
      `INSERT INTO students (
        id, student_id, full_name, gender, date_of_birth, nationality,
        phone_number, email, profile_photo, university, faculty, major,
        academic_year, scholarship_status, building, floor, room_number,
        bed_number, check_in_date, expected_check_out_date,
        accommodation_status, is_demo_data
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,FALSE
      )
      RETURNING
        id, student_id, full_name, gender,
        TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        nationality, phone_number, email, profile_photo,
        university, faculty, major, academic_year, scholarship_status,
        building, floor, room_number, bed_number,
        TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
        TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
        accommodation_status, is_demo_data, created_at, updated_at`,
      [
        newId,
        d.studentId,
        d.fullName,
        d.gender,
        d.dateOfBirth,
        d.nationality,
        d.phoneNumber,
        d.email,
        d.profilePhoto,
        d.university,
        d.faculty,
        d.major,
        d.academicYear,
        d.scholarshipStatus,
        d.building,
        d.floor,
        d.roomNumber,
        d.bedNumber,
        d.checkInDate,
        d.expectedCheckOutDate,
        d.accommodationStatus,
      ]
    );
    return c.json(mapRowToDto(res.rows[0]), 201);
  } catch (err) {
    const mapped = mapPgError(err);
    return c.json(
      { title: "Create Failed", status: mapped.status, detail: mapped.detail },
      mapped.status
    );
  }
});

app.put("/api/v1/students/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const rawStudent = body?.student ?? body;
  const parsed = studentPayloadSchema.safeParse(rawStudent);
  if (!parsed.success) {
    return c.json(
      {
        title: "Validation Failed",
        status: 400,
        detail: parsed.error.issues[0]?.message ?? "Invalid student payload",
      },
      400
    );
  }

  const d = parsed.data;
  try {
    const res = await pool.query<DbStudentRow>(
      `UPDATE students SET
        student_id = $2,
        full_name = $3,
        gender = $4,
        date_of_birth = $5,
        nationality = $6,
        phone_number = $7,
        email = $8,
        profile_photo = $9,
        university = $10,
        faculty = $11,
        major = $12,
        academic_year = $13,
        scholarship_status = $14,
        building = $15,
        floor = $16,
        room_number = $17,
        bed_number = $18,
        check_in_date = $19,
        expected_check_out_date = $20,
        accommodation_status = $21,
        is_demo_data = FALSE,
        updated_at = NOW()
      WHERE id = $1
      RETURNING
        id, student_id, full_name, gender,
        TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        nationality, phone_number, email, profile_photo,
        university, faculty, major, academic_year, scholarship_status,
        building, floor, room_number, bed_number,
        TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
        TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
        accommodation_status, is_demo_data, created_at, updated_at`,
      [
        id,
        d.studentId,
        d.fullName,
        d.gender,
        d.dateOfBirth,
        d.nationality,
        d.phoneNumber,
        d.email,
        d.profilePhoto,
        d.university,
        d.faculty,
        d.major,
        d.academicYear,
        d.scholarshipStatus,
        d.building,
        d.floor,
        d.roomNumber,
        d.bedNumber,
        d.checkInDate,
        d.expectedCheckOutDate,
        d.accommodationStatus,
      ]
    );
    if (res.rowCount === 0) {
      return c.json({ title: "Not Found", status: 404, detail: "Student not found." }, 404);
    }
    return c.json(mapRowToDto(res.rows[0]));
  } catch (err) {
    const mapped = mapPgError(err);
    return c.json(
      { title: "Update Failed", status: mapped.status, detail: mapped.detail },
      mapped.status
    );
  }
});

app.delete("/api/v1/students/:id", async (c) => {
  const session = c.get("adminSession" as never) as AdminTokenPayload;
  if (session.role !== "admin") {
    return c.json(
      {
        title: "Forbidden",
        status: 403,
        detail: "Only Administrators can delete student records.",
      },
      403
    );
  }

  const id = c.req.param("id");
  const res = await pool.query("DELETE FROM students WHERE id = $1", [id]);
  if (res.rowCount === 0) {
    return c.json({ title: "Not Found", status: 404, detail: "Student not found." }, 404);
  }
  return c.body(null, 204);
});

app.post("/api/v1/students/:id/transfer", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = transferSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        title: "Validation Failed",
        status: 400,
        detail: parsed.error.issues[0]?.message ?? "Invalid transfer request",
      },
      400
    );
  }

  const t = parsed.data;
  if (
    !VALID_ROOM_CODES.has(t.targetRoomNumber) ||
    !t.targetRoomNumber.startsWith(String(t.targetFloor)) ||
    COMMON_ROOM_CODES.has(t.targetRoomNumber)
  ) {
    return c.json(
      { title: "Invalid Room", status: 400, detail: "Invalid target room or floor." },
      400
    );
  }

  try {
    const res = await pool.query<DbStudentRow>(
      `UPDATE students SET
        building = $2,
        floor = $3,
        room_number = $4,
        bed_number = $5,
        accommodation_status = CASE
          WHEN accommodation_status = 'checked_out' THEN 'staying'
          ELSE accommodation_status
        END,
        is_demo_data = FALSE,
        updated_at = NOW()
      WHERE id = $1
      RETURNING
        id, student_id, full_name, gender,
        TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        nationality, phone_number, email, profile_photo,
        university, faculty, major, academic_year, scholarship_status,
        building, floor, room_number, bed_number,
        TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
        TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
        accommodation_status, is_demo_data, created_at, updated_at`,
      [id, t.targetBuilding, t.targetFloor, t.targetRoomNumber, t.targetBedNumber]
    );
    if (res.rowCount === 0) {
      return c.json({ title: "Not Found", status: 404, detail: "Student not found." }, 404);
    }
    return c.json(mapRowToDto(res.rows[0]));
  } catch (err) {
    const mapped = mapPgError(err);
    return c.json(
      { title: "Transfer Failed", status: mapped.status, detail: mapped.detail },
      mapped.status
    );
  }
});

app.post("/api/v1/students/:id/approve", async (c) => {
  const id = c.req.param("id");
  const res = await pool.query<DbStudentRow>(
    `UPDATE students SET
      accommodation_status = 'staying',
      updated_at = NOW()
    WHERE id = $1
    RETURNING
      id, student_id, full_name, gender,
      TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
      nationality, phone_number, email, profile_photo,
      university, faculty, major, academic_year, scholarship_status,
      building, floor, room_number, bed_number,
      TO_CHAR(check_in_date, 'YYYY-MM-DD') AS check_in_date,
      TO_CHAR(expected_check_out_date, 'YYYY-MM-DD') AS expected_check_out_date,
      accommodation_status, is_demo_data, created_at, updated_at`,
    [id]
  );
  if (res.rowCount === 0) {
    return c.json({ title: "Not Found", status: 404, detail: "Student not found." }, 404);
  }
  return c.json(mapRowToDto(res.rows[0]));
});

app.post("/api/v1/students/:id/reject", async (c) => {
  const session = c.get("adminSession" as never) as AdminTokenPayload;
  const id = c.req.param("id");
  const existing = await pool.query<{ accommodation_status: string }>(
    "SELECT accommodation_status FROM students WHERE id = $1",
    [id]
  );
  if (existing.rowCount === 0) {
    return c.json({ title: "Not Found", status: 404, detail: "Student not found." }, 404);
  }
  if (
    existing.rows[0].accommodation_status !== "pending" &&
    session.role !== "admin"
  ) {
    return c.json(
      { title: "Forbidden", status: 403, detail: "Only Administrators can delete active records." },
      403
    );
  }
  await pool.query("DELETE FROM students WHERE id = $1", [id]);
  return c.body(null, 204);
});

app.post("/api/v1/students/reset-demo", async (c) => {
  const session = c.get("adminSession" as never) as AdminTokenPayload;
  if (session.role !== "admin") {
    return c.json(
      { title: "Forbidden", status: 403, detail: "Only Administrators can reset demo data." },
      403
    );
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM students");
    for (const s of DEMO_SEED) {
      await client.query(
        `INSERT INTO students (
          id, student_id, full_name, gender, date_of_birth, nationality,
          phone_number, email, profile_photo, university, faculty, major,
          academic_year, scholarship_status, building, floor, room_number,
          bed_number, check_in_date, expected_check_out_date,
          accommodation_status, is_demo_data
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,TRUE
        )`,
        [
          s.id,
          s.studentId,
          s.fullName,
          s.gender,
          s.dateOfBirth,
          s.nationality,
          s.phoneNumber,
          s.email,
          s.profilePhoto,
          s.university,
          s.faculty,
          s.major,
          s.academicYear,
          s.scholarshipStatus,
          s.building,
          s.floor,
          s.roomNumber,
          s.bedNumber,
          s.checkInDate,
          s.expectedCheckOutDate,
          s.accommodationStatus,
        ]
      );
    }
    await client.query("COMMIT");
    const fresh = await client.query<DbStudentRow>(
      `${SELECT_ALL_SQL} ORDER BY created_at DESC`
    );
    return c.json(fresh.rows.map(mapRowToDto));
  } catch (err) {
    await client.query("ROLLBACK");
    const mapped = mapPgError(err);
    return c.json(
      { title: "Reset Failed", status: mapped.status, detail: mapped.detail },
      mapped.status
    );
  } finally {
    client.release();
  }
});

registerDormitoryModules(app, pool, {
  verifyToken: verifyAdminToken,
  adminEmail: runtimeEnv.ADMIN_EMAIL,
  vapid: {
    publicKey: runtimeEnv.VAPID_PUBLIC_KEY,
    privateKey: runtimeEnv.VAPID_PRIVATE_KEY,
    subject: runtimeEnv.VAPID_SUBJECT,
  },
  onBackgroundTask: runtimeEnv.onBackgroundTask,
});

return app;
}
