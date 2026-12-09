import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import type { Pool } from "pg";
import { z } from "zod";
import {
  hasRolePermission,
  type AuthSessionPayload,
  type LeaderPermissions,
} from "../middleware/auth";
import {
  dispatchTargetedWebPush,
  type NotificationCategory,
} from "../services/pushService";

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

export function registerRequestRoutes(
  app: Hono,
  pool: Pool,
  options: {
    verifyToken: (authHeader: string | undefined) => AuthSessionPayload | null;
    vapid: { publicKey: string; privateKey: string; subject?: string };
    trackBg: (p: Promise<unknown>) => void;
  }
): void {
  const { verifyToken, vapid, trackBg } = options;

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
      reqRes.rows.map((row) => mapRequestRow(row, eventsByReq.get(row.id) ?? []))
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
      const lRes = await pool.query<{ email: string; display_name: string }>(
        `SELECT email, display_name FROM student_leaders WHERE id = $1`,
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
}
