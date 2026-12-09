import { createHmac, timingSafeEqual } from "node:crypto";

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

export function normalizePermissions(
  raw?: Partial<LeaderPermissions> | null
): LeaderPermissions {
  return {
    canViewStudents:
      raw?.canViewStudents ?? DEFAULT_LEADER_PERMISSIONS.canViewStudents,
    canViewSensitivePII:
      raw?.canViewSensitivePII ?? DEFAULT_LEADER_PERMISSIONS.canViewSensitivePII,
    canReviewRequests:
      raw?.canReviewRequests ?? DEFAULT_LEADER_PERMISSIONS.canReviewRequests,
    canApproveRequests:
      raw?.canApproveRequests ?? DEFAULT_LEADER_PERMISSIONS.canApproveRequests,
    canAssignRequests:
      raw?.canAssignRequests ?? DEFAULT_LEADER_PERMISSIONS.canAssignRequests,
    canResolveRequests:
      raw?.canResolveRequests ?? DEFAULT_LEADER_PERMISSIONS.canResolveRequests,
    canSendTargetedPush:
      raw?.canSendTargetedPush ?? DEFAULT_LEADER_PERMISSIONS.canSendTargetedPush,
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

export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.byteLength !== bufB.byteLength) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signAdminToken(
  payload: AuthSessionPayload,
  authSecret: string
): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", authSecret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(
  authHeader: string | undefined,
  authSecret: string
): AuthSessionPayload | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = createHmac("sha256", authSecret)
    .update(encoded)
    .digest("base64url");
  if (!safeEqualString(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AuthSessionPayload;
    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now() ||
      (parsed.role !== "admin" &&
        parsed.role !== "staff" &&
        parsed.role !== "leader")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function matchConfiguredCredential(
  identifier: string,
  secret: string,
  configuredEmail: string | undefined,
  fallbackUsername: string,
  expectedSecret: string
): boolean {
  if (!identifier || !secret || !expectedSecret) return false;
  const normalizedEmail = configuredEmail?.trim().toLowerCase();
  const idMatches = normalizedEmail
    ? identifier === normalizedEmail
    : identifier === fallbackUsername;
  return idMatches && safeEqualString(secret, expectedSecret);
}
