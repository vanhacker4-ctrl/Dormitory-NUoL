import { Hono } from "hono";
import type { Pool } from "pg";
import type { DormitoryRuntimeEnv } from "../config/env";

export function registerHealthRoutes(
  app: Hono,
  pool: Pool,
  runtimeEnv: DormitoryRuntimeEnv
): void {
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
}
