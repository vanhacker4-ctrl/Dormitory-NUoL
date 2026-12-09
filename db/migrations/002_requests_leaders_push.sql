-- 002: Student Requests, 3 Configurable Student Leaders (RBAC), and Web Push Notifications

CREATE TABLE IF NOT EXISTS student_leaders (
  id TEXT PRIMARY KEY,
  slot_number SMALLINT NOT NULL UNIQUE CHECK (slot_number BETWEEN 1 AND 3),
  email TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL,
  title TEXT NOT NULL,
  assigned_floor SMALLINT CHECK (assigned_floor IS NULL OR assigned_floor IN (1, 2, 3)),
  password_hash TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_student_leaders_email_lower
  ON student_leaders (LOWER(TRIM(email)))
  WHERE TRIM(email) <> '';

INSERT INTO student_leaders (
  id, slot_number, email, display_name, title, assigned_floor, password_hash, is_active, permissions, updated_by
) VALUES
  (
    'leader-1',
    1,
    '',
    'Student Leader 1',
    'Floor 1 Student Leader',
    1,
    '',
    FALSE,
    '{"canViewStudents":true,"canViewSensitivePII":false,"canReviewRequests":true,"canApproveRequests":true,"canAssignRequests":false,"canResolveRequests":true,"canSendTargetedPush":true}'::jsonb,
    'migration-002'
  ),
  (
    'leader-2',
    2,
    '',
    'Student Leader 2',
    'Floor 2 Student Leader',
    2,
    '',
    FALSE,
    '{"canViewStudents":true,"canViewSensitivePII":false,"canReviewRequests":true,"canApproveRequests":true,"canAssignRequests":false,"canResolveRequests":true,"canSendTargetedPush":true}'::jsonb,
    'migration-002'
  ),
  (
    'leader-3',
    3,
    '',
    'Student Leader 3',
    'Floor 3 Student Leader',
    3,
    '',
    FALSE,
    '{"canViewStudents":true,"canViewSensitivePII":false,"canReviewRequests":true,"canApproveRequests":true,"canAssignRequests":false,"canResolveRequests":true,"canSendTargetedPush":true}'::jsonb,
    'migration-002'
  )
ON CONFLICT (slot_number) DO NOTHING;

CREATE TABLE IF NOT EXISTS student_requests (
  id TEXT PRIMARY KEY,
  request_code TEXT NOT NULL UNIQUE,
  student_id TEXT NOT NULL DEFAULT '',
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT NOT NULL DEFAULT '',
  floor SMALLINT NOT NULL CHECK (floor IN (1, 2, 3)),
  room_number TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('maintenance', 'room_transfer', 'facility', 'complaint', 'leave', 'other')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_review', 'approved', 'in_progress', 'resolved', 'rejected')),
  assigned_leader_id TEXT REFERENCES student_leaders(id) ON DELETE SET NULL,
  resolution_note TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_requests_status_created
  ON student_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_student_requests_floor_status
  ON student_requests (floor, status);

CREATE INDEX IF NOT EXISTS idx_student_requests_email_lower
  ON student_requests (LOWER(TRIM(requester_email)));

CREATE TABLE IF NOT EXISTS student_request_events (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES student_requests(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  from_status TEXT NOT NULL DEFAULT '',
  to_status TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_events_request_created
  ON student_request_events (request_id, created_at ASC);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  subscriber_role TEXT NOT NULL DEFAULT 'viewer' CHECK (subscriber_role IN ('viewer', 'student', 'leader', 'staff', 'admin')),
  subscriber_email TEXT NOT NULL DEFAULT '',
  subscriber_floor SMALLINT CHECK (subscriber_floor IS NULL OR subscriber_floor IN (1, 2, 3)),
  room_number TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_error TEXT NOT NULL DEFAULT '',
  expired_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active_role
  ON push_subscriptions (is_active, subscriber_role);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active_floor
  ON push_subscriptions (is_active, subscriber_floor);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_email_lower
  ON push_subscriptions (LOWER(TRIM(subscriber_email)))
  WHERE TRIM(subscriber_email) <> '';

CREATE TABLE IF NOT EXISTS notification_preferences (
  id TEXT PRIMARY KEY,
  subscriber_key TEXT NOT NULL UNIQUE,
  endpoint TEXT NOT NULL DEFAULT '',
  subscriber_email TEXT NOT NULL DEFAULT '',
  enable_request_updates BOOLEAN NOT NULL DEFAULT TRUE,
  enable_announcements BOOLEAN NOT NULL DEFAULT TRUE,
  enable_urgent_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  floor_filter TEXT NOT NULL DEFAULT 'all' CHECK (floor_filter IN ('all', '1', '2', '3')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('request_update', 'announcement', 'leader_alert', 'system')),
  target_type TEXT NOT NULL CHECK (target_type IN ('all', 'role', 'floor', 'room', 'email')),
  target_value TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '/',
  related_request_id TEXT,
  created_by TEXT NOT NULL,
  created_by_role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_created_desc
  ON notifications (created_at DESC);

CREATE TABLE IF NOT EXISTS notification_deliveries (
  id TEXT PRIMARY KEY,
  notification_id TEXT NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  subscription_id TEXT NOT NULL REFERENCES push_subscriptions(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('sent', 'expired', 'failed')),
  http_status INTEGER,
  error_message TEXT NOT NULL DEFAULT '',
  delivered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_deliveries_notification
  ON notification_deliveries (notification_id, status);
