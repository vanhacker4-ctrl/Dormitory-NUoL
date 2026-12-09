import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Database,
  DoorOpen,
  Download,
  Eye,
  EyeOff,
  Globe,
  Info,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Shield,
  Sun,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import {
  computeRoomOccupancies,
  computeStudentStats,
} from "../../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import { studentService } from "../../services/studentService";
import { useStudentStore } from "../../store/useStudentStore";
import type {
  CameraPresetId,
  FloorNumber,
  ThemeMode,
} from "../../types/dormitory";
import type { LanguageCode } from "../../types/student";
import { escapeCsvCell, getRolePermissions } from "../../utils/security";
import {
  MOTION_TIMING,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "../MotionPrimitives";
import NuolLogo from "../NuolLogo";
import RoomOccupancyModal from "../student-management/RoomOccupancyModal";
import RoomTransferModal from "../student-management/RoomTransferModal";
import StudentAvatar from "../student-management/StudentAvatar";
import StudentDeleteDialog from "../student-management/StudentDeleteDialog";
import StudentDetailsModal from "../student-management/StudentDetailsModal";
import StudentForm from "../student-management/StudentForm";
import StudentTable from "../student-management/StudentTable";
import {
  AdminLeadersConfigPanel,
  AdminPushBroadcastPanel,
  AdminRequestsWorkflowPanel,
} from "./AdminRequestsLeadersPushPanels";

interface AdminPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onFocusRoomIn3DFromAdmin: (
    floor: FloorNumber,
    preset: CameraPresetId
  ) => void;
}

type AdminTab =
  | "overview"
  | "requests"
  | "students"
  | "rooms"
  | "leaders"
  | "notifications"
  | "system";

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "km", label: "KH" },
  { code: "en", label: "EN" },
  { code: "lo", label: "LO" },
];

