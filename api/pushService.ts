import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import * as webPushNamespace from "web-push";

const webPush =
  (webPushNamespace as unknown as { default?: typeof webPushNamespace })
    .default ?? webPushNamespace;

export type NotificationCategory =
  | "request_update"
  | "announcement"
  | "leader_alert"
  | "system";

export type NotificationTargetType =
  | "all"
  | "role"
  | "floor"
  | "room"
  | "email";

export interface DispatchPushInput {
  title: string;
  body: string;
  category: NotificationCategory;
  targetType: NotificationTargetType;
  targetValue?: string;
  url?: string;
  relatedRequestId?: string | null;
  createdBy: string;
  createdByRole: string;
}

export interface DispatchPushResult {
  notificationId: string;
  targetedCount: number;
  sentCount: number;
  expiredCount: number;
  failedCount: number;
}

interface ActiveSubscriptionRow {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

let vapidConfigured = false;

export function ensureVapidConfigured(
  publicKey: string,
  privateKey: string,
  subject?: string
): void {
  if (vapidConfigured) return;
  webPush.setVapidDetails(
    subject?.trim() || "mailto:vanhacker4@gmail.com",
    publicKey,
    privateKey
  );
  vapidConfigured = true;
}

function buildTargetFilterSql(
  targetType: NotificationTargetType,
  targetValue: string,
  category: NotificationCategory
): { sql: string; params: unknown[] } {
  const conditions: string[] = ["s.is_active = TRUE"];
  const params: unknown[] = [];

  if (category === "request_update") {
    conditions.push("COALESCE(p.enable_request_updates, TRUE) = TRUE");
  } else if (category === "announcement") {
    conditions.push("COALESCE(p.enable_announcements, TRUE) = TRUE");
  } else if (category === "leader_alert" || category === "system") {
    conditions.push("COALESCE(p.enable_urgent_alerts, TRUE) = TRUE");
  }

  const normalized = targetValue.trim();
  if (targetType === "role" && normalized) {
    params.push(normalized.toLowerCase());
    conditions.push(`s.subscriber_role = $${params.length}`);
  } else if (targetType === "floor" && normalized) {
    const floorNum = Number(normalized);
    if (floorNum === 1 || floorNum === 2 || floorNum === 3) {
      params.push(floorNum);
      conditions.push(`s.subscriber_floor = $${params.length}`);
    }
  } else if (targetType === "room" && normalized) {
    params.push(normalized);
    conditions.push(`s.room_number = $${params.length}`);
  } else if (targetType === "email" && normalized) {
    params.push(normalized.toLowerCase());
    conditions.push(`LOWER(TRIM(s.subscriber_email)) = $${params.length}`);
  }

  // Respect per-subscriber floor filter when broadcasting broadly
  if (targetType === "all" || targetType === "role") {
    conditions.push(
      "(COALESCE(p.floor_filter, 'all') = 'all' OR s.subscriber_floor::text = p.floor_filter)"
    );
  }

  return {
    sql: `SELECT s.id, s.endpoint, s.p256dh, s.auth
          FROM push_subscriptions s
          LEFT JOIN notification_preferences p
            ON (p.endpoint <> '' AND p.endpoint = s.endpoint)
          WHERE ${conditions.join(" AND ")}`,
    params,
  };
}

/**
 * Persists a notification record and dispatches real VAPID Web Push notifications
 * to matching active subscriptions, marking expired (404/410) subscriptions inactive.
 */
export async function dispatchTargetedWebPush(
  pool: Pool,
  vapid: { publicKey: string; privateKey: string; subject?: string },
  input: DispatchPushInput
): Promise<DispatchPushResult> {
  ensureVapidConfigured(vapid.publicKey, vapid.privateKey, vapid.subject);

  const notificationId = `notif-${randomUUID()}`;
  const targetValue = (input.targetValue ?? "").trim();
  const targetUrl = input.url?.trim() || "/";

  await pool.query(
    `INSERT INTO notifications (
      id, title, body, category, target_type, target_value, url, related_request_id, created_by, created_by_role
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      notificationId,
      input.title,
      input.body,
      input.category,
      input.targetType,
      targetValue,
      targetUrl,
      input.relatedRequestId ?? null,
      input.createdBy,
      input.createdByRole,
    ]
  );

  const { sql, params } = buildTargetFilterSql(
    input.targetType,
    targetValue,
    input.category
  );
  const subRes = await pool.query<ActiveSubscriptionRow>(sql, params);
  const subscriptions = subRes.rows;

  const payload = JSON.stringify({
    id: notificationId,
    title: input.title,
    body: input.body,
    category: input.category,
    url: targetUrl,
    relatedRequestId: input.relatedRequestId ?? null,
    sentAt: new Date().toISOString(),
  });

  let sentCount = 0;
  let expiredCount = 0;
  let failedCount = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      const deliveryId = `deliv-${randomUUID()}`;
      try {
        const result = await webPush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
          { TTL: 86400 }
        );
        sentCount += 1;
        await pool.query(
          `INSERT INTO notification_deliveries (
            id, notification_id, subscription_id, status, http_status, error_message
          ) VALUES ($1,$2,$3,'sent',$4,'')`,
          [deliveryId, notificationId, sub.id, result.statusCode ?? 201]
        );
      } catch (err) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: unknown }).statusCode)
            : 0;
        const message =
          err instanceof Error ? err.message.slice(0, 400) : "Push delivery failed";
        const isExpired = statusCode === 404 || statusCode === 410;

        if (isExpired) {
          expiredCount += 1;
          await pool.query(
            `UPDATE push_subscriptions
             SET is_active = FALSE, expired_at = NOW(), last_error = $2, updated_at = NOW()
             WHERE id = $1`,
            [sub.id, message]
          );
        } else {
          failedCount += 1;
          await pool.query(
            `UPDATE push_subscriptions
             SET last_error = $2, updated_at = NOW()
             WHERE id = $1`,
            [sub.id, message]
          );
        }

        await pool.query(
          `INSERT INTO notification_deliveries (
            id, notification_id, subscription_id, status, http_status, error_message
          ) VALUES ($1,$2,$3,$4,$5,$6)`,
          [
            deliveryId,
            notificationId,
            sub.id,
            isExpired ? "expired" : "failed",
            statusCode || null,
            message,
          ]
        );
      }
    })
  );

  return {
    notificationId,
    targetedCount: subscriptions.length,
    sentCount,
    expiredCount,
    failedCount,
  };
}
