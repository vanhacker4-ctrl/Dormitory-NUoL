import { DEMO_STUDENTS } from "../data/demoStudents";
import { getRoomCatalogByCode } from "../data/roomInventory";
import { TRANSLATIONS } from "../i18n/translations";
import { validateStudentSync } from "../schemas/studentSchema";
import type {
  ApiProblemDetails,
  CreateStudentRequest,
  StudentDto,
  TransferRoomRequest,
  UpdateStudentRequest,
} from "../types/api";
import { mapDtoToStudentRecord } from "../types/api";
import type { FloorNumber } from "../types/dormitory";
import type {
  AccommodationStatus,
  AdminSession,
  LanguageCode,
  StudentFormValues,
  StudentRecord,
  UserRole,
} from "../types/student";
import { generateDeterministicId, getRolePermissions } from "../utils/security";

export const STUDENTS_STORAGE_KEY = "nuol-dormitory-students-v1";

export class StudentServiceError extends Error {
  public readonly code: string;
  public readonly statusCode?: number;
  public readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    code = "VALIDATION_ERROR",
    fieldErrors?: Record<string, string>,
    statusCode?: number
  ) {
    super(message);
    this.name = "StudentServiceError";
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.statusCode = statusCode;
  }
}

export interface ServiceActorContext {
  role: UserRole;
  language: LanguageCode;
  token?: string;
}

export interface PublicAvailabilityItem {
  id: string;
  floor: FloorNumber;
  roomNumber: string;
  bedNumber: 1 | 2 | 3;
  accommodationStatus: AccommodationStatus;
}

