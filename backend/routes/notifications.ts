import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import type { Pool } from "pg";
import { z } from "zod";
import { hasRolePermission, type AuthSessionPayload } from "../middleware/auth";
import {
  dispatchTargetedWebPush,
  type NotificationCategory,
  type NotificationTargetType,
} from "../services/pushService";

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

export function registerNotificationRoutes(
  app: Hono,
  pool: Pool,
  options: {
    verifyToken: (authHeader: string | undefined) => AuthSessionPayload | null;
    vapid: { publicKey: string; privateKey: string; subject?: string };
  }
): void {
  const { verifyToken, vapid } = options;

  app.get("/api/v1/push/vapid-public-key", (c) =>
    c.json({ publicKey: vapid.publicKey })
  );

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
    // Prevent unauthenticated callers from subscribing with privileged roles
    const effectiveRole = session
      ? session.role
      : d.subscriberRole === "viewer"
        ? "viewer"
        : "student";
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

    return c.json({ ok: true });
  });

  app.get("/api/v1/notifications", async (c) => {
    const session = verifyToken(c.req.header("authorization"));
    const viewerEmail = (c.req.query("email") ?? "").trim().toLowerCase();
    const viewerFloor = (c.req.query("floor") ?? "").trim();

    if (session) {
      const notifRes = await pool.query<{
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
      );

      const subStatsRes = await pool.query<{
        active_count: number;
        expired_count: number;
      }>(
        `SELECT
          COALESCE(SUM(CASE WHEN is_active THEN 1 ELSE 0 END), 0)::int AS active_count,
          COALESCE(SUM(CASE WHEN NOT is_active THEN 1 ELSE 0 END), 0)::int AS expired_count
         FROM push_subscriptions`
      );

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
