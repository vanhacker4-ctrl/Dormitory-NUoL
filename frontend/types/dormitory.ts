export type ThemeMode = "light" | "dark";

export type CameraPresetId =
  | "scroll"
  | "overview"
  | "transition"
  | "floors"
  | "room";

export type FloorNumber = 1 | 2 | 3;

export type RoomCategory = "all" | "quad";

export type AnnouncementCategory = "all" | "important" | "utilities" | "community";

export interface NavItem {
  id: string;
  label: string;
  enLabel: string;
}

export interface FloorRoomPin {
  code: string;
  name: string;
  type: Exclude<RoomCategory, "all">;
  status: "available" | "occupied" | "common";
  capacity: string;
  description: string;
  positionLabel: string;
}

export interface FloorInfo {
  floor: FloorNumber;
  title: string;
  subtitle: string;
  roomRange: string;
  summary: string;
  totalRooms: number;
  availableCount: number;
  highlights: string[];
  rooms: FloorRoomPin[];
}

export interface RoomTypeInfo {
  id: string;
  category: Exclude<RoomCategory, "all">;
  title: string;
  subtitle: string;
  size: string;
  capacity: string;
  accommodationCostLabel: string;
  scholarshipEligibility: string;
  studentSupportNote: string;
  utilities: string;
  floorRange: string;
  availability: string;
  sampleRoomCodes: string[];
  notFreeRoomCodes: string[];
  bedBreakdown: Array<{ label: string; status: "available" | "occupied" }>;
  badge?: string;
  features: string[];
  focusFloor: FloorNumber;
}

export interface FacilityItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  hours: string;
  location: string;
  iconName:
    | "wifi"
    | "shield"
    | "book"
    | "utensils"
    | "shirt"
    | "bike"
    | "zap"
    | "wrench";
}

export interface AnnouncementItem {
  id: string;
  category: Exclude<AnnouncementCategory, "all">;
  categoryLabel: string;
  title: string;
  date: string;
  summary: string;
  details: string;
  pinned?: boolean;
}

export interface RoomGalleryItem {
  id: string;
  zoneLabel: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  cropOrigin: string;
  cropScale: number;
  summary: string;
  dimensions: string;
  highlights: string[];
  recommendedFloor: string;
}
