import { create } from "zustand";
import { TRANSLATIONS, interpolate } from "../i18n/translations";
import { StudentServiceError, studentService } from "../services/studentService";
import type { TransferRoomRequest } from "../types/api";
import type { FloorNumber } from "../types/dormitory";
import type {
  AdminSession,
  AppPortalView,
  LanguageCode,
  NotificationToast,
  SortDirection,
  StudentFilterState,
  StudentFormValues,
  StudentRecord,
  StudentSortField,
  StudentSubmissionReceipt,
  UserRole,
} from "../types/student";
import {
  generateDeterministicId,
} from "../utils/security";

const LANG_STORAGE_KEY = "nuol-dormitory-language";
const ADMIN_SESSION_STORAGE_KEY = "nuol-dormitory-admin-session-v1";

function getInitialLanguage(): LanguageCode {
  if (typeof window === "undefined") return "km";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "km" || saved === "en" || saved === "lo") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "km"; // Khmer default
}

function getInitialPortalView(): AppPortalView {
  if (typeof window === "undefined") return "user";
  return window.location.hash === "#/admin" ? "admin" : "user";
}

function getInitialAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (
      parsed &&
      parsed.authenticated &&
      typeof parsed.token === "string" &&
      parsed.token.length > 0 &&
      (!parsed.expiresAt || Date.parse(parsed.expiresAt) > Date.now()) &&
      (parsed.role === "admin" ||
        parsed.role === "staff" ||
        parsed.role === "leader")
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export interface RoomPrefillTarget {
  floor: FloorNumber;
  roomNumber: string;
  bedNumber: 1 | 2 | 3;
}

interface StudentStoreState {
  students: StudentRecord[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
  hasLoaded: boolean;

  language: LanguageCode;
  portalView: AppPortalView;
  adminSession: AdminSession | null;
  role: UserRole;
  maskPII: boolean;

  filters: StudentFilterState;
  sortField: StudentSortField;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;

  // Public Student Self-Registration state
  selfRegPrefillTarget: RoomPrefillTarget | null;
  lastSelfSubmissionReceipt: StudentSubmissionReceipt | null;

  // Cross-component modal triggers
  formModalOpen: boolean;
  editingStudent: StudentRecord | null;
  prefillRoomTarget: RoomPrefillTarget | null;
  viewingStudentId: string | null;
  deletingStudentId: string | null;
  transferringStudentId: string | null;
  inspectedRoomCode: string | null;

  notifications: NotificationToast[];

  // Actions
  loadStudents: () => Promise<void>;
  submitSelfRegistration: (
    values: StudentFormValues
  ) => Promise<StudentRecord | null>;
  approveApplication: (id: string) => Promise<StudentRecord | null>;
  rejectApplication: (id: string) => Promise<boolean>;
  createStudent: (values: StudentFormValues) => Promise<StudentRecord | null>;
  updateStudent: (
    id: string,
    values: StudentFormValues
  ) => Promise<StudentRecord | null>;
  deleteStudent: (id: string) => Promise<boolean>;
  transferStudentRoom: (
    request: TransferRoomRequest
  ) => Promise<StudentRecord | null>;
  resetDemoData: () => Promise<void>;

  setPortalView: (view: AppPortalView) => void;
  loginAdmin: (username: string, passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;
  setSelfRegPrefillTarget: (target: RoomPrefillTarget | null) => void;
  clearSelfSubmissionReceipt: () => void;

  setLanguage: (lang: LanguageCode) => void;
  setRole: (role: UserRole) => void;
  toggleMaskPII: () => void;

  setFilters: (patch: Partial<StudentFilterState>) => void;
  resetFilters: () => void;
  setSort: (field: StudentSortField) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;

  openAddModal: (prefill?: RoomPrefillTarget) => void;
  openEditModal: (student: StudentRecord) => void;
  closeFormModal: () => void;
  openDetailsModal: (studentId: string | null) => void;
  openDeleteDialog: (studentId: string | null) => void;
  openTransferModal: (studentId: string | null) => void;
  openRoomInspectModal: (roomCode: string | null) => void;

  pushNotification: (
    toast: Omit<NotificationToast, "id">
  ) => void;
  dismissNotification: (id: string) => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: StudentFilterState = {
  search: "",
  floor: "all",
  roomNumber: "all",
  gender: "all",
  status: "all",
};

export const useStudentStore = create<StudentStoreState>((set, get) => {
  const initialSession = getInitialAdminSession();
  const initialRole: UserRole = initialSession ? initialSession.role : "viewer";

  return {
  students: [],
  loading: false,
  submitting: false,
  error: null,
  hasLoaded: false,

  language: getInitialLanguage(),
  portalView: getInitialPortalView(),
  adminSession: initialSession,
  role: initialRole,
  maskPII:
    initialRole === "viewer" ||
    (initialRole === "leader" && !initialSession?.permissions?.canViewSensitivePII),

  filters: DEFAULT_FILTERS,
  sortField: "roomNumber",
  sortDirection: "asc",
  page: 1,
  pageSize: 8,

  selfRegPrefillTarget: null,
  lastSelfSubmissionReceipt: null,

  formModalOpen: false,
  editingStudent: null,
  prefillRoomTarget: null,
  viewingStudentId: null,
  deletingStudentId: null,
  transferringStudentId: null,
  inspectedRoomCode: null,

  notifications: [],

  loadStudents: async () => {
    const { adminSession } = get();
    set({ loading: true, error: null });
    try {
      const records =
        adminSession?.authenticated && adminSession.token
          ? await studentService.listStudents(adminSession.token)
          : await studentService.listPublicAvailability();
      set({ students: records, loading: false, hasLoaded: true });
    } catch (err) {
      if (err instanceof StudentServiceError && err.statusCode === 401) {
        get().logoutAdmin();
        const publicRecords = await studentService
          .listPublicAvailability()
          .catch(() => []);
        set({
          students: publicRecords,
          loading: false,
          hasLoaded: true,
          error: null,
        });
        return;
      }
      const message =
        err instanceof Error ? err.message : "Failed to load student records.";
      set({ loading: false, error: message });
    }
  },

  submitSelfRegistration: async (values) => {
    const { language, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ submitting: true, error: null });
    try {
      const created = await studentService.submitSelfRegistration(
        values,
        language
      );
      const fresh = await studentService.listPublicAvailability();
      set({
        students: fresh,
        submitting: false,
        selfRegPrefillTarget: null,
        lastSelfSubmissionReceipt: {
          id: created.id,
          studentId: created.studentId,
          fullName: created.fullName,
          floor: created.floor,
          roomNumber: created.roomNumber,
          bedNumber: created.bedNumber,
          checkInDate: created.checkInDate,
          expectedCheckOutDate: created.expectedCheckOutDate,
          submittedAt: created.createdAt,
        },
      });
      pushNotification({
        type: "success",
        title: t.notifications.selfRegSuccessTitle,
        message: interpolate(t.notifications.selfRegSuccessMsg, {
          name: created.fullName,
          room: created.roomNumber,
          bed: created.bedNumber,
        }),
      });
      return created;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return null;
    }
  },

  approveApplication: async (id) => {
    const { role, language, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ submitting: true, error: null });
    try {
      const approved = await studentService.approveApplication(id, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set({ students: fresh, submitting: false });
      pushNotification({
        type: "success",
        title: t.notifications.approveSuccessTitle,
        message: interpolate(t.notifications.approveSuccessMsg, {
          name: approved.fullName,
          room: approved.roomNumber,
        }),
      });
      return approved;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return null;
    }
  },

  rejectApplication: async (id) => {
    const { role, language, students, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    const target = students.find((s) => s.id === id);
    set({ submitting: true, error: null });
    try {
      await studentService.rejectApplication(id, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set({ students: fresh, submitting: false });
      pushNotification({
        type: "info",
        title: t.notifications.rejectSuccessTitle,
        message: interpolate(t.notifications.rejectSuccessMsg, {
          name: target?.fullName ?? "",
        }),
      });
      return true;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return false;
    }
  },

  createStudent: async (values) => {
    const { role, language, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ submitting: true, error: null });
    try {
      const created = await studentService.createStudent(values, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set({
        students: fresh,
        submitting: false,
        formModalOpen: false,
        editingStudent: null,
        prefillRoomTarget: null,
        page: 1,
      });
      pushNotification({
        type: "success",
        title: t.notifications.createSuccessTitle,
        message: interpolate(t.notifications.createSuccessMsg, {
          name: created.fullName,
          room: created.roomNumber,
          bed: created.bedNumber,
        }),
      });
      return created;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return null;
    }
  },

  updateStudent: async (id, values) => {
    const { role, language, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ submitting: true, error: null });
    try {
      const updated = await studentService.updateStudent(id, values, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set({
        students: fresh,
        submitting: false,
        formModalOpen: false,
        editingStudent: null,
        prefillRoomTarget: null,
      });
      pushNotification({
        type: "success",
        title: t.notifications.updateSuccessTitle,
        message: interpolate(t.notifications.updateSuccessMsg, {
          name: updated.fullName,
        }),
      });
      return updated;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return null;
    }
  },

  deleteStudent: async (id) => {
    const { role, language, students, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    const target = students.find((s) => s.id === id);
    set({ submitting: true, error: null });
    try {
      await studentService.deleteStudent(id, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set((state) => ({
        students: fresh,
        submitting: false,
        deletingStudentId: null,
        viewingStudentId:
          state.viewingStudentId === id ? null : state.viewingStudentId,
      }));
      pushNotification({
        type: "success",
        title: t.notifications.deleteSuccessTitle,
        message: interpolate(t.notifications.deleteSuccessMsg, {
          name: target?.fullName ?? "",
          room: target?.roomNumber ?? "",
        }),
      });
      return true;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return false;
    }
  },

  transferStudentRoom: async (request) => {
    const { role, language, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ submitting: true, error: null });
    try {
      const updated = await studentService.transferRoom(request, {
        role,
        language,
        token: adminSession?.token,
      });
      const fresh = await studentService.listStudents(adminSession?.token);
      set({
        students: fresh,
        submitting: false,
        transferringStudentId: null,
      });
      pushNotification({
        type: "success",
        title: t.notifications.transferSuccessTitle,
        message: interpolate(t.notifications.transferSuccessMsg, {
          name: updated.fullName,
          room: updated.roomNumber,
          bed: updated.bedNumber,
        }),
      });
      return updated;
    } catch (err) {
      const message =
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : t.notifications.errorTitle;
      set({ submitting: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
      return null;
    }
  },

  resetDemoData: async () => {
    const { role, language, adminSession, pushNotification } = get();
    const t = TRANSLATIONS[language];
    set({ loading: true, error: null });
    try {
      const seeded = await studentService.resetDemoData({
        role,
        language,
        token: adminSession?.token,
      });
      set({
        students: seeded,
        loading: false,
        filters: DEFAULT_FILTERS,
        page: 1,
      });
      pushNotification({
        type: "info",
        title: t.notifications.resetSuccessTitle,
        message: t.notifications.resetSuccessMsg,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t.notifications.errorTitle;
      set({ loading: false, error: message });
      pushNotification({
        type: "error",
        title: t.notifications.errorTitle,
        message,
      });
    }
  },

  setPortalView: (view) => {
    if (typeof window !== "undefined") {
      if (view === "admin") {
        window.location.hash = "#/admin";
      } else if (window.location.hash === "#/admin") {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    set({ portalView: view, error: null });
  },

  loginAdmin: async (username, passcode) => {
    set({ submitting: true, error: null });
    try {
      const session = await studentService.loginAdmin(username, passcode);
      try {
        window.sessionStorage.setItem(
          ADMIN_SESSION_STORAGE_KEY,
          JSON.stringify(session)
        );
      } catch {
        // Ignore session storage errors
      }
      set({
        adminSession: session,
        role: session.role,
        maskPII:
          session.role === "leader" && !session.permissions?.canViewSensitivePII,
        submitting: false,
        error: null,
      });
      await get().loadStudents();
      return true;
    } catch (err) {
      const message =
        err instanceof StudentServiceError
          ? err.statusCode === 401
            ? null
            : err.message
          : err instanceof Error
            ? err.message
            : null;
      set({ submitting: false, error: message });
      return false;
    }
  },

  logoutAdmin: () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore session storage errors
    }
    set({
      adminSession: null,
      role: "viewer",
      maskPII: true,
      formModalOpen: false,
      editingStudent: null,
      viewingStudentId: null,
      deletingStudentId: null,
      transferringStudentId: null,
      inspectedRoomCode: null,
    });
    void get().loadStudents();
  },

  setSelfRegPrefillTarget: (target) => set({ selfRegPrefillTarget: target }),
  clearSelfSubmissionReceipt: () => set({ lastSelfSubmissionReceipt: null }),

  setLanguage: (lang) => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
    set({ language: lang });
  },

  setRole: (role) => {
    set({
      role,
      maskPII: role === "viewer",
    });
  },

  toggleMaskPII: () => {
    set((state) => ({
      maskPII: state.role === "viewer" ? true : !state.maskPII,
    }));
  },

  setFilters: (patch) => {
    set((state) => ({
      filters: {
        ...state.filters,
        ...patch,
        // Reset room selection if floor changed and current room does not match floor
        ...(patch.floor !== undefined &&
        patch.floor !== "all" &&
        state.filters.roomNumber !== "all" &&
        !state.filters.roomNumber.startsWith(String(patch.floor))
          ? { roomNumber: "all" }
          : {}),
      },
      page: 1,
    }));
  },

  resetFilters: () => set({ filters: DEFAULT_FILTERS, page: 1 }),

  setSort: (field) => {
    set((state) => ({
      sortField: field,
      sortDirection:
        state.sortField === field && state.sortDirection === "asc"
          ? "desc"
          : "asc",
      page: 1,
    }));
  },

  setPage: (page) => set({ page }),
  setPageSize: (pageSize) => set({ pageSize, page: 1 }),

  openAddModal: (prefill) =>
    set({
      formModalOpen: true,
      editingStudent: null,
      prefillRoomTarget: prefill ?? null,
      error: null,
    }),

  openEditModal: (student) =>
    set({
      formModalOpen: true,
      editingStudent: student,
      prefillRoomTarget: null,
      error: null,
    }),

  closeFormModal: () =>
    set({
      formModalOpen: false,
      editingStudent: null,
      prefillRoomTarget: null,
    }),

  openDetailsModal: (studentId) => set({ viewingStudentId: studentId }),
  openDeleteDialog: (studentId) => set({ deletingStudentId: studentId }),
  openTransferModal: (studentId) => set({ transferringStudentId: studentId }),
  openRoomInspectModal: (roomCode) => set({ inspectedRoomCode: roomCode }),

  pushNotification: (toast) => {
    const id = generateDeterministicId("toast");
    set((state) => ({
      notifications: [...state.notifications.slice(-3), { ...toast, id }],
    }));
    setTimeout(() => {
      get().dismissNotification(id);
    }, 4500);
  },

  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  clearError: () => set({ error: null }),
  };
});