export default function AdminPage({
  theme,
  onToggleTheme,
  onFocusRoomIn3DFromAdmin,
}: AdminPageProps) {
  const {
    students,
    loading,
    submitting,
    error,
    hasLoaded,
    language,
    adminSession,
    role,
    maskPII,
    filters,
    sortField,
    sortDirection,
    page,
    pageSize,
    formModalOpen,
    editingStudent,
    prefillRoomTarget,
    viewingStudentId,
    deletingStudentId,
    transferringStudentId,
    inspectedRoomCode,
    notifications,
    loadStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    transferStudentRoom,
    approveApplication,
    rejectApplication,
    resetDemoData,
    setPortalView,
    logoutAdmin,
    setLanguage,
    toggleMaskPII,
    setFilters,
    resetFilters,
    setSort,
    setPage,
    setPageSize,
    openAddModal,
    openEditModal,
    closeFormModal,
    openDetailsModal,
    openDeleteDialog,
    openTransferModal,
    openRoomInspectModal,
    dismissNotification,
    clearError,
  } = useStudentStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [selectedFloorMatrix, setSelectedFloorMatrix] =
    useState<FloorNumber>(2);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (!hasLoaded) {
      void loadStudents();
    }
  }, [hasLoaded, loadStudents]);

  useEffect(() => {
    if (!formModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) closeFormModal();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [formModalOpen, submitting, closeFormModal]);

  const t = TRANSLATIONS[language];
  const permissions = useMemo(() => getRolePermissions(role), [role]);
  const effectiveMaskPII = role === "viewer" ? true : maskPII;

  const stats = useMemo(() => computeStudentStats(students), [students]);
  const roomOccupancies = useMemo(
    () => computeRoomOccupancies(students),
    [students]
  );

  const pendingApplications = useMemo(
    () => students.filter((s) => s.accommodationStatus === "pending"),
    [students]
  );

  const filteredAndSortedStudents = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const filtered = students.filter((s) => {
      if (filters.floor !== "all" && s.floor !== filters.floor) return false;
      if (filters.roomNumber !== "all" && s.roomNumber !== filters.roomNumber) {
        return false;
      }
      if (filters.gender !== "all" && s.gender !== filters.gender) return false;
      if (filters.status !== "all" && s.accommodationStatus !== filters.status) {
        return false;
      }
      if (query.length > 0) {
        const haystack =
          `${s.fullName} ${s.studentId} ${s.roomNumber} ${s.phoneNumber}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA = String(a[sortField]).toLowerCase();
      const valB = String(b[sortField]).toLowerCase();
      const cmp = valA.localeCompare(valB, undefined, { numeric: true });
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [students, filters, sortField, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedStudents.length / pageSize)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedStudents.slice(start, start + pageSize);
  }, [filteredAndSortedStudents, safePage, pageSize]);

  const floorMatrixRooms = useMemo(
    () => roomOccupancies.filter((r) => r.floor === selectedFloorMatrix),
    [roomOccupancies, selectedFloorMatrix]
  );

  const viewingStudent = useMemo(
    () => students.find((s) => s.id === viewingStudentId) ?? null,
    [students, viewingStudentId]
  );
  const deletingStudent = useMemo(
    () => students.find((s) => s.id === deletingStudentId) ?? null,
    [students, deletingStudentId]
  );
  const transferringStudent = useMemo(
    () => students.find((s) => s.id === transferringStudentId) ?? null,
    [students, transferringStudentId]
  );
  const inspectedRoom = useMemo(
    () =>
      inspectedRoomCode
        ? roomOccupancies.find((r) => r.code === inspectedRoomCode) ?? null
        : null,
    [roomOccupancies, inspectedRoomCode]
  );

  const handleExportCsv = () => {
    const headers = [
      "Student ID",
      "Full Name",
      "Gender",
      "Date of Birth",
      "Nationality",
      "Phone",
      "Email",
      "University",
      "Faculty",
      "Major",
      "Academic Year",
      "Scholarship",
      "Building",
      "Floor",
      "Room",
      "Bed",
      "Check-in",
      "Expected Check-out",
      "Status",
      "Demo Record",
    ];
    const rows = filteredAndSortedStudents.map((s) =>
      [
        s.studentId,
        s.fullName,
        s.gender,
        s.dateOfBirth,
        s.nationality,
        s.phoneNumber,
        s.email,
        s.university,
        s.faculty,
        s.major,
        s.academicYear,
        s.scholarshipStatus,
        s.building,
        s.floor,
        s.roomNumber,
        s.bedNumber,
        s.checkInDate,
        s.expectedCheckOutDate,
        s.accommodationStatus,
        Boolean(s.isDemoData),
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nuol-dormitory-students-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const portalModals = (
    <>
      <AnimatePresence>
        {formModalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            onClick={() => {
              if (!submitting) closeFormModal();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-xs"
            style={{ zIndex: 50 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
              onClick={(e) => e.stopPropagation()}
              className="glass-modal my-6 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-6"
            >
              <StudentForm
                language={language}
                mode="admin"
                existingStudents={students}
                editingStudent={editingStudent}
                prefillRoom={prefillRoomTarget}
                submitting={submitting}
                serverError={error}
                onSubmit={async (values) => {
                  if (editingStudent) {
                    await updateStudent(editingStudent.id, values);
                  } else {
                    await createStudent(values);
                  }
                }}
                onCancel={closeFormModal}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <StudentDetailsModal
        student={viewingStudent}
        language={language}
        permissions={permissions}
        maskPII={effectiveMaskPII}
        onClose={() => openDetailsModal(null)}
        onEdit={(s) => openEditModal(s)}
        onTransfer={(s) => openTransferModal(s.id)}
        onDelete={(s) => openDeleteDialog(s.id)}
        onFocusRoomIn3D={onFocusRoomIn3DFromAdmin}
      />

      <StudentDeleteDialog
        student={deletingStudent}
        language={language}
        deleting={submitting}
        onConfirmDelete={async (s) => {
          await deleteStudent(s.id);
        }}
        onCancel={() => openDeleteDialog(null)}
      />

      <RoomTransferModal
        student={transferringStudent}
        allStudents={students}
        language={language}
        submitting={submitting}
        onConfirmTransfer={async (req) => {
          await transferStudentRoom(req);
        }}
        onClose={() => openTransferModal(null)}
      />

      <RoomOccupancyModal
        room={inspectedRoom}
        language={language}
        permissions={permissions}
        onClose={() => openRoomInspectModal(null)}
        onAssignToBed={(floor, roomNumber, bedNumber) =>
          openAddModal({ floor, roomNumber, bedNumber })
        }
        onViewStudent={(s) => openDetailsModal(s.id)}
        onTransferStudent={(s) => openTransferModal(s.id)}
      />

      <AnimatePresence>
        {resetConfirmOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="alertdialog"
            aria-modal="true"
            onClick={() => setResetConfirmOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
            style={{ zIndex: 55 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.26, ease: MOTION_TIMING.ease }}
              onClick={(e) => e.stopPropagation()}
              className="glass-modal w-full max-w-md rounded-3xl p-5 sm:p-6"
            >
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                {t.dashboard.clearDemoConfirmTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {t.dashboard.resetDemoConfirmText}
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(false)}
                  className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {t.dashboard.cancel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setResetConfirmOpen(false);
                    await resetDemoData();
                  }}
                  className="cursor-pointer rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow transition hover:brightness-105"
                >
                  {t.dashboard.confirmReset}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
        style={{ zIndex: 60 }}
      >
        <AnimatePresence>
          {notifications.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
              role="status"
              className={`glass-modal pointer-events-auto flex items-start justify-between gap-2.5 rounded-2xl border px-4 py-3 shadow-2xl ${
                toast.type === "success"
                  ? "border-emerald-500/45"
                  : toast.type === "error"
                    ? "border-rose-500/45"
                    : "border-amber-500/45"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {toast.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                ) : toast.type === "error" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                )}
                <div>
                  <div className="text-xs font-extrabold text-slate-950 dark:text-white">
                    {toast.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-800 dark:text-slate-200">
                    {toast.message}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissNotification(toast.id)}
                className="cursor-pointer rounded-lg p-1 text-slate-700 hover:bg-slate-900/10 dark:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );

  return (
    <div className="relative z-10 min-h-screen px-4 pt-4 pb-14 sm:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-4">
        {/* Dedicated Admin Top Header (Separated from User Site) */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: MOTION_TIMING.ease }}
          className="glass-navbar relative z-20 rounded-2xl px-4 py-3 shadow-lg"
        >
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <NuolLogo size="md" alt="National University of Laos Logo" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <WordRevealText
                    as="h1"
                    mode="mount"
                    delay={0.08}
                    text={t.adminPage.portalTitle}
                    className="font-display text-sm font-extrabold text-slate-950 dark:text-white"
                  />
                  <span className="rounded-full bg-amber-500/25 px-2 py-0.5 text-[10px] font-extrabold text-amber-950 dark:text-amber-200">
                    {adminSession?.displayName} ({role.toUpperCase()})
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  {t.adminPage.portalSubtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPortalView("user")}
                className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-cyan-500/15 dark:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                <span>{t.adminPage.backToUserSite}</span>
              </button>

              <div className="inline-flex h-8 items-center gap-0.5 rounded-xl bg-slate-900/10 p-0.5 ring-1 ring-slate-900/15 dark:bg-white/10 dark:ring-white/15">
                <Globe className="mx-1.5 h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`h-7 cursor-pointer rounded-lg px-2 text-[10px] font-extrabold ${
                      language === opt.code
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle Theme"
                className="glass-surface inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-slate-900 dark:text-white"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-700" />
                )}
              </button>

              <button
                type="button"
                onClick={logoutAdmin}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-rose-500/18 px-3 text-xs font-bold text-rose-900 ring-1 ring-rose-500/35 transition hover:bg-rose-500/28 dark:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.adminPage.signOutBtn}</span>
              </button>
            </div>
          </div>

          {/* Admin Sub-Navigation Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 pt-3 dark:border-white/10">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  {
                    id: "overview" as const,
                    label: t.adminPage.tabs.overview,
                    icon: LayoutDashboard,
                    badge: pendingApplications.length,
                    visible: true,
                  },
                  {
                    id: "requests" as const,
                    label: "Student Requests",
                    icon: ClipboardList,
                    visible:
                      role !== "leader" ||
                      Boolean(adminSession?.permissions?.canReviewRequests),
                  },
                  {
                    id: "students" as const,
                    label: t.adminPage.tabs.students,
                    icon: Users,
                    visible:
                      role !== "leader" ||
                      Boolean(adminSession?.permissions?.canViewStudents),
                  },
                  {
                    id: "rooms" as const,
                    label: t.adminPage.tabs.rooms,
                    icon: Building2,
                    visible:
                      role !== "leader" ||
                      Boolean(adminSession?.permissions?.canViewStudents),
                  },
                  {
                    id: "leaders" as const,
                    label: "3 Leaders RBAC",
                    icon: Shield,
                    visible: role === "admin",
                  },
                  {
                    id: "notifications" as const,
                    label: "Web Push & Logs",
                    icon: BellRing,
                    visible:
                      role !== "leader" ||
                      Boolean(adminSession?.permissions?.canSendTargetedPush),
                  },
                  {
                    id: "system" as const,
                    label: t.adminPage.tabs.system,
                    icon: Database,
                    visible: role === "admin" || role === "staff",
                  },
                ]
              )
                .filter((tab) => tab.visible)
                .map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-amber-500 text-slate-950 shadow dark:bg-amber-400"
                        : "glass-surface text-slate-900 hover:bg-amber-500/15 dark:text-slate-100"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {"badge" in tab && tab.badge && tab.badge > 0 ? (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {permissions.canCreate ? (
              <button
                type="button"
                onClick={() => openAddModal()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.dashboard.addStudentBtn}</span>
              </button>
            ) : null}
          </div>
        </motion.header>

        {error ? (
          <div
            role="alert"
            className="glass-surface-strong flex items-center justify-between gap-3 rounded-2xl border-rose-500/45 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-950 dark:text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="cursor-pointer rounded-lg p-1 hover:bg-rose-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* KPI Cards */}
        <motion.div
          variants={cardGridVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.dashboard.stats.totalStudents}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display mt-2 text-3xl font-extrabold text-slate-950 dark:text-white">
              {stats.totalStudents}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {interpolate(t.dashboard.stats.bedsSummary, {
                occupied: stats.occupiedBedsCount,
                total: stats.totalResidentialBeds,
                pending: stats.pendingStudents,
              })}
            </div>
          </motion.div>

          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.dashboard.stats.stayingStudents}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                <UserCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display mt-2 text-3xl font-extrabold text-emerald-900 dark:text-emerald-300">
              {stats.stayingStudents}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {interpolate(t.dashboard.stats.pendingBadge, {
                count: stats.pendingStudents,
              })}
            </div>
          </motion.div>

          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.dashboard.stats.checkedOutStudents}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-500/20 text-slate-800 dark:text-slate-300">
                <UserMinus className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-200">
              {stats.checkedOutStudents}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {t.enums.status.checked_out}
            </div>
          </motion.div>

          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {t.dashboard.stats.availableRooms}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-800 dark:text-cyan-300">
                <DoorOpen className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display mt-2 text-3xl font-extrabold text-cyan-900 dark:text-cyan-300">
              {stats.availableRoomsCount}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {interpolate(t.dashboard.stats.roomsBreakdown, {
                empty: stats.fullyEmptyRoomsCount,
                partial: stats.partiallyOccupiedRoomsCount,
              })}
            </div>
          </motion.div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Tab 1: Overview & Pending Approvals Queue */}
          {activeTab === "overview" ? (
            <motion.div
              key="admin-tab-overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
              className="space-y-4"
            >
              <div className="glass-surface-strong rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 pb-3 dark:border-white/10">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-950 sm:text-base dark:text-white">
                    <BedDouble className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                    <span>{t.adminPage.pendingQueueTitle}</span>
                  </h2>
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 dark:text-amber-200">
                    {pendingApplications.length}
                  </span>
                </div>

                {pendingApplications.length === 0 ? (
                  <p className="py-6 text-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.adminPage.pendingQueueEmpty}
                  </p>
                ) : (
                  <motion.div
                    variants={cardGridVariants}
                    initial="hidden"
                    animate="visible"
                    className="mt-3 space-y-2.5"
                  >
                    {pendingApplications.map((app) => (
                      <motion.div
                        key={app.id}
                        variants={cardItemVariants}
                        className="glass-surface flex flex-col justify-between gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center"
                      >
                      <div className="flex items-center gap-3">
                        <StudentAvatar
                          src={app.profilePhoto}
                          name={app.fullName}
                          size="md"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-xs font-extrabold text-amber-800 dark:text-amber-300">
                              {app.studentId}
                            </span>
                            <span className="text-sm font-extrabold text-slate-950 dark:text-white">
                              {app.fullName}
                            </span>
                            {app.isDemoData ? (
                              <span className="rounded bg-slate-900/10 px-1.5 py-0.5 text-[9px] font-bold dark:bg-white/10">
                                {t.dashboard.demoDataBadge}
                              </span>
                            ) : null}
                          </div>
                          <div className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {app.faculty} • {app.major} • {t.table.floorLabel}{" "}
                            {app.floor} • {t.table.roomLabel} {app.roomNumber} •{" "}
                            {t.table.bedLabel} {app.bedNumber}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetailsModal(app.id)}
                          className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold text-cyan-900 hover:bg-cyan-500/15 dark:text-cyan-200"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{t.table.viewBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void approveApplication(app.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow transition hover:bg-emerald-500 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{t.adminPage.approveBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void rejectApplication(app.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-600/90 px-3 py-1.5 text-[11px] font-bold text-white shadow transition hover:bg-rose-500 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>{t.adminPage.rejectBtn}</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            <StudentTable
              language={language}
              permissions={permissions}
              maskPII={effectiveMaskPII}
              loading={loading}
              students={paginatedStudents}
              totalFilteredCount={filteredAndSortedStudents.length}
              filters={filters}
              sortField={sortField}
              sortDirection={sortDirection}
              page={safePage}
              pageSize={pageSize}
              totalPages={totalPages}
              onFilterChange={setFilters}
              onResetFilters={resetFilters}
              onSort={setSort}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              onViewStudent={(s) => openDetailsModal(s.id)}
              onEditStudent={(s) => openEditModal(s)}
              onTransferStudent={(s) => openTransferModal(s.id)}
              onDeleteStudent={(s) => openDeleteDialog(s.id)}
              onAddNew={() => openAddModal()}
            />
            </motion.div>
          ) : null}

          {/* Tab 2: Student Data Management */}
          {activeTab === "students" ? (
            <motion.div
              key="admin-tab-students"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
            >
              <StudentTable
                language={language}
            permissions={permissions}
            maskPII={effectiveMaskPII}
            loading={loading}
            students={paginatedStudents}
            totalFilteredCount={filteredAndSortedStudents.length}
            filters={filters}
            sortField={sortField}
            sortDirection={sortDirection}
            page={safePage}
            pageSize={pageSize}
            totalPages={totalPages}
            onFilterChange={setFilters}
            onResetFilters={resetFilters}
            onSort={setSort}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onViewStudent={(s) => openDetailsModal(s.id)}
            onEditStudent={(s) => openEditModal(s)}
            onTransferStudent={(s) => openTransferModal(s.id)}
            onDeleteStudent={(s) => openDeleteDialog(s.id)}
            onAddNew={() => openAddModal()}
              />
            </motion.div>
          ) : null}

          {/* Tab 3: Rooms & Beds Matrix (Floors 1-3) */}
          {activeTab === "rooms" ? (
            <motion.div
              key="admin-tab-rooms"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
              className="glass-surface-strong rounded-2xl p-5"
            >
            <div className="flex flex-col justify-between gap-3 border-b border-slate-900/10 pb-4 sm:flex-row sm:items-center dark:border-white/10">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-950 dark:text-white">
                  <Layers className="h-4 w-4 text-cyan-700 dark:text-cyan-300" />
                  <span>{t.adminPage.roomMatrixTitle}</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                  {t.adminPage.roomMatrixSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {([1, 2, 3] as FloorNumber[]).map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setSelectedFloorMatrix(fl)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      selectedFloorMatrix === fl
                        ? "bg-cyan-700 text-white shadow dark:bg-cyan-400 dark:text-slate-950"
                        : "glass-surface text-slate-900 dark:text-white"
                    }`}
                  >
                    {t.filters.floorPrefix} {fl} ({fl}01–{fl}20)
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              key={`matrix-${selectedFloorMatrix}`}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.035, delayChildren: 0.04 },
                },
              }}
              initial="hidden"
              animate="visible"
              className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5"
            >
              {floorMatrixRooms.map((room) => (
                <motion.button
                  key={room.code}
                  variants={cardItemVariants}
                  type="button"
                  onClick={() => openRoomInspectModal(room.code)}
                  className={`cursor-pointer rounded-2xl border p-3.5 text-left transition hover:scale-[1.01] ${
                    room.computedStatus === "common"
                      ? "border-amber-500/40 bg-amber-500/10"
                      : room.computedStatus === "occupied"
                        ? "border-rose-500/40 bg-rose-500/12"
                        : room.computedStatus === "partial"
                          ? "border-cyan-500/45 bg-cyan-500/12"
                          : "border-emerald-500/40 bg-emerald-500/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-extrabold text-slate-950 dark:text-white">
                      {t.table.roomLabel} {room.code}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-slate-700 dark:text-slate-200">
                      {room.isCommon
                        ? t.roomIntegration.roomStatusShared
                        : `${room.occupiedBeds}/${room.bedCapacity}`}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {room.positionLabel}
                  </div>
                  {!room.isCommon ? (
                    <div className="mt-2.5 flex gap-1">
                      {room.bedSlots.map((slot) => (
                        <span
                          key={slot.bedNumber}
                          className={`flex-1 rounded-md py-1 text-center text-[10px] font-bold ${
                            slot.occupied
                              ? "bg-rose-500/25 text-rose-950 dark:text-rose-200"
                              : "bg-emerald-500/25 text-emerald-950 dark:text-emerald-200"
                          }`}
                        >
                          B{slot.bedNumber}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-2.5 truncate text-[10px] font-semibold text-amber-900 dark:text-amber-200">
                      {room.name}
                    </div>
                  )}
                </motion.button>
              ))}
            </motion.div>
            </motion.div>
          ) : null}

          {/* Tab 4: System, Privacy & Export */}
          {activeTab === "system" ? (
            <motion.div
              key="admin-tab-system"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
              className="grid gap-4 md:grid-cols-2"
            >
            <div className="glass-surface-strong space-y-3 rounded-2xl p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-950 dark:text-white">
                <Download className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                <span>{t.adminPage.exportCsvBtn}</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {t.adminPage.exportCsvDesc}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t.adminPage.exportCsvBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleMaskPII}
                  className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {effectiveMaskPII ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {effectiveMaskPII
                      ? t.dashboard.privacyMaskOff
                      : t.dashboard.privacyMaskOn}
                  </span>
                </button>

                {permissions.canManageDemoData ? (
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-rose-800 dark:text-rose-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.dashboard.resetDemoBtn}</span>
                  </button>
                ) : null}
              </div>
            </div>

            <div className="glass-surface-strong space-y-2.5 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-950 dark:text-white">
                  <Database className="h-4 w-4 text-cyan-700 dark:text-cyan-300" />
                  <span>{t.adminPage.backendNoteTitle}</span>
                </h3>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    studentService.mode === "neon"
                      ? "bg-emerald-500/20 text-emerald-950 dark:text-emerald-200"
                      : "bg-amber-500/20 text-amber-950 dark:text-amber-200"
                  }`}
                >
                  {studentService.mode === "neon"
                    ? t.adminPage.backendModeNeon
                    : t.adminPage.backendModeLocal}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {studentService.mode === "neon"
                  ? t.adminPage.backendNoteBodyNeon
                  : t.adminPage.backendNoteBody}
              </p>
              {studentService.mode === "neon" && studentService.apiUrl ? (
                <p className="truncate font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  {studentService.apiUrl}
                </p>
              ) : null}
            </div>
            </motion.div>
          ) : null}

          {/* Tab 5: Student Requests Workflow */}
          {activeTab === "requests" && adminSession ? (
            <motion.div
              key="admin-tab-requests"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
            >
              <AdminRequestsWorkflowPanel session={adminSession} />
            </motion.div>
          ) : null}

          {/* Tab 6: 3 Configurable Student Leaders & RBAC (Admin Only) */}
          {activeTab === "leaders" && adminSession && role === "admin" ? (
            <motion.div
              key="admin-tab-leaders"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
            >
              <AdminLeadersConfigPanel session={adminSession} />
            </motion.div>
          ) : null}

          {/* Tab 7: Web Push Broadcasts & Delivery Logs */}
          {activeTab === "notifications" && adminSession ? (
            <motion.div
              key="admin-tab-notifications"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
            >
              <AdminPushBroadcastPanel session={adminSession} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {typeof document !== "undefined"
        ? createPortal(portalModals, document.body)
        : null}
    </div>
  );
}
