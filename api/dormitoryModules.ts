import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import type { Pool } from "pg";
import { z } from "zod";
import { hashLeaderPassword } from "./passwordHash";
import {
  dispatchTargetedWebPush,
  type NotificationCategory,
  type NotificationTargetType,
} from "./pushService";

export interface LeaderPermissions {
  canViewStudents: boolean;
  canViewSensitivePII: boolean;
  canReviewRequests: boolean;
  canApproveRequests: boolean;
  canAssignRequests: boolean;
  canResolveRequests: boolean;
  canSendTargetedPush: boolean;
}

export interface AuthSessionPayload {
  sub: string;
  role: "admin" | "staff" | "leader";
  displayName: string;
  exp: number;
  leaderSlot?: 1 | 2 | 3;
  assignedFloor?: 1 | 2 | 3 | null;
  permissions?: LeaderPermissions;
}

export const DEFAULT_LEADER_PERMISSIONS: LeaderPermissions = {
  canViewStudents: true,
  canViewSensitivePII: false,
  canReviewRequests: true,
  canApproveRequests: true,
  canAssignRequests: false,
  canResolveRequests: true,
  canSendTargetedPush: true,
};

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
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Invalid email"),
  displayName: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(100),
  assignedFloor: z.union([z.literal(1), z.literal(2), z.literal(3), z.null()]),
  isActive: z.boolean(),
  password: z.string().trim().optional(),
  permissions: leaderPermissionsSchema,
});

const createRequestSchema = z.object({
  studentId: z.string().trim().max(40).default(""),
  requesterName: z.string().trim().min(1, "Full name is required").max(120),
  requesterEmail: z.string().trim().email("Valid email is required"),
  requesterPhone: z.string().trim().max(30).default(""),
  floor: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  roomNumber: z.string().trim().min(1, "Room number is required").max(10),
  category: z.enum([
    "maintenance",
    "room_transfer",
    "facility",
    "complaint",
    "leave",
    "other",
  ]),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  title: z.string().trim().min(3, "Title is required").max(140),
  description: z.string().trim().min(5, "Description is required").max(2000),
});

const updateRequestStatusSchema = z.object({
  status: z.enum([
    "in_review",
    "approved",
    "in_progress",
    "resolved",
    "rejected",
  ]),
  note: z.string().trim().max(1000).default(""),
});

const assignRequestSchema = z.object({
  assignedLeaderId: z.string().trim().nullable(),
  note: z.string().trim().max(500).default(""),
});

const pushSubscribeSchema = z.object({
  endpoint: z.string().trim().url(),
  keys: z.object({
    p256dh: z.string().trim().min(1),
    auth: z.string().trim().min(1),
  }),
  subscriberRole: z
    .enum(["viewer", "student", "leader", "staff", "admin"])
    .default("student"),
  subscriberEmail: z.string().trim().max(160).default(""),
  subscriberFloor: z
    .union([z.literal(1), z.literal(2), z.literal(3), z.null()])
    .default(null),
  roomNumber: z.string().trim().max(10).default(""),
});

const pushPreferencesSchema = z.object({
  endpoint: z.string().trim().default(""),
  subscriberEmail: z.string().trim().default(""),
  enableRequestUpdates: z.boolean().default(true),
  enableAnnouncements: z.boolean().default(true),
  enableUrgentAlerts: z.boolean().default(true),
  floorFilter: z.enum(["all", "1", "2", "3"]).default("all"),
});

