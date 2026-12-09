import type {
  AccommodationStatus,
  AcademicYear,
  Gender,
  ScholarshipStatus,
  StudentFormValues,
  StudentRecord,
} from "./student";
import type { FloorNumber } from "./dormitory";

/**
 * Future ASP.NET Core 8/9 + PostgreSQL REST API Data Contracts.
 * Field shapes align with PascalCase/camelCase JSON serialization in ASP.NET Core
 * and RFC 7807 ProblemDetails error payloads.
 */

export interface ApiProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}

export interface StudentDto {
  id: string;
  studentId: string;
  fullName: string;
  gender: Gender;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
  email: string;
  profilePhotoUrl: string;
  university: string;
  faculty: string;
  major: string;
  academicYear: AcademicYear;
  scholarshipStatus: ScholarshipStatus;
  building: string;
  floor: FloorNumber;
  roomNumber: string;
  bedNumber: 1 | 2 | 3;
  checkInDate: string;
  expectedCheckOutDate: string;
  accommodationStatus: AccommodationStatus;
  isDemoData?: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateStudentRequest {
  student: StudentFormValues;
}

export interface UpdateStudentRequest {
  id: string;
  student: StudentFormValues;
}

export interface TransferRoomRequest {
  studentId: string;
  targetBuilding: string;
  targetFloor: FloorNumber;
  targetRoomNumber: string;
  targetBedNumber: 1 | 2 | 3;
  reason?: string;
}

export interface StudentQueryParameters {
  search?: string;
  floor?: FloorNumber;
  roomNumber?: string;
  gender?: Gender;
  accommodationStatus?: AccommodationStatus;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}

export interface PagedApiResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DormitoryOccupancyDto {
  totalResidentialRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  freeBeds: number;
}

export function mapDtoToStudentRecord(dto: StudentDto): StudentRecord {
  return {
    id: dto.id,
    studentId: dto.studentId,
    fullName: dto.fullName,
    gender: dto.gender,
    dateOfBirth: dto.dateOfBirth,
    nationality: dto.nationality,
    phoneNumber: dto.phoneNumber,
    email: dto.email,
    profilePhoto: dto.profilePhotoUrl,
    university: dto.university,
    faculty: dto.faculty,
    major: dto.major,
    academicYear: dto.academicYear,
    scholarshipStatus: dto.scholarshipStatus,
    building: dto.building,
    floor: dto.floor,
    roomNumber: dto.roomNumber,
    bedNumber: dto.bedNumber,
    checkInDate: dto.checkInDate,
    expectedCheckOutDate: dto.expectedCheckOutDate,
    accommodationStatus: dto.accommodationStatus,
    isDemoData: dto.isDemoData,
    createdAt: dto.createdAtUtc,
    updatedAt: dto.updatedAtUtc,
  };
}
