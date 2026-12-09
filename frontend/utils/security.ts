import type { RolePermissions, UserRole } from "../types/student";

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) before CSV export.
 */
export function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

const ROLE_PERMISSIONS_MAP: Record<UserRole, RolePermissions> = {
  admin: {
    role: "admin",
    canView: true,
    canViewSensitivePII: true,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    canTransfer: true,
    canManageDemoData: true,
  },
  staff: {
    role: "staff",
    canView: true,
    canViewSensitivePII: true,
    canCreate: true,
    canEdit: true,
    canDelete: false,
    canTransfer: true,
    canManageDemoData: false,
  },
  leader: {
    role: "leader",
    canView: true,
    canViewSensitivePII: false,
    canCreate: false,
    canEdit: false,
    canDelete: false,
    canTransfer: false,
    canManageDemoData: false,
  },
  viewer: {
    role: "viewer",
    canView: true,
    canViewSensitivePII: false,
    canCreate: false,
    canEdit: false,
    canDelete: false,
    canTransfer: false,
    canManageDemoData: false,
  },
};

export function getRolePermissions(role: UserRole): RolePermissions {
  return ROLE_PERMISSIONS_MAP[role];
}

export function maskPhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.length <= 4) return "****";
  return `${trimmed.slice(0, 4)} •••• ${trimmed.slice(-4)}`;
}

export function maskEmailAddress(email: string): string {
  const parts = email.trim().split("@");
  if (parts.length !== 2) return "***@***";
  const [local, domain] = parts;
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export function maskDateOfBirth(dob: string): string {
  if (!dob || dob.length < 4) return "••••-••-••";
  return `${dob.slice(0, 4)}-••-••`;
}

let monotonicCounter = 0;

/**
 * Generates collision-resistant IDs without Math.random().
 */
export function generateDeterministicId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  monotonicCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${monotonicCounter}`;
}

export function getInitials(fullName: string): string {
  const clean = fullName.replace(/\(.*?\)/g, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Validates and downscales uploaded profile photos so localStorage persistence remains reliable.
 */
export async function processProfilePhotoFile(
  file: File,
  errorMessages: { invalidType: string; tooLarge: string }
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(errorMessages.invalidType);
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error(errorMessages.tooLarge);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(errorMessages.invalidType));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const img = new Image();
      img.onerror = () => reject(new Error(errorMessages.invalidType));
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
