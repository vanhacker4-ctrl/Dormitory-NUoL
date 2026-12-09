import { z } from "zod";

export const COMMON_ROOM_CODES = new Set(["101", "120", "212", "301"]);
export const VALID_ROOM_CODES = new Set(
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

export const studentPayloadSchema = z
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
    checkInDate: z
      .string()
      .trim()
      .refine(isValidIsoDate, "Invalid check-in date"),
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

export const transferSchema = z.object({
  targetBuilding: z.string().trim().min(1),
  targetFloor: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  targetRoomNumber: z.string().trim().min(1),
  targetBedNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export interface DbStudentRow {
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

export function mapRowToDto(row: DbStudentRow) {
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

export function mapPgError(err: unknown): { status: 400 | 409 | 500; detail: string } {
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

export const SELECT_ALL_SQL = `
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

export const DEMO_SEED = [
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