export interface IStudentService {
  readonly mode: "neon" | "local";
  readonly apiUrl?: string;
  listPublicAvailability(): Promise<StudentRecord[]>;
  loginAdmin(username: string, passcode: string): Promise<AdminSession>;
  listStudents(token?: string): Promise<StudentRecord[]>;
  submitSelfRegistration(
    payload: StudentFormValues,
    language: LanguageCode
  ): Promise<StudentRecord>;
  approveApplication(
    id: string,
    actor: ServiceActorContext
  ): Promise<StudentRecord>;
  rejectApplication(id: string, actor: ServiceActorContext): Promise<void>;
  createStudent(
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord>;
  updateStudent(
    id: string,
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord>;
  deleteStudent(id: string, actor: ServiceActorContext): Promise<void>;
  transferRoom(
    request: TransferRoomRequest,
    actor: ServiceActorContext
  ): Promise<StudentRecord>;
  resetDemoData(actor: ServiceActorContext): Promise<StudentRecord[]>;
}

function mapAvailabilityToPublicStub(
  item: PublicAvailabilityItem
): StudentRecord {
  return {
    id: item.id,
    studentId: "",
    fullName: "",
    gender: "other",
    dateOfBirth: "",
    nationality: "",
    phoneNumber: "",
    email: "",
    profilePhoto: "",
    university: "",
    faculty: "",
    major: "",
    academicYear: 1,
    scholarshipStatus: "full",
    building: "Dong Dok Dormitory A",
    floor: item.floor,
    roomNumber: item.roomNumber,
    bedNumber: item.bedNumber,
    checkInDate: "",
    expectedCheckOutDate: "",
    accommodationStatus: item.accommodationStatus,
    isDemoData: false,
    createdAt: "",
    updatedAt: "",
  };
}

function waitAsync(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStoredStudents(): StudentRecord[] {
  if (typeof window === "undefined") return [...DEMO_STUDENTS];
  try {
    const raw = window.localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STUDENTS_STORAGE_KEY,
        JSON.stringify(DEMO_STUDENTS)
      );
      return [...DEMO_STUDENTS];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as StudentRecord[];
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return [...DEMO_STUDENTS];
}

function writeStoredStudents(records: StudentRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    throw new StudentServiceError(
      "Unable to save data to browser storage.",
      "STORAGE_ERROR"
    );
  }
}

/**
 * Fallback local browser adapter when no Neon Functions endpoint is configured.
 */
export class LocalStorageStudentService implements IStudentService {
  public readonly mode = "local" as const;

  async listPublicAvailability(): Promise<StudentRecord[]> {
    await waitAsync(100);
    return readStoredStudents().map((s) =>
      mapAvailabilityToPublicStub({
        id: s.id,
        floor: s.floor,
        roomNumber: s.roomNumber,
        bedNumber: s.bedNumber,
        accommodationStatus: s.accommodationStatus,
      })
    );
  }

  async loginAdmin(): Promise<AdminSession> {
    throw new StudentServiceError(
      "Neon API URL is not configured in environment.",
      "CONFIG_ERROR",
      undefined,
      503
    );
  }

  async listStudents(): Promise<StudentRecord[]> {
    await waitAsync(100);
    return readStoredStudents();
  }

  async submitSelfRegistration(
    payload: StudentFormValues,
    language: LanguageCode
  ): Promise<StudentRecord> {
    await waitAsync(140);
    const messages = TRANSLATIONS[language].validation;
    const sanitizedPayload: StudentFormValues = {
      ...payload,
      accommodationStatus: "pending",
    };

    const current = readStoredStudents();
    const check = validateStudentSync(sanitizedPayload, {
      messages,
      existingStudents: current,
    });
    if (!check.success) {
      throw new StudentServiceError(
        check.errorMessage,
        "VALIDATION_ERROR",
        check.fieldErrors
      );
    }

    const nowIso = new Date().toISOString();
    const newRecord: StudentRecord = {
      ...sanitizedPayload,
      studentId: sanitizedPayload.studentId.trim(),
      fullName: sanitizedPayload.fullName.trim(),
      nationality: sanitizedPayload.nationality.trim(),
      phoneNumber: sanitizedPayload.phoneNumber.trim(),
      email: sanitizedPayload.email.trim(),
      university: sanitizedPayload.university.trim(),
      faculty: sanitizedPayload.faculty.trim(),
      major: sanitizedPayload.major.trim(),
      id: generateDeterministicId("stu"),
      isDemoData: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    writeStoredStudents([newRecord, ...current]);
    return newRecord;
  }

  async approveApplication(
    id: string,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    await waitAsync(120);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canEdit) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    const target = current.find((s) => s.id === id);
    if (!target) {
      throw new StudentServiceError("Student record not found.", "NOT_FOUND");
    }
    const updated: StudentRecord = {
      ...target,
      accommodationStatus: "staying",
      updatedAt: new Date().toISOString(),
    };
    writeStoredStudents(current.map((s) => (s.id === id ? updated : s)));
    return updated;
  }

  async rejectApplication(
    id: string,
    actor: ServiceActorContext
  ): Promise<void> {
    await waitAsync(120);
    const messages = TRANSLATIONS[actor.language].validation;
    const perms = getRolePermissions(actor.role);
    if (!perms.canEdit) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    const target = current.find((s) => s.id === id);
    if (!target) {
      throw new StudentServiceError("Student record not found.", "NOT_FOUND");
    }
    if (target.accommodationStatus !== "pending" && !perms.canDelete) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    writeStoredStudents(current.filter((s) => s.id !== id));
  }

  async createStudent(
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    await waitAsync(140);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canCreate) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    const check = validateStudentSync(payload, {
      messages,
      existingStudents: current,
    });
    if (!check.success) {
      throw new StudentServiceError(
        check.errorMessage,
        "VALIDATION_ERROR",
        check.fieldErrors
      );
    }
    const nowIso = new Date().toISOString();
    const newRecord: StudentRecord = {
      ...payload,
      studentId: payload.studentId.trim(),
      fullName: payload.fullName.trim(),
      nationality: payload.nationality.trim(),
      phoneNumber: payload.phoneNumber.trim(),
      email: payload.email.trim(),
      university: payload.university.trim(),
      faculty: payload.faculty.trim(),
      major: payload.major.trim(),
      id: generateDeterministicId("stu"),
      isDemoData: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeStoredStudents([newRecord, ...current]);
    return newRecord;
  }

  async updateStudent(
    id: string,
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    await waitAsync(140);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canEdit) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    const existing = current.find((s) => s.id === id);
    if (!existing) {
      throw new StudentServiceError("Student record not found.", "NOT_FOUND");
    }
    const check = validateStudentSync(payload, {
      messages,
      existingStudents: current,
      editingRecordId: id,
    });
    if (!check.success) {
      throw new StudentServiceError(
        check.errorMessage,
        "VALIDATION_ERROR",
        check.fieldErrors
      );
    }
    const updated: StudentRecord = {
      ...existing,
      ...payload,
      isDemoData: false,
      updatedAt: new Date().toISOString(),
    };
    writeStoredStudents(current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }

  async deleteStudent(id: string, actor: ServiceActorContext): Promise<void> {
    await waitAsync(120);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canDelete) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    writeStoredStudents(current.filter((s) => s.id !== id));
  }

  async transferRoom(
    request: TransferRoomRequest,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    await waitAsync(140);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canTransfer) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const current = readStoredStudents();
    const targetStudent = current.find((s) => s.id === request.studentId);
    if (!targetStudent) {
      throw new StudentServiceError("Student record not found.", "NOT_FOUND");
    }
    const room = getRoomCatalogByCode(request.targetRoomNumber);
    if (!room || room.floor !== request.targetFloor || room.isCommon) {
      throw new StudentServiceError(messages.invalidRoomForFloor, "VALIDATION_ERROR");
    }
    const updated: StudentRecord = {
      ...targetStudent,
      building: request.targetBuilding,
      floor: request.targetFloor,
      roomNumber: request.targetRoomNumber,
      bedNumber: request.targetBedNumber,
      accommodationStatus:
        targetStudent.accommodationStatus === "checked_out"
          ? "staying"
          : targetStudent.accommodationStatus,
      isDemoData: false,
      updatedAt: new Date().toISOString(),
    };
    writeStoredStudents(
      current.map((s) => (s.id === targetStudent.id ? updated : s))
    );
    return updated;
  }