const sendPushSchema = z.object({
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(2).max(500),
  category: z
    .enum(["request_update", "announcement", "leader_alert", "system"])
    .default("announcement"),
  targetType: z
    .enum(["all", "role", "floor", "room", "email"])
    .default("all"),
  targetValue: z.string().trim().max(160).default(""),
  url: z.string().trim().max(240).default("/"),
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

interface DbRequestRow {
  id: string;
  request_code: string;
  student_id: string;
  requester_name: string;
  requester_email: string;
  requester_phone: string;
  floor: 1 | 2 | 3;
  room_number: string;
  category: string;
  priority: string;
  title: string;
  description: string;
  status: string;
  assigned_leader_id: string | null;
  resolution_note: string;
  reviewed_by: string;
  reviewed_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface DbRequestEventRow {
  id: string;
  request_id: string;
  actor_id: string;
  actor_role: string;
  actor_name: string;
  from_status: string;
  to_status: string;
  note: string;
  created_at: Date | string;
}

export function normalizePermissions(
  raw?: Partial<LeaderPermissions> | null
): LeaderPermissions {
  return {
    canViewStudents: raw?.canViewStudents ?? DEFAULT_LEADER_PERMISSIONS.canViewStudents,
    canViewSensitivePII: raw?.canViewSensitivePII ?? DEFAULT_LEADER_PERMISSIONS.canViewSensitivePII,
    canReviewRequests: raw?.canReviewRequests ?? DEFAULT_LEADER_PERMISSIONS.canReviewRequests,
    canApproveRequests: raw?.canApproveRequests ?? DEFAULT_LEADER_PERMISSIONS.canApproveRequests,
    canAssignRequests: raw?.canAssignRequests ?? DEFAULT_LEADER_PERMISSIONS.canAssignRequests,
    canResolveRequests: raw?.canResolveRequests ?? DEFAULT_LEADER_PERMISSIONS.canResolveRequests,
    canSendTargetedPush: raw?.canSendTargetedPush ?? DEFAULT_LEADER_PERMISSIONS.canSendTargetedPush,
  };
}

export function hasRolePermission(
  session: AuthSessionPayload | null,
  permission: keyof LeaderPermissions
): boolean {
  if (!session) return false;
  if (session.role === "admin" || session.role === "staff") return true;
  if (session.role === "leader") {
    return Boolean(session.permissions?.[permission]);
  }
  return false;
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

function mapRequestRow(row: DbRequestRow, events: DbRequestEventRow[] = []) {
  return {
    id: row.id,
    requestCode: row.request_code,
    studentId: row.student_id,
    requesterName: row.requester_name,
    requesterEmail: row.requester_email,
    requesterPhone: row.requester_phone,
    floor: Number(row.floor) as 1 | 2 | 3,
    roomNumber: row.room_number,
    category: row.category,
    priority: row.priority,
    title: row.title,
    description: row.description,
    status: row.status,
    assignedLeaderId: row.assigned_leader_id,
    resolutionNote: row.resolution_note,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    events: events.map((ev) => ({
      id: ev.id,
      requestId: ev.request_id,
      actorId: ev.actor_id,
      actorRole: ev.actor_role,
      actorName: ev.actor_name,
      fromStatus: ev.from_status,
      toStatus: ev.to_status,
      note: ev.note,
      createdAt: new Date(ev.created_at).toISOString(),
    })),
  };
}

function generateRequestCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `REQ-${year}-${suffix}`;
}

export function registerDormitoryModules(
  app: Hono,
  pool: Pool,
  options: {
    verifyToken: (authHeader: string | undefined) => AuthSessionPayload | null;
    adminEmail?: string;
    vapid: { publicKey: string; privateKey: string; subject?: string };
    onBackgroundTask?: (promise: Promise<unknown>) => void;
  }
): void {
  const { verifyToken, adminEmail, vapid, onBackgroundTask } = options;
  const trackBg = (p: Promise<unknown>) => {
    const safe = p.catch((err) => console.error("Background push task error:", err));
    onBackgroundTask?.(safe);
  };

  // ---------------------------------------------------------------------------
  // 1. Public VAPID Public Key (never exposes private key)
  // ---------------------------------------------------------------------------
  app.get("/api/v1/push/vapid-public-key", (c) =>
    c.json({ publicKey: vapid.publicKey })
  );

  // ---------------------------------------------------------------------------
  // 2. Student Requests (Public Submit + Track, Protected Review/Approve/Assign)
  // ---------------------------------------------------------------------------
  app.post("/api/v1/requests", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = createRequestSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: parsed.error.issues[0]?.message ?? "Invalid request payload",
        },
        400
      );
    }

    const d = parsed.data;
    if (!d.roomNumber.startsWith(String(d.floor))) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: "Room number must belong to the selected floor.",
        },
        400
      );
    }

    const id = `req-${randomUUID()}`;
    const requestCode = generateRequestCode();
    const res = await pool.query<DbRequestRow>(
      `INSERT INTO student_requests (
        id, request_code, student_id, requester_name, requester_email, requester_phone,
        floor, room_number, category, priority, title, description, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'submitted')
      RETURNING *`,
      [
        id,
        requestCode,
        d.studentId,
        d.requesterName,
        d.requesterEmail.toLowerCase(),
        d.requesterPhone,
        d.floor,
        d.roomNumber,
        d.category,
        d.priority,
        d.title,
        d.description,
      ]
    );

    const eventRes = await pool.query<DbRequestEventRow>(
      `INSERT INTO student_request_events (
        id, request_id, actor_id, actor_role, actor_name, from_status, to_status, note
      ) VALUES ($1,$2,$3,'student',$4,'','submitted',$5)
      RETURNING *`,
      [
        `evt-${randomUUID()}`,
        id,
        d.requesterEmail.toLowerCase(),
        d.requesterName,
        "Request submitted by student",
      ]
    );

    // Fire real targeted push to floor & admin subscribers (best effort, logged in DB)
    const category: NotificationCategory =
      d.priority === "urgent" ? "leader_alert" : "request_update";
    const pushTitle = `New ${d.category.replace("_", " ")} request (${requestCode})`;
    const pushBody = `Room ${d.roomNumber} · ${d.title}`;
    trackBg(
      Promise.allSettled([
        dispatchTargetedWebPush(pool, vapid, {
          title: pushTitle,
          body: pushBody,
          category,
          targetType: "role",
          targetValue: "admin",
          url: "/#/admin",
          relatedRequestId: id,
          createdBy: d.requesterEmail.toLowerCase(),
          createdByRole: "student",
        }),
        dispatchTargetedWebPush(pool, vapid, {
          title: pushTitle,
          body: pushBody,
          category,
          targetType: "floor",
          targetValue: String(d.floor),
          url: "/#/admin",
          relatedRequestId: id,
          createdBy: d.requesterEmail.toLowerCase(),
          createdByRole: "student",
        }),
      ])
    );

    return c.json(mapRequestRow(res.rows[0], eventRes.rows), 201);
  });

  app.get("/api/v1/requests/track", async (c) => {
    const code = (c.req.query("code") ?? "").trim().toUpperCase();
    const email = (c.req.query("email") ?? "").trim().toLowerCase();
    if (!code || !email) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: "Request code and email are required.",
        },
        400
      );
    }

    const reqRes = await pool.query<DbRequestRow>(
      `SELECT * FROM student_requests
       WHERE UPPER(TRIM(request_code)) = $1 AND LOWER(TRIM(requester_email)) = $2`,
      [code, email]
    );
    if (reqRes.rowCount === 0) {
      return c.json(
        {
          title: "Not Found",
          status: 404,
          detail: "No matching request found for that code and email.",
        },
        404
      );
    }

    const row = reqRes.rows[0];
    const eventsRes = await pool.query<DbRequestEventRow>(
      `SELECT * FROM student_request_events WHERE request_id = $1 ORDER BY created_at ASC`,
      [row.id]
    );

    return c.json(mapRequestRow(row, eventsRes.rows));
  });

  app.get("/api/v1/requests", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Sign-in required." },
        401
      );
    }
    if (!hasRolePermission(session, "canReviewRequests")) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Your account lacks permission to review student requests.",
        },
        403
      );
    }

    const floorScope =
      session.role === "leader" && session.assignedFloor
        ? session.assignedFloor
        : null;

    const reqRes = floorScope
      ? await pool.query<DbRequestRow>(
          `SELECT * FROM student_requests
           WHERE floor = $1 OR assigned_leader_id = $2
           ORDER BY created_at DESC LIMIT 200`,
          [floorScope, `leader-${session.leaderSlot ?? 0}`]
        )
      : await pool.query<DbRequestRow>(
          `SELECT * FROM student_requests ORDER BY created_at DESC LIMIT 200`
        );

    const requestIds = reqRes.rows.map((r) => r.id);
    const eventsByReq = new Map<string, DbRequestEventRow[]>();
    if (requestIds.length > 0) {
      const evRes = await pool.query<DbRequestEventRow>(
        `SELECT * FROM student_request_events
         WHERE request_id = ANY($1::text[])
         ORDER BY created_at ASC`,
        [requestIds]
      );
      for (const ev of evRes.rows) {
        const list = eventsByReq.get(ev.request_id) ?? [];
        list.push(ev);
        eventsByReq.set(ev.request_id, list);
      }
    }

    return c.json(
      reqRes.rows.map((r) => mapRequestRow(r, eventsByReq.get(r.id) ?? []))
    );
  });

  app.patch("/api/v1/requests/:id/status", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Sign-in required." },
        401
      );
    }

    const id = c.req.param("id");
    const body = await c.req.json().catch(() => null);
    const parsed = updateRequestStatusSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: parsed.error.issues[0]?.message ?? "Invalid status payload",
        },
        400
      );
    }

    const { status: nextStatus, note } = parsed.data;
    const neededPerm: keyof LeaderPermissions =
      nextStatus === "approved" || nextStatus === "rejected"
        ? "canApproveRequests"
        : nextStatus === "resolved" || nextStatus === "in_progress"
          ? "canResolveRequests"
          : "canReviewRequests";

    if (!hasRolePermission(session, neededPerm)) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: `Missing RBAC permission (${neededPerm}) for status "${nextStatus}".`,
        },
        403
      );
    }

    const existingRes = await pool.query<DbRequestRow>(
      `SELECT * FROM student_requests WHERE id = $1`,
      [id]
    );
    if (existingRes.rowCount === 0) {
      return c.json({ title: "Not Found", status: 404, detail: "Request not found." }, 404);
    }
    const existing = existingRes.rows[0];

    if (
      session.role === "leader" &&
      session.assignedFloor &&
      Number(existing.floor) !== session.assignedFloor &&
      existing.assigned_leader_id !== `leader-${session.leaderSlot ?? 0}`
    ) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: `Leader scoped to Floor ${session.assignedFloor} cannot modify Floor ${existing.floor} requests.`,
        },
        403
      );
    }

    const updatedRes = await pool.query<DbRequestRow>(
      `UPDATE student_requests
       SET status = $2,
           resolution_note = CASE WHEN $3 <> '' THEN $3 ELSE resolution_note END,
           reviewed_by = $4,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, nextStatus, note, session.displayName]
    );

    await pool.query(
      `INSERT INTO student_request_events (
        id, request_id, actor_id, actor_role, actor_name, from_status, to_status, note
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        `evt-${randomUUID()}`,
        id,
        session.sub,
        session.role,
        session.displayName,
        existing.status,
        nextStatus,
        note || `Status changed to ${nextStatus}`,
      ]
    );

    const eventsRes = await pool.query<DbRequestEventRow>(
      `SELECT * FROM student_request_events WHERE request_id = $1 ORDER BY created_at ASC`,
      [id]
    );

    // Notify requester via targeted Web Push
    const updated = updatedRes.rows[0];
    trackBg(
      dispatchTargetedWebPush(pool, vapid, {
        title: `Request ${updated.request_code}: ${nextStatus.replace("_", " ").toUpperCase()}`,
        body: note
          ? `${updated.title} — ${note}`
          : `Your dormitory request "${updated.title}" is now ${nextStatus.replace("_", " ")}.`,
        category: "request_update",
        targetType: "email",
        targetValue: updated.requester_email,
        url: "/#student-management",
        relatedRequestId: updated.id,
        createdBy: session.sub,
        createdByRole: session.role,
      })
    );

    return c.json(mapRequestRow(updated, eventsRes.rows));
  });

  app.patch("/api/v1/requests/:id/assign", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Sign-in required." },
        401
      );
    }
    if (!hasRolePermission(session, "canAssignRequests")) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Missing RBAC permission (canAssignRequests).",
        },
        403
      );
    }

    const id = c.req.param("id");
    const body = await c.req.json().catch(() => null);
    const parsed = assignRequestSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { title: "Validation Failed", status: 400, detail: "Invalid assignment payload." },
        400
      );
    }

    const { assignedLeaderId, note } = parsed.data;
    let leaderEmail = "";
    let leaderName = "Unassigned";
    if (assignedLeaderId) {
      const lRes = await pool.query<DbLeaderRow>(
        `SELECT * FROM student_leaders WHERE id = $1`,
        [assignedLeaderId]
      );
      if (lRes.rowCount === 0) {
        return c.json(
          { title: "Not Found", status: 404, detail: "Selected student leader not found." },
          404
        );
      }
      leaderEmail = lRes.rows[0].email;
      leaderName = lRes.rows[0].display_name;
    }

    const existingRes = await pool.query<DbRequestRow>(
      `SELECT * FROM student_requests WHERE id = $1`,
      [id]
    );
    if (existingRes.rowCount === 0) {
      return c.json({ title: "Not Found", status: 404, detail: "Request not found." }, 404);
    }
    const existing = existingRes.rows[0];

    const updatedRes = await pool.query<DbRequestRow>(
      `UPDATE student_requests
       SET assigned_leader_id = $2, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, assignedLeaderId]
    );

    await pool.query(
      `INSERT INTO student_request_events (
        id, request_id, actor_id, actor_role, actor_name, from_status, to_status, note
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        `evt-${randomUUID()}`,
        id,
        session.sub,
        session.role,
        session.displayName,
        existing.status,
        existing.status,
        note || `Assigned to ${leaderName}`,
      ]
    );

    const eventsRes = await pool.query<DbRequestEventRow>(
      `SELECT * FROM student_request_events WHERE request_id = $1 ORDER BY created_at ASC`,
      [id]
    );

    if (leaderEmail) {
      trackBg(
        dispatchTargetedWebPush(pool, vapid, {
          title: `Assigned Request ${existing.request_code}`,
          body: `Room ${existing.room_number}: ${existing.title}`,
          category: "leader_alert",
          targetType: "email",
          targetValue: leaderEmail,
          url: "/#/admin",
          relatedRequestId: existing.id,
          createdBy: session.sub,
          createdByRole: session.role,
        })
      );
    }

    return c.json(mapRequestRow(updatedRes.rows[0], eventsRes.rows));
  });

  // ---------------------------------------------------------------------------
  // 3. Configurable 3 Student Leaders & RBAC (Admin-only write, Leader list for Staff/Admin)
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // 4. Real Web Push Subscriptions, Preferences, Persistent History & Targeted Push
  // ---------------------------------------------------------------------------
  app.post("/api/v1/push/subscribe", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = pushSubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: parsed.error.issues[0]?.message ?? "Invalid push subscription",
        },
        400
      );
    }

    const session = verifyToken(c.req.header("authorization"));
    const d = parsed.data;
    const effectiveRole = session ? session.role : d.subscriberRole;
    const effectiveEmail = session
      ? session.sub.toLowerCase()
      : d.subscriberEmail.toLowerCase();
    const effectiveFloor =
      session?.role === "leader" && session.assignedFloor
        ? session.assignedFloor
        : d.subscriberFloor;
    const ua = (c.req.header("user-agent") ?? "").slice(0, 240);

    const subId = `sub-${randomUUID()}`;
    const res = await pool.query<{ id: string; endpoint: string }>(
      `INSERT INTO push_subscriptions (
        id, endpoint, p256dh, auth, subscriber_role, subscriber_email,
        subscriber_floor, room_number, user_agent, is_active, last_error, expired_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,'',NULL)
      ON CONFLICT (endpoint) DO UPDATE SET
        p256dh = EXCLUDED.p256dh,
        auth = EXCLUDED.auth,
        subscriber_role = EXCLUDED.subscriber_role,
        subscriber_email = CASE WHEN EXCLUDED.subscriber_email <> '' THEN EXCLUDED.subscriber_email ELSE push_subscriptions.subscriber_email END,
        subscriber_floor = COALESCE(EXCLUDED.subscriber_floor, push_subscriptions.subscriber_floor),
        room_number = CASE WHEN EXCLUDED.room_number <> '' THEN EXCLUDED.room_number ELSE push_subscriptions.room_number END,
        user_agent = EXCLUDED.user_agent,
        is_active = TRUE,
        last_error = '',
        expired_at = NULL,
        updated_at = NOW()
      RETURNING id, endpoint`,
      [
        subId,
        d.endpoint,
        d.keys.p256dh,
        d.keys.auth,
        effectiveRole,
        effectiveEmail,
        effectiveFloor,
        d.roomNumber,
        ua,
      ]
    );

    const prefKey = `ep:${d.endpoint}`;
    await pool.query(
      `INSERT INTO notification_preferences (
        id, subscriber_key, endpoint, subscriber_email
      ) VALUES ($1,$2,$3,$4)
      ON CONFLICT (subscriber_key) DO UPDATE SET
        subscriber_email = CASE WHEN EXCLUDED.subscriber_email <> '' THEN EXCLUDED.subscriber_email ELSE notification_preferences.subscriber_email END,
        updated_at = NOW()`,
      [`pref-${randomUUID()}`, prefKey, d.endpoint, effectiveEmail]
    );

    return c.json({ ok: true, id: res.rows[0].id, endpoint: res.rows[0].endpoint });
  });

  app.post("/api/v1/push/unsubscribe", async (c) => {
    const body = await c.req.json().catch(() => null);
    const endpoint = String(body?.endpoint ?? "").trim();
    if (!endpoint) {
      return c.json({ title: "Validation Failed", status: 400, detail: "Endpoint required." }, 400);
    }

    await pool.query(
      `UPDATE push_subscriptions
       SET is_active = FALSE, updated_at = NOW()
       WHERE endpoint = $1`,
      [endpoint]
    );
    return c.json({ ok: true });
  });

  app.get("/api/v1/push/preferences", async (c) => {
    const endpoint = (c.req.query("endpoint") ?? "").trim();
    const email = (c.req.query("email") ?? "").trim().toLowerCase();
    const key = endpoint ? `ep:${endpoint}` : email ? `em:${email}` : "";
    if (!key) {
      return c.json({
        enableRequestUpdates: true,
        enableAnnouncements: true,
        enableUrgentAlerts: true,
        floorFilter: "all",
      });
    }

    const res = await pool.query<{
      enable_request_updates: boolean;
      enable_announcements: boolean;
      enable_urgent_alerts: boolean;
      floor_filter: "all" | "1" | "2" | "3";
    }>(
      `SELECT enable_request_updates, enable_announcements, enable_urgent_alerts, floor_filter
       FROM notification_preferences
       WHERE subscriber_key = $1 OR (endpoint <> '' AND endpoint = $2)
       LIMIT 1`,
      [key, endpoint]
    );

    if (res.rowCount === 0) {
      return c.json({
        enableRequestUpdates: true,
        enableAnnouncements: true,
        enableUrgentAlerts: true,
        floorFilter: "all",
      });
    }

    const r = res.rows[0];
    return c.json({
      enableRequestUpdates: r.enable_request_updates,
      enableAnnouncements: r.enable_announcements,
      enableUrgentAlerts: r.enable_urgent_alerts,
      floorFilter: r.floor_filter,
    });
  });

  app.put("/api/v1/push/preferences", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = pushPreferencesSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { title: "Validation Failed", status: 400, detail: "Invalid notification preferences." },
        400
      );
    }

    const d = parsed.data;
    const key = d.endpoint
      ? `ep:${d.endpoint}`
      : d.subscriberEmail
        ? `em:${d.subscriberEmail.toLowerCase()}`
        : "";
    if (!key) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: "Push subscription endpoint or subscriber email is required.",
        },
        400
      );
    }

    await pool.query(
      `INSERT INTO notification_preferences (
        id, subscriber_key, endpoint, subscriber_email,
        enable_request_updates, enable_announcements, enable_urgent_alerts, floor_filter, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
      ON CONFLICT (subscriber_key) DO UPDATE SET
        endpoint = CASE WHEN EXCLUDED.endpoint <> '' THEN EXCLUDED.endpoint ELSE notification_preferences.endpoint END,
        subscriber_email = CASE WHEN EXCLUDED.subscriber_email <> '' THEN EXCLUDED.subscriber_email ELSE notification_preferences.subscriber_email END,
        enable_request_updates = EXCLUDED.enable_request_updates,
        enable_announcements = EXCLUDED.enable_announcements,
        enable_urgent_alerts = EXCLUDED.enable_urgent_alerts,
        floor_filter = EXCLUDED.floor_filter,
        updated_at = NOW()`,
      [
        `pref-${randomUUID()}`,
        key,
        d.endpoint,
        d.subscriberEmail.toLowerCase(),
        d.enableRequestUpdates,
        d.enableAnnouncements,
        d.enableUrgentAlerts,
        d.floorFilter,
      ]
    );

    return c.json({
      ok: true,
      enableRequestUpdates: d.enableRequestUpdates,
      enableAnnouncements: d.enableAnnouncements,
      enableUrgentAlerts: d.enableUrgentAlerts,
      floorFilter: d.floorFilter,
    });
  });

  app.get("/api/v1/notifications", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    const viewerEmail = (c.req.query("email") ?? "").trim().toLowerCase();
    const viewerFloor = (c.req.query("floor") ?? "").trim();

    if (session) {
      const [notifRes, subStatsRes] = await Promise.all([
        pool.query<{
          id: string;
          title: string;
          body: string;
          category: string;
          target_type: string;
          target_value: string;
          url: string;
          related_request_id: string | null;
          created_by: string;
          created_by_role: string;
          created_at: Date | string;
          sent_count: number;
          expired_count: number;
          failed_count: number;
        }>(
          `SELECT
            n.*,
            COALESCE(SUM(CASE WHEN d.status = 'sent' THEN 1 ELSE 0 END), 0)::int AS sent_count,
            COALESCE(SUM(CASE WHEN d.status = 'expired' THEN 1 ELSE 0 END), 0)::int AS expired_count,
            COALESCE(SUM(CASE WHEN d.status = 'failed' THEN 1 ELSE 0 END), 0)::int AS failed_count
           FROM notifications n
           LEFT JOIN notification_deliveries d ON d.notification_id = n.id
           GROUP BY n.id
           ORDER BY n.created_at DESC
           LIMIT 50`
        ),
        pool.query<{
          active_count: number;
          expired_count: number;
        }>(
          `SELECT
            COALESCE(SUM(CASE WHEN is_active THEN 1 ELSE 0 END), 0)::int AS active_count,
            COALESCE(SUM(CASE WHEN NOT is_active THEN 1 ELSE 0 END), 0)::int AS expired_count
           FROM push_subscriptions`
        ),
      ]);

      return c.json({
        items: notifRes.rows.map((r) => ({
          id: r.id,
          title: r.title,
          body: r.body,
          category: r.category,
          targetType: r.target_type,
          targetValue: r.target_value,
          url: r.url,
          relatedRequestId: r.related_request_id,
          createdBy: r.created_by,
          createdByRole: r.created_by_role,
          createdAt: new Date(r.created_at).toISOString(),
          sentCount: r.sent_count,
          expiredCount: r.expired_count,
          failedCount: r.failed_count,
        })),
        subscriptions: subStatsRes.rows[0] ?? {
          active_count: 0,
          expired_count: 0,
        },
      });
    }

    // Public viewer: only broad announcements, selected floor, or their own email-targeted updates
    const conditions: string[] = ["target_type = 'all'"];
    const params: unknown[] = [];
    if (viewerFloor === "1" || viewerFloor === "2" || viewerFloor === "3") {
      params.push(viewerFloor);
      conditions.push(`(target_type = 'floor' AND target_value = $${params.length})`);
    }
    if (viewerEmail) {
      params.push(viewerEmail);
      conditions.push(
        `(target_type = 'email' AND LOWER(TRIM(target_value)) = $${params.length})`
      );
    }

    const publicRes = await pool.query<{
      id: string;
      title: string;
      body: string;
      category: string;
      target_type: string;
      target_value: string;
      url: string;
      related_request_id: string | null;
      created_by: string;
      created_by_role: string;
      created_at: Date | string;
    }>(
      `SELECT id, title, body, category, target_type, target_value, url, related_request_id, created_by, created_by_role, created_at
       FROM notifications
       WHERE ${conditions.join(" OR ")}
       ORDER BY created_at DESC
       LIMIT 30`,
      params
    );

    return c.json({
      items: publicRes.rows.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        category: r.category,
        targetType: r.target_type,
        targetValue: r.target_value,
        url: r.url,
        relatedRequestId: r.related_request_id,
        createdBy: r.created_by,
        createdByRole: r.created_by_role,
        createdAt: new Date(r.created_at).toISOString(),
      })),
    });
  });

  app.post("/api/v1/notifications/send", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    if (!session) {
      return c.json(
        { title: "Unauthorized", status: 401, detail: "Sign-in required." },
        401
      );
    }
    if (!hasRolePermission(session, "canSendTargetedPush")) {
      return c.json(
        {
          title: "Forbidden",
          status: 403,
          detail: "Missing RBAC permission (canSendTargetedPush).",
        },
        403
      );
    }

    const body = await c.req.json().catch(() => null);
    const parsed = sendPushSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          title: "Validation Failed",
          status: 400,
          detail: parsed.error.issues[0]?.message ?? "Invalid notification payload",
        },
        400
      );
    }

    const d = parsed.data;
    const result = await dispatchTargetedWebPush(pool, vapid, {
      title: d.title,
      body: d.body,
      category: d.category as NotificationCategory,
      targetType: d.targetType as NotificationTargetType,
      targetValue: d.targetValue,
      url: d.url,
      createdBy: session.sub,
      createdByRole: session.role,
    });

    return c.json({ ok: true, ...result }, 201);
  });
}
