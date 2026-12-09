import type { Hono } from "hono";
import type { Pool } from "pg";
import { z } from "zod";
import {
  normalizePermissions,
  type AuthSessionPayload,
  type LeaderPermissions,
} from "../middleware/auth";
import { hashLeaderPassword } from "../utils/passwordHash";

const leaderPermissionsSchema = z.object({
  canViewStudents: z.boolean(),
  canViewSensitivePII: z.boolean(),
  canReviewRequests: z.boolean(),
  canApproveRequests: z.boolean(),
  canAssignRequests: z.boolean(),
  canResolveRequests: z.boolean(),
  canSendTargetedPush: z.boolean(),
});

const updateLeaderSchema = z.object({
  email: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Invalid email"
    ),
  displayName: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(100),
  assignedFloor: z.union([z.literal(1), z.literal(2), z.literal(3), z.null()]),
  isActive: z.boolean(),
  password: z.string().trim().optional(),
  permissions: leaderPermissionsSchema,
});

interface DbLeaderRow {
  id: string;
  slot_number: 1 | 2 | 3;
  email: string;
  display_name: string;
  title: string;
  assigned_floor: 1 | 2 | 3 | null;
  password_hash: string;
  is_active: boolean;
  permissions: Partial<LeaderPermissions>;
  updated_by: string;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapLeaderRow(row: DbLeaderRow) {
  return {
    id: row.id,
    slotNumber: Number(row.slot_number) as 1 | 2 | 3,
    email: row.email,
    displayName: row.display_name,
    title: row.title,
    assignedFloor:
      row.assigned_floor === null ? null : (Number(row.assigned_floor) as 1 | 2 | 3),
    isActive: Boolean(row.is_active),
    hasPassword: Boolean(row.password_hash && row.password_hash.length > 0),
    permissions: normalizePermissions(row.permissions),
    updatedBy: row.updated_by,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export function registerLeaderRoutes(
  app: Hono,
  pool: Pool,
  options: {
    verifyToken: (authHeader: string | undefined) => AuthSessionPayload | null;
    adminEmail?: string;
  }
): void {
  const { verifyToken, adminEmail } = options;

  app.get("/api/v1/leaders", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Admin sign-in required." },
        401
      );
    }
    if (session.role !== "admin" && session.role !== "staff") {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Only Admin or Staff can inspect Student Leader accounts.",
        },
        403
      );
    }

    const res = await pool.query<DbLeaderRow>(
      `SELECT * FROM student_leaders ORDER BY slot_number ASC`
    );
    return c.json(res.rows.map(mapLeaderRow));
  });

  app.put("/api/v1/leaders/:slot", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Admin sign-in required." },
        401
      );
    }
    if (session.role !== "admin") {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Only Super Admin can configure Student Leader accounts and RBAC.",
        },
        403
      );
    }

    const slot = Number(c.req.param("slot"));
    if (slot !== 1 && slot !== 2 && slot !== 3) {
      return c.json(
        { title: "Validation Failed", status: 400, detail: "Leader slot must be 1, 2, or 3." },
        400
      );
    }

    const body = await c.req.json().catch(() => null);
    const parsed = updateLeaderSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: parsed.error.issues[0]?.message ?? "Invalid leader configuration",
        },
        400
      );
    }

    const d = parsed.data;
    const normalizedEmail = d.email.trim().toLowerCase();
    if (
      normalizedEmail &&
      adminEmail &&
      normalizedEmail === adminEmail.trim().toLowerCase()
    ) {
      return c.json(
        {
          title: "Conflict",
          status: 409,
          detail: "Leader email cannot be the same as the Super Admin email.",
        },
        409
      );
    }

    const existingRes = await pool.query<DbLeaderRow>(
      `SELECT * FROM student_leaders WHERE slot_number = $1`,
      [slot]
    );
    if (existingRes.rowCount === 0) {
      return c.json({ title: "Not Found", status: 404, detail: "Leader slot not found." }, 404);
    }
    const existing = existingRes.rows[0];

    let nextPasswordHash = existing.password_hash;
    if (d.password && d.password.length > 0) {
      if (d.password.length < 8) {
        return c.json(
          {
            title: "Validation Failed",
            status: 400,
            detail: "Leader password must be at least 8 characters.",
          },
          400
        );
      }
      nextPasswordHash = hashLeaderPassword(d.password);
    }

    if (d.isActive && (!normalizedEmail || !nextPasswordHash)) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: "Active Student Leader requires both an email and a password.",
        },
        400
      );
    }

    try {
      const res = await pool.query<DbLeaderRow>(
        `UPDATE student_leaders
         SET email = $2,
             display_name = $3,
             title = $4,
             assigned_floor = $5,
             is_active = $6,
             password_hash = $7,
             permissions = $8::jsonb,
             updated_by = $9,
             updated_at = NOW()
         WHERE slot_number = $1
         RETURNING *`,
        [
          slot,
          normalizedEmail,
          d.displayName,
          d.title,
          d.assignedFloor,
          d.isActive,
          nextPasswordHash,
          JSON.stringify(d.permissions),
          session.sub,
        ]
      );
      return c.json(mapLeaderRow(res.rows[0]));
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "23505") {
        return c.json(
          {
            title: "Conflict",
            status: 409,
            detail: "Another Student Leader slot already uses this email.",
          },
          409
        );
      }
      throw err;
    }
  });
}