  async resetDemoData(actor: ServiceActorContext): Promise<StudentRecord[]> {
    await waitAsync(120);
    const messages = TRANSLATIONS[actor.language].validation;
    if (!getRolePermissions(actor.role).canManageDemoData) {
      throw new StudentServiceError(messages.unauthorized, "FORBIDDEN");
    }
    const seeded = [...DEMO_STUDENTS];
    writeStoredStudents(seeded);
    return seeded;
  }
}

/**
 * Live Neon Functions + Lakebase Postgres REST Client.
 */
export class NeonFunctionsStudentService implements IStudentService {
  public readonly mode = "neon" as const;
  public readonly apiUrl: string;

  constructor(baseUrl: string) {
    this.apiUrl = baseUrl.replace(/\/+$/, "");
  }

  private async requestJson<T>(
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

    const response = await fetch(`${this.apiUrl}${path}`, {
      ...init,
      headers,
    });

    if (!response.ok) {
      let problem: ApiProblemDetails | null = null;
      try {
        problem = (await response.json()) as ApiProblemDetails;
      } catch {
        // Non-JSON body
      }
      throw new StudentServiceError(
        problem?.detail ?? problem?.title ?? `HTTP ${response.status}`,
        `HTTP_${response.status}`,
        undefined,
        response.status
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  async listPublicAvailability(): Promise<StudentRecord[]> {
    const items = await this.requestJson<PublicAvailabilityItem[]>(
      "/api/v1/availability"
    );
    return items.map(mapAvailabilityToPublicStub);
  }

  async loginAdmin(username: string, passcode: string): Promise<AdminSession> {
    const res = await this.requestJson<{
      token: string;
      role: "admin" | "staff" | "leader";
      username: string;
      displayName: string;
      expiresAt: string;
      leaderSlot?: 1 | 2 | 3;
      assignedFloor?: 1 | 2 | 3 | null;
      permissions?: AdminSession["permissions"];
    }>("/api/v1/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: username,
        password: passcode,
        username,
        passcode,
      }),
    });

    return {
      authenticated: true,
      role: res.role,
      username: res.username,
      displayName: res.displayName,
      token: res.token,
      expiresAt: res.expiresAt,
      leaderSlot: res.leaderSlot,
      assignedFloor: res.assignedFloor,
      permissions: res.permissions,
      signedInAt: new Date().toISOString(),
    };
  }

