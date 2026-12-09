import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  Database,
  DoorOpen,
  Eye,
  EyeOff,
  Globe,
  Info,
  Plus,
  RotateCcw,
  ShieldCheck,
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
import { useStudentStore } from "../../store/useStudentStore";
import type { CameraPresetId, FloorNumber } from "../../types/dormitory";
import type {
  LanguageCode,
  UserRole,
} from "../../types/student";
import { getRolePermissions } from "../../utils/security";
import {
  MOTION_TIMING,
  VIEWPORT_CONFIG,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "../MotionPrimitives";
import RoomOccupancyModal from "./RoomOccupancyModal";
import RoomTransferModal from "./RoomTransferModal";
import StudentDeleteDialog from "./StudentDeleteDialog";
import StudentDetailsModal from "./StudentDetailsModal";
import StudentForm from "./StudentForm";
import StudentTable from "./StudentTable";

interface StudentManagementDashboardProps {
  onFocusRoomIn3D: (floor: FloorNumber, preset: CameraPresetId) => void;
}

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: "km", label: "ខ្មែរ" },
  { code: "en", label: "EN" },
  { code: "lo", label: "ລາວ" },
];

export default function StudentManagementDashboard({
  onFocusRoomIn3D,
}: StudentManagementDashboardProps) {
  const {
    students,
    loading,
    submitting,
    error,
    hasLoaded,
    language,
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
    resetDemoData,
    setLanguage,
    setRole,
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

  // Filter & Sort students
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

    const sorted = [...filtered].sort((a, b) => {
      const valA = String(a[sortField]).toLowerCase();
      const valB = String(b[sortField]).toLowerCase();
      const cmp = valA.localeCompare(valB, undefined, { numeric: true });
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return sorted;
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

  const handleFormSubmit = async (
    values: Parameters<typeof createStudent>[0]
  ) => {
    if (editingStudent) {
      await updateStudent(editingStudent.id, values);
    } else {
      await createStudent(values);
    }
  };

  const portalContent = (
    <>
      {/* Add / Edit Student Modal */}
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
                existingStudents={students}
                editingStudent={editingStudent}
                prefillRoom={prefillRoomTarget}
                submitting={submitting}
                serverError={error}
                onSubmit={handleFormSubmit}
                onCancel={closeFormModal}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Student Full Details Modal */}
      <StudentDetailsModal
        student={viewingStudent}
        language={language}
        permissions={permissions}
        maskPII={effectiveMaskPII}
        onClose={() => openDetailsModal(null)}
        onEdit={(s) => openEditModal(s)}
        onTransfer={(s) => openTransferModal(s.id)}
        onDelete={(s) => openDeleteDialog(s.id)}
        onFocusRoomIn3D={onFocusRoomIn3D}
      />

      {/* Delete Confirmation Dialog */}
      <StudentDeleteDialog
        student={deletingStudent}
        language={language}
        deleting={submitting}
        onConfirmDelete={async (s) => {
          await deleteStudent(s.id);
        }}
        onCancel={() => openDeleteDialog(null)}
      />

      {/* Room Transfer Modal */}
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

      {/* 3D Building Room Occupancy Modal */}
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

      {/* Reset Demo Data Confirmation Dialog */}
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

      {/* Floating Notifications Stack */}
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
    <section
      id="student-management"
      className="relative z-10 min-h-screen bg-transparent px-4 py-16 sm:px-8"
      style={{ zIndex: 10 }}
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-4">
        {/* Top Dashboard Header & Security / Language Bar */}
        <div
          className="glass-surface-strong relative z-20 rounded-2xl p-4 sm:p-5"
          style={{ zIndex: 20 }}
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-950 ring-1 ring-amber-500/35 dark:text-amber-200 dark:ring-amber-400/40">
                  <Users className="h-3 w-3" />
                  <span>{t.dashboard.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-900 dark:text-cyan-200">
                  <Database className="h-3 w-3" />
                  <span>{t.dashboard.apiStatusLocal}</span>
                </span>
              </div>

              <WordRevealText
                as="h2"
                mode="inView"
                delay={0.08}
                text={t.dashboard.title}
                className="text-xl font-extrabold text-slate-950 sm:text-2xl dark:text-white"
              />
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{
                  delay: 0.24,
                  duration: MOTION_TIMING.paragraphDuration,
                  ease: MOTION_TIMING.ease,
                }}
                className="max-w-2xl text-xs leading-relaxed text-slate-800 dark:text-slate-200"
              >
                {t.dashboard.subtitle}
              </motion.p>
            </div>

            {/* Action Buttons + Language + RBAC */}
            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <div className="flex flex-wrap items-center gap-2">
                {/* Language Switcher */}
                <div
                  role="group"
                  aria-label="Language selector"
                  className="glass-surface inline-flex items-center gap-1 rounded-xl p-1"
                >
                  <Globe className="ml-1.5 h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                  {LANGUAGES.map((langItem) => {
                    const active = language === langItem.code;
                    return (
                      <button
                        key={langItem.code}
                        type="button"
                        onClick={() => setLanguage(langItem.code)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          active
                            ? "bg-amber-500 text-slate-950 shadow dark:bg-amber-400"
                            : "text-slate-800 hover:bg-slate-900/10 dark:text-slate-200 dark:hover:bg-white/10"
                        }`}
                      >
                        {langItem.label}
                      </button>
                    );
                  })}
                </div>

                {/* PII Privacy Toggle */}
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={toggleMaskPII}
                  title={
                    effectiveMaskPII
                      ? t.dashboard.privacyMaskOff
                      : t.dashboard.privacyMaskOn
                  }
                  className={`glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition disabled:cursor-not-allowed ${
                    effectiveMaskPII
                      ? "bg-amber-500/20 text-amber-950 ring-1 ring-amber-500/40 dark:text-amber-200"
                      : "text-slate-900 hover:bg-slate-900/10 dark:text-slate-100"
                  }`}
                >
                  {effectiveMaskPII ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {effectiveMaskPII
                      ? t.dashboard.privacyMaskOff
                      : t.dashboard.privacyMaskOn}
                  </span>
                </button>

                {/* Reset Demo Data (Admin only) */}
                {permissions.canManageDemoData ? (
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold text-slate-900 transition hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                    <span>{t.dashboard.resetDemoBtn}</span>
                  </button>
                ) : null}

                {/* Primary Add Student CTA */}
                <button
                  type="button"
                  disabled={!permissions.canCreate}
                  onClick={() => openAddModal()}
                  title={
                    permissions.canCreate
                      ? t.dashboard.addStudentBtn
                      : t.dashboard.adminOnlyHint
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-md transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 dark:from-amber-400 dark:to-amber-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.dashboard.addStudentBtn}</span>
                </button>
              </div>

              {/* RBAC Role Switcher */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                  <span>{t.dashboard.roleLabel}:</span>
                </span>
                <select
                  aria-label={t.dashboard.roleLabel}
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="glass-surface rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-950 focus:outline-none dark:bg-slate-900/80 dark:text-amber-200"
                >
                  {(["admin", "staff", "viewer"] as UserRole[]).map((r) => (
                    <option key={r} value={r}>
                      {t.dashboard.roles[r].label}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] font-medium text-slate-700 dark:text-slate-300">
                  {t.dashboard.roles[role].desc}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Banner */}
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

        {/* 4 KPI Statistics Cards */}
        <motion.div
          variants={cardGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="relative z-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          style={{ zIndex: 20 }}
        >
          {/* Total Students */}
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4 transition hover:ring-1 hover:ring-amber-400/50"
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

          {/* Currently Staying */}
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4 transition hover:ring-1 hover:ring-emerald-400/50"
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
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
                <span>
                  {interpolate(t.dashboard.stats.pendingBadge, {
                    count: stats.pendingStudents,
                  })}
                </span>
              </span>
            </div>
          </motion.div>

          {/* Checked-out Students */}
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4 transition hover:ring-1 hover:ring-slate-400/50"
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

          {/* Available Rooms */}
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4 transition hover:ring-1 hover:ring-cyan-400/50"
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

        {/* Main Student Data Table */}
        <div className="relative z-20" style={{ zIndex: 20 }}>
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
        </div>
      </div>

      {typeof document !== "undefined"
        ? createPortal(portalContent, document.body)
        : null}
    </section>
  );
}
