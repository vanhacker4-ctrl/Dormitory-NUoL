import { FLOORS_DATA } from "./dormitoryData";
import type { FloorNumber, RoomCategory } from "../types/dormitory";
import type {
  BedOccupancySlot,
  RoomCatalogEntry,
  RoomOccupancySummary,
  StudentRecord,
  StudentStats,
} from "../types/student";

export const BUILDINGS = [
  "Dong Dok Dormitory A",
  "Dong Dok Dormitory B",
] as const;

export function getBedCapacityForType(
  _type: Exclude<RoomCategory, "all">,
  isCommon: boolean
): number {
  if (isCommon) return 0;
  return 3; // 3-Bed Suite ("quad" in dormitoryData)
}

/**
 * Deterministic room inventory derived directly from the 60 rooms in FLOORS_DATA
 * (Floor 1: 101-120, Floor 2: 201-220, Floor 3: 301-320).
 */
export const ROOM_CATALOG: RoomCatalogEntry[] = FLOORS_DATA.flatMap((floorInfo) =>
  floorInfo.rooms.map((pin) => {
    const isCommon = pin.status === "common";
    return {
      code: pin.code,
      floor: floorInfo.floor,
      name: pin.name,
      type: pin.type,
      isCommon,
      bedCapacity: getBedCapacityForType(pin.type, isCommon),
      positionLabel: pin.positionLabel,
      baseDescription: pin.description,
    };
  })
);

export function getRoomCatalogByCode(
  roomNumber: string
): RoomCatalogEntry | undefined {
  return ROOM_CATALOG.find((room) => room.code === roomNumber.trim());
}

export function getRoomsByFloor(
  floor: FloorNumber,
  includeCommon = false
): RoomCatalogEntry[] {
  return ROOM_CATALOG.filter(
    (room) => room.floor === floor && (includeCommon || !room.isCommon)
  );
}

/**
 * Students who occupy or reserve a physical bed (staying or pending check-in).
 * Checked-out students release their assigned bed.
 */
export function isStudentOccupyingBed(student: StudentRecord): boolean {
  return student.accommodationStatus !== "checked_out";
}

export function computeRoomOccupancies(
  students: StudentRecord[]
): RoomOccupancySummary[] {
  const activeStudents = students.filter(isStudentOccupyingBed);

  return ROOM_CATALOG.map((room) => {
    if (room.isCommon) {
      return {
        ...room,
        occupants: [],
        occupiedBeds: 0,
        freeBeds: 0,
        bedSlots: [],
        computedStatus: "common",
      };
    }

    const occupants = activeStudents
      .filter((s) => s.roomNumber === room.code)
      .sort((a, b) => a.bedNumber - b.bedNumber);

    const bedSlots: BedOccupancySlot[] = Array.from(
      { length: room.bedCapacity },
      (_, idx) => {
        const bedNumber = (idx + 1) as 1 | 2 | 3;
        const occupant =
          occupants.find((s) => s.bedNumber === bedNumber) ?? null;
        return {
          bedNumber,
          occupied: occupant !== null,
          occupant,
        };
      }
    );

    const occupiedBeds = bedSlots.filter((b) => b.occupied).length;
    const freeBeds = Math.max(0, room.bedCapacity - occupiedBeds);
    const computedStatus =
      occupiedBeds === 0
        ? "available"
        : freeBeds > 0
          ? "partial"
          : "occupied";

    return {
      ...room,
      occupants,
      occupiedBeds,
      freeBeds,
      bedSlots,
      computedStatus,
    };
  });
}

export function computeStudentStats(students: StudentRecord[]): StudentStats {
  const roomSummaries = computeRoomOccupancies(students);
  const residentialRooms = roomSummaries.filter((r) => !r.isCommon);

  const stayingStudents = students.filter(
    (s) => s.accommodationStatus === "staying"
  ).length;
  const checkedOutStudents = students.filter(
    (s) => s.accommodationStatus === "checked_out"
  ).length;
  const pendingStudents = students.filter(
    (s) => s.accommodationStatus === "pending"
  ).length;

  const fullyEmptyRoomsCount = residentialRooms.filter(
    (r) => r.computedStatus === "available"
  ).length;
  const partiallyOccupiedRoomsCount = residentialRooms.filter(
    (r) => r.computedStatus === "partial"
  ).length;
  const fullRoomsCount = residentialRooms.filter(
    (r) => r.computedStatus === "occupied"
  ).length;

  const totalResidentialBeds = residentialRooms.reduce(
    (sum, r) => sum + r.bedCapacity,
    0
  );
  const occupiedBedsCount = residentialRooms.reduce(
    (sum, r) => sum + r.occupiedBeds,
    0
  );
  const freeBedsCount = Math.max(0, totalResidentialBeds - occupiedBedsCount);

  return {
    totalStudents: students.length,
    stayingStudents,
    checkedOutStudents,
    pendingStudents,
    availableRoomsCount: fullyEmptyRoomsCount + partiallyOccupiedRoomsCount,
    fullyEmptyRoomsCount,
    partiallyOccupiedRoomsCount,
    fullRoomsCount,
    totalResidentialBeds,
    occupiedBedsCount,
    freeBedsCount,
  };
}