  async listStudents(token?: string): Promise<StudentRecord[]> {
    if (!token) {
      return this.listPublicAvailability();
    }
    const dtos = await this.requestJson<StudentDto[]>(
      "/api/v1/students",
      undefined,
      token
    );
    return dtos.map(mapDtoToStudentRecord);
  }

  async submitSelfRegistration(
    payload: StudentFormValues
  ): Promise<StudentRecord> {
    const body: CreateStudentRequest = {
      student: { ...payload, accommodationStatus: "pending" },
    };
    const dto = await this.requestJson<StudentDto>(
      "/api/v1/students/self-register",
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    return mapDtoToStudentRecord(dto);
  }

  async approveApplication(
    id: string,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    const dto = await this.requestJson<StudentDto>(
      `/api/v1/students/${encodeURIComponent(id)}/approve`,
      { method: "POST" },
      actor.token
    );
    return mapDtoToStudentRecord(dto);
  }

  async rejectApplication(
    id: string,
    actor: ServiceActorContext
  ): Promise<void> {
    await this.requestJson<void>(
      `/api/v1/students/${encodeURIComponent(id)}/reject`,
      { method: "POST" },
      actor.token
    );
  }

  async createStudent(
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    const body: CreateStudentRequest = { student: payload };
    const dto = await this.requestJson<StudentDto>(
      "/api/v1/students",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      actor.token
    );
    return mapDtoToStudentRecord(dto);
  }

  async updateStudent(
    id: string,
    payload: StudentFormValues,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    const body: UpdateStudentRequest = { id, student: payload };
    const dto = await this.requestJson<StudentDto>(
      `/api/v1/students/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(body),
      },
      actor.token
    );
    return mapDtoToStudentRecord(dto);
  }

  async deleteStudent(id: string, actor: ServiceActorContext): Promise<void> {
    await this.requestJson<void>(
      `/api/v1/students/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      actor.token
    );
  }

  async transferRoom(
    request: TransferRoomRequest,
    actor: ServiceActorContext
  ): Promise<StudentRecord> {
    const dto = await this.requestJson<StudentDto>(
      `/api/v1/students/${encodeURIComponent(request.studentId)}/transfer`,
      {
        method: "POST",
        body: JSON.stringify(request),
      },
      actor.token
    );
    return mapDtoToStudentRecord(dto);
  }

  async resetDemoData(actor: ServiceActorContext): Promise<StudentRecord[]> {
    const dtos = await this.requestJson<StudentDto[]>(
      "/api/v1/students/reset-demo",
      { method: "POST" },
      actor.token
    );
    return dtos.map(mapDtoToStudentRecord);
  }
}

const explicitApiBase =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim()
    : "";

const resolvedNeonApiUrl = explicitApiBase || (typeof __NEON_API_URL__ !== "undefined" ? __NEON_API_URL__ : "");

const useSameOriginApi =
  !explicitApiBase &&
  (resolvedNeonApiUrl.length === 0 ||
    (typeof __LOCAL_API_BRIDGE__ !== "undefined" &&
      __LOCAL_API_BRIDGE__ &&
      typeof window !== "undefined" &&
      (window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost")));

const effectiveApiBase = useSameOriginApi ? "" : resolvedNeonApiUrl;

export const resolvedApiBaseUrl = effectiveApiBase;

export const studentService: IStudentService =
  useSameOriginApi || effectiveApiBase.length > 0
    ? new NeonFunctionsStudentService(effectiveApiBase)
    : new LocalStorageStudentService();
