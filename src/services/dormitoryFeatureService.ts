import type { ApiProblemDetails } from "../types/api";
import type { FloorNumber } from "../types/dormitory";
import type {
  LeaderPermissions,
  PersistentNotificationItem,
  PushNotificationPreferences,
  StudentLeaderConfig,
  StudentRequestCategory,
  StudentRequestPriority,
  StudentRequestRecord,
  StudentRequestStatus,
} from "../types/student";
import type { SerializedPushSubscription } from "../utils/pushClient";
import { resolvedApiBaseUrl, StudentServiceError } from "./studentService";

async function apiJson<T>(
  path: string,
  init?: RequestInit,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const base = resolvedApiBaseUrl.replace(/\/+$/, "");
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let problem: ApiProblemDetails | null = null;
    try {
      problem = (await response.json()) as ApiProblemDetails;
    } catch {
      // Non-JSON response
    }
    throw new StudentServiceError(
      problem?.detail ?? problem?.title ?? `HTTP ${response.status}`,
      `HTTP_${response.status}`,
      undefined,
      response.status
    );
  }

  return (await response.json()) as T;
}

export interface CreateStudentRequestInput {
  studentId?: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string;
  floor: FloorNumber;
  roomNumber: string;
  category: StudentRequestCategory;
  priority: StudentRequestPriority;
  title: string;
  description: string;
}

export interface UpdateLeaderConfigInput {
  email: string;
  displayName: string;
  title: string;
  assignedFloor: FloorNumber | null;
  isActive: boolean;
  password?: string;
  permissions: LeaderPermissions;
}

export interface SendTargetedPushInput {
  title: string;
  body: string;
  category: "request_update" | "announcement" | "leader_alert" | "system";
  targetType: "all" | "role" | "floor" | "room" | "email";
  targetValue?: string;
  url?: string;
}

export interface SendPushResponse {
  ok: boolean;
  notificationId: string;
  targetedCount: number;
  sentCount: number;
  expiredCount: number;
  failedCount: number;
}

export const dormitoryFeatureService = {
  // Requests
  submitRequest(input: CreateStudentRequestInput): Promise<StudentRequestRecord> {
    return apiJson<StudentRequestRecord>("/api/v1/requests", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  trackRequest(code: string, email: string): Promise<StudentRequestRecord> {
    const qs = new URLSearchParams({
      code: code.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    });
    return apiJson<StudentRequestRecord>(`/api/v1/requests/track?${qs.toString()}`);
  },

  listRequests(token: string): Promise<StudentRequestRecord[]> {
    return apiJson<StudentRequestRecord[]>("/api/v1/requests", undefined, token);
  },

  updateRequestStatus(
    id: string,
    status: Exclude<StudentRequestStatus, "submitted">,
    note: string,
    token: string
  ): Promise<StudentRequestRecord> {
    return apiJson<StudentRequestRecord>(
      `/api/v1/requests/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status, note }),
      },
      token
    );
  },

  assignRequestLeader(
    id: string,
    assignedLeaderId: string | null,
    note: string,
    token: string
  ): Promise<StudentRequestRecord> {
    return apiJson<StudentRequestRecord>(
      `/api/v1/requests/${encodeURIComponent(id)}/assign`,
      {
        method: "PATCH",
        body: JSON.stringify({ assignedLeaderId, note }),
      },
      token
    );
  },

  // 3 Configurable Student Leaders & RBAC
  listLeaders(token: string): Promise<StudentLeaderConfig[]> {
    return apiJson<StudentLeaderConfig[]>("/api/v1/leaders", undefined, token);
  },

  updateLeader(
    slot: 1 | 2 | 3,
    input: UpdateLeaderConfigInput,
    token: string
  ): Promise<StudentLeaderConfig> {
    return apiJson<StudentLeaderConfig>(
      `/api/v1/leaders/${slot}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      },
      token
    );
  },

  // Real Web Push & Persistent Notification History
  getVapidPublicKey(): Promise<{ publicKey: string }> {
    return apiJson<{ publicKey: string }>("/api/v1/push/vapid-public-key");
  },

  subscribePush(
    input: SerializedPushSubscription & {
      subscriberRole: "viewer" | "student" | "leader" | "staff" | "admin";
      subscriberEmail?: string;
      subscriberFloor?: FloorNumber | null;
      roomNumber?: string;
    },
    token?: string
  ): Promise<{ ok: boolean; id: string; endpoint: string }> {
    return apiJson(
      "/api/v1/push/subscribe",
      {
        method: "POST",
        body: JSON.stringify(input),
      },
      token
    );
  },

  unsubscribePush(endpoint: string): Promise<{ ok: boolean }> {
    return apiJson("/api/v1/push/unsubscribe", {
      method: "POST",
      body: JSON.stringify({ endpoint }),
    });
  },

  getPushPreferences(
    endpoint?: string,
    email?: string
  ): Promise<PushNotificationPreferences> {
    const qs = new URLSearchParams();
    if (endpoint) qs.set("endpoint", endpoint);
    if (email) qs.set("email", email);
    return apiJson<PushNotificationPreferences>(
      `/api/v1/push/preferences?${qs.toString()}`
    );
  },

  updatePushPreferences(
    input: PushNotificationPreferences & {
      endpoint?: string;
      subscriberEmail?: string;
    }
  ): Promise<{ ok: boolean } & PushNotificationPreferences> {
    return apiJson("/api/v1/push/preferences", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  listNotifications(options?: {
    token?: string;
    email?: string;
    floor?: FloorNumber;
  }): Promise<{
    items: PersistentNotificationItem[];
    subscriptions?: { active_count: number; expired_count: number };
  }> {
    const qs = new URLSearchParams();
    if (options?.email) qs.set("email", options.email);
    if (options?.floor) qs.set("floor", String(options.floor));
    const query = qs.toString();
    return apiJson(
      `/api/v1/notifications${query ? `?${query}` : ""}`,
      undefined,
      options?.token
    );
  },

  sendTargetedPush(
    input: SendTargetedPushInput,
    token: string
  ): Promise<SendPushResponse> {
    return apiJson<SendPushResponse>(
      "/api/v1/notifications/send",
      {
        method: "POST",
        body: JSON.stringify(input),
      },
      token
    );
  },
};
