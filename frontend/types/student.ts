import type { FloorNumber, RoomCategory } from "./dormitory";

export type LanguageCode = "km" | "en" | "lo";

export type UserRole = "admin" | "staff" | "leader" | "viewer";

export type AppPortalView = "user" | "admin";

export interface LeaderPermissions {
  canViewStudents: boolean;
  canViewSensitivePII: boolean;
  canReviewRequests: boolean;
  canApproveRequests: boolean;
  canAssignRequests: boolean;
  canResolveRequests: boolean;
  canSendTargetedPush: boolean;
}

export interface AdminSession {
  authenticated: boolean;
  role: "admin" | "staff" | "leader";
  username: string;
  displayName: string;
  token: string;
  expiresAt?: string;
  signedInAt: string;
  leaderSlot?: 1 | 2 | 3;
  assignedFloor?: FloorNumber | null;
  permissions?: LeaderPermissions;
}

export interface StudentLeaderConfig {
  id: string;
  slotNumber: 1 | 2 | 3;
  email: string;
  displayName: string;
  title: string;
  assignedFloor: FloorNumber | null;
  isActive: boolean;
  hasPassword: boolean;
  permissions: LeaderPermissions;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type StudentRequestCategory =
  | "maintenance"
  | "room_transfer"
  | "facility"
  | "complaint"
  | "leave"
  | "other";

export type StudentRequestPriority = "low" | "normal" | "high" | "urgent";

export type StudentRequestStatus =
  | "submitted"
  | "in_review"
  | "approved"
  | "in_progress"
  | "resolved"
  | "rejected";

export interface StudentRequestEvent {
  id: string;
  requestId: string;
  actorId: string;
  actorRole: string;
  actorName: string;
  fromStatus: string;
  toStatus: string;
  note: string;
  createdAt: string;
}

export interface StudentRequestRecord {
  id: string;
  requestCode: string;
  studentId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  floor: FloorNumber;
  roomNumber: string;
  category: StudentRequestCategory;
  priority: StudentRequestPriority;
  title: string;
  description: string;
  status: StudentRequestStatus;
  assignedLeaderId: string | null;
  resolutionNote: string;
  reviewedBy: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  events: StudentRequestEvent[];
}

export interface PushNotificationPreferences {
  enableRequestUpdates: boolean;
  enableAnnouncements: boolean;
  enableUrgentAlerts: boolean;
  floorFilter: "all" | "1" | "2" | "3";
}

export interface PersistentNotificationItem {
  id: string;
  title: string;
  body: string;
  category: "request_update" | "announcement" | "leader_alert" | "system";
  targetType: "all" | "role" | "floor" | "room" | "email";
  targetValue: string;
  url: string;
  relatedRequestId: string | null;
  createdBy: string;
  createdByRole: string;
  createdAt: string;
  sentCount?: number;
  expiredCount?: number;
  failedCount?: number;
}

export interface StudentSubmissionReceipt {
  id: string;
  studentId: string;
  fullName: string;
  floor: FloorNumber;
  roomNumber: string;
  bedNumber: 1 | 2 | 3;
  checkInDate: string;
  expectedCheckOutDate: string;
  submittedAt: string;
}

export type Gender = "male" | "female" | "other";

export type AcademicYear = 1 | 2 | 3 | 4 | 5 | 6;

export type ScholarshipStatus = "full" | "partial" | "self_funded";

export type AccommodationStatus = "staying" | "checked_out" | "pending";

export interface RolePermissions {
  role: UserRole;
  canView: boolean;
  canViewSensitivePII: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canTransfer: boolean;
  canManageDemoData: boolean;
}

export interface StudentRecord {
  id: string;
  // Personal Information
  studentId: string;
  fullName: string;
  gender: Gender;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
  email: string;
  profilePhoto: string;
  // Academic Information
  university: string;
  faculty: string;
  major: string;
  academicYear: AcademicYear;
  scholarshipStatus: ScholarshipStatus;
  // Dormitory Information
  building: string;
  floor: FloorNumber;
  roomNumber: string;
  bedNumber: 1 | 2 | 3;
  checkInDate: string;
  expectedCheckOutDate: string;
  accommodationStatus: AccommodationStatus;
  // Metadata
  isDemoData?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StudentFormValues = Omit<
  StudentRecord,
  "id" | "isDemoData" | "createdAt" | "updatedAt"
>;

export interface RoomCatalogEntry {
  code: string;
  floor: FloorNumber;
  name: string;
  type: Exclude<RoomCategory, "all">;
  isCommon: boolean;
  bedCapacity: number;
  positionLabel: string;
  baseDescription: string;
}

export interface BedOccupancySlot {
  bedNumber: 1 | 2 | 3;
  occupied: boolean;
  occupant: StudentRecord | null;
}

export interface RoomOccupancySummary extends RoomCatalogEntry {
  occupants: StudentRecord[];
  occupiedBeds: number;
  freeBeds: number;
  bedSlots: BedOccupancySlot[];
  computedStatus: "common" | "available" | "partial" | "occupied";
}

export type StudentSortField =
  | "studentId"
  | "fullName"
  | "roomNumber"
  | "checkInDate"
  | "accommodationStatus";

export type SortDirection = "asc" | "desc";

export interface StudentFilterState {
  search: string;
  floor: "all" | FloorNumber;
  roomNumber: "all" | string;
  gender: "all" | Gender;
  status: "all" | AccommodationStatus;
}

export interface StudentStats {
  totalStudents: number;
  stayingStudents: number;
  checkedOutStudents: number;
  pendingStudents: number;
  availableRoomsCount: number;
  fullyEmptyRoomsCount: number;
  partiallyOccupiedRoomsCount: number;
  fullRoomsCount: number;
  totalResidentialBeds: number;
  occupiedBedsCount: number;
  freeBedsCount: number;
}

export interface NotificationToast {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  message: string;
}
