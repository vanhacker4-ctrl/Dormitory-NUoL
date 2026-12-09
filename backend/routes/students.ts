import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import type { Pool } from "pg";
import {
  hasRolePermission,
  type AuthSessionPayload,
} from "../middleware/auth";
import {
  COMMON_ROOM_CODES,
  DEMO_SEED,
  mapPgError,
  mapRowToDto,
  SELECT_ALL_SQL,
  studentPayloadSchema,
  transferSchema,
  VALID_ROOM_CODES,
  type DbStudentRow,
} from "../services/studentSeed";

export function registerStudentRoutes(
  app: Hono,
  pool: Pool,
  verifyToken: (authHeader: string | undefined) => AuthSessionPayload | null
): void {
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

  // Middleware guarding all admin/staff/leader student routes
  app.use("/api/v1/students", async (c, next) => {
    const session = verifyToken(c.req.header("authorization"));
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
    const session = verifyToken(c.req.header("authorization"));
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
    const session = c.get("adminSession" as never) as AuthSessionPayload;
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
    const session = c.get("adminSession" as never) as AuthSessionPayload;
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
    const session = c.get("adminSession" as never) as AuthSessionPayload;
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
    const session = c.get("adminSession" as never) as AuthSessionPayload;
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
}
