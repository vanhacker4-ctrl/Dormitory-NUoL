import { Hono } from "hono";
import type { Pool } from "pg";
import type { DormitoryRuntimeEnv } from "../config/env";
import {
  matchConfiguredCredential,
  normalizePermissions,
  signAdminToken,
  type LeaderPermissions,
} from "../middleware/auth";
import { verifyLeaderPassword } from "../utils/passwordHash";

/**
 * Admin / Staff / Student Leader sign-in endpoint issuing a signed HMAC bearer token.
 */
export function registerAuthRoutes(
  app: Hono,
  pool: Pool,
  runtimeEnv: DormitoryRuntimeEnv
): void {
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
    const token = signAdminToken(
      {
        sub: identifier,
        role,
        displayName,
        exp: expiresAt,
        leaderSlot,
        assignedFloor,
        permissions,
      },
      runtimeEnv.ADMIN_AUTH_SECRET
    );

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
}
