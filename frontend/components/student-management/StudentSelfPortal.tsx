import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BedDouble,
  BellRing,
  CheckCircle2,
  ClipboardList,
  DoorOpen,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import {
  computeRoomOccupancies,
  computeStudentStats,
} from "../../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import { useStudentStore } from "../../store/useStudentStore";
import type { FloorNumber } from "../../types/dormitory";
import {
  MOTION_TIMING,
  VIEWPORT_CONFIG,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "../MotionPrimitives";
import NuolLogo from "../NuolLogo";
import StudentForm from "./StudentForm";

const PushNotificationsPanel = lazy(() => import("./PushNotificationsPanel"));
const StudentRequestsPanel = lazy(() => import("./StudentRequestsPanel"));

export default function StudentSelfPortal() {
  const [portalTab, setPortalTab] = useState<"register" | "requests" | "push">(
    "register"
  );
  const {
    students,
    submitting,
    error,
    hasLoaded,
    language,
    selfRegPrefillTarget,
    lastSelfSubmissionReceipt,
    notifications,
    loadStudents,
    submitSelfRegistration,
    setPortalView,
    clearSelfSubmissionReceipt,
    dismissNotification,
    clearError,
  } = useStudentStore();

  useEffect(() => {
    if (!hasLoaded) {
      void loadStudents();
    }
  }, [hasLoaded, loadStudents]);

  const t = TRANSLATIONS[language];
  const stats = useMemo(() => computeStudentStats(students), [students]);
  const roomOccupancies = useMemo(
    () => computeRoomOccupancies(students),
    [students]
  );

  const floorBreakdown = useMemo(
    () =>
      ([1, 2, 3] as FloorNumber[]).map((fl) => {
        const floorRooms = roomOccupancies.filter(
          (r) => !r.isCommon && r.floor === fl
        );
        const freeRooms = floorRooms.filter((r) => r.freeBeds > 0).length;
        const freeBeds = floorRooms.reduce((sum, r) => sum + r.freeBeds, 0);
        const totalBeds = floorRooms.reduce((sum, r) => sum + r.bedCapacity, 0);
        return { floor: fl, freeRooms, freeBeds, totalBeds };
      }),
    [roomOccupancies]
  );

  const toastPortal = (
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
  );

  return (
    <section
      id="student-management"
      className="relative z-10 min-h-screen bg-transparent px-4 py-16 sm:px-8"
      style={{ zIndex: 10 }}
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-4">
        {/* Top Portal Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_CONFIG}
          transition={{
            duration: MOTION_TIMING.sectionDuration,
            ease: MOTION_TIMING.ease,
          }}
          className="glass-surface-strong relative z-20 rounded-2xl p-5"
          style={{ zIndex: 20 }}
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <NuolLogo size="md" className="mt-0.5 hidden sm:inline-flex" />
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-950 ring-1 ring-amber-500/35 dark:text-amber-200 dark:ring-amber-400/40">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{t.studentPortal.badge}</span>
                </span>
                <WordRevealText
                  as="h2"
                  mode="inView"
                  delay={0.08}
                  text={t.studentPortal.title}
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
                  className="max-w-3xl text-xs leading-relaxed text-slate-800 dark:text-slate-200"
                >
                  {t.studentPortal.subtitle}
                </motion.p>
              </div>
            </div>

            {/* Separate Admin Portal Entry */}
            <div className="glass-surface flex shrink-0 flex-col items-start gap-2 rounded-2xl p-3.5 lg:items-end">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                <span>{t.studentPortal.adminShortcutLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setPortalView("admin")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-amber-300 ring-1 ring-amber-400/40 transition hover:bg-slate-900 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{t.studentPortal.openAdminPageBtn} →</span>
              </button>
            </div>
          </div>

          {/* Privacy Separation Notice */}
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2.5 text-xs font-medium text-cyan-950 dark:text-cyan-200">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.studentPortal.privacyBanner}</span>
          </div>
        </motion.div>

        {/* Public Live Room & Bed Availability Cards (Zero PII exposed) */}
        <motion.div
          variants={cardGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="relative z-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
          style={{ zIndex: 20 }}
        >
          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span>{t.studentPortal.freeRoomsMetric}</span>
              <DoorOpen className="h-4 w-4 text-cyan-700 dark:text-cyan-300" />
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-cyan-900 dark:text-cyan-300">
              {stats.availableRoomsCount}
            </div>
          </motion.div>

          <motion.div
            variants={cardItemVariants}
            className="glass-surface-strong rounded-2xl p-4"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
              <span>{t.studentPortal.freeBedsMetric}</span>
              <BedDouble className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-emerald-900 dark:text-emerald-300">
              {stats.freeBedsCount} / {stats.totalResidentialBeds}
            </div>
          </motion.div>

          {floorBreakdown.map((item) => (
            <motion.div
              variants={cardItemVariants}
              key={item.floor}
              className="glass-surface rounded-2xl p-4"
            >
              <div className="text-xs font-extrabold text-slate-900 dark:text-amber-200">
                {t.filters.floorPrefix} {item.floor} ({item.floor}01–
                {item.floor}20)
              </div>
              <div className="mt-1.5 text-sm font-extrabold text-slate-950 dark:text-white">
                {interpolate(t.studentPortal.bedsFreeCount, {
                  count: item.freeBeds,
                })}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {interpolate(t.studentPortal.roomsFreeCount, {
                  count: item.freeRooms,
                })}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Self-Registration, Student Requests, & Push Notifications */}
        <div
          className="glass-surface-strong relative z-20 rounded-3xl p-5 sm:p-6"
          style={{ zIndex: 20 }}
        >
          <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-900/10 pb-4 dark:border-white/10">
            <button
              type="button"
              onClick={() => setPortalTab("register")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                portalTab === "register"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "glass-surface text-slate-800 hover:bg-amber-500/15 dark:text-slate-200"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{t.studentPortal.tabRegister}</span>
            </button>
            <button
              type="button"
              onClick={() => setPortalTab("requests")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                portalTab === "requests"
                  ? "bg-cyan-500 text-slate-950 shadow-sm"
                  : "glass-surface text-slate-800 hover:bg-cyan-500/15 dark:text-slate-200"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>{t.studentPortal.tabRequests}</span>
            </button>
            <button
              type="button"
              onClick={() => setPortalTab("push")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                portalTab === "push"
                  ? "bg-emerald-500 text-slate-950 shadow-sm"
                  : "glass-surface text-slate-800 hover:bg-emerald-500/15 dark:text-slate-200"
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>{t.studentPortal.tabPush}</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {portalTab === "requests" ? (
              <motion.div
                key="portal-requests"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: MOTION_TIMING.ease }}
              >
                <Suspense fallback={<div className="py-12 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">Loading Student Requests...</div>}>
                  <StudentRequestsPanel />
                </Suspense>
              </motion.div>
            ) : portalTab === "push" ? (
              <motion.div
                key="portal-push"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: MOTION_TIMING.ease }}
              >
                <Suspense fallback={<div className="py-12 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">Loading Push Notifications...</div>}>
                  <PushNotificationsPanel />
                </Suspense>
              </motion.div>
            ) : lastSelfSubmissionReceipt ? (
              <motion.div
                key="receipt"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: MOTION_TIMING.ease }}
                className="mx-auto max-w-2xl space-y-4 py-4 text-center"
              >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-950 dark:text-white">
                {t.studentPortal.receiptTitle}
              </h3>
              <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {t.studentPortal.receiptSubtitle}
              </p>

              <div className="glass-surface rounded-2xl p-4 text-left text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {t.form.studentId}
                    </div>
                    <div className="font-display text-sm font-extrabold text-amber-800 dark:text-amber-300">
                      {lastSelfSubmissionReceipt.studentId}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {t.form.fullName}
                    </div>
                    <div className="font-bold text-slate-950 dark:text-white">
                      {lastSelfSubmissionReceipt.fullName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {t.table.dormAssignment}
                    </div>
                    <div className="font-bold text-cyan-900 dark:text-cyan-300">
                      {t.table.floorLabel} {lastSelfSubmissionReceipt.floor} •{" "}
                      {t.table.roomLabel}{" "}
                      {lastSelfSubmissionReceipt.roomNumber} •{" "}
                      {t.table.bedLabel} {lastSelfSubmissionReceipt.bedNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {t.form.accommodationStatus}
                    </div>
                    <span className="mt-0.5 inline-block rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 dark:text-amber-200">
                      {t.studentPortal.pendingApprovalTag}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    clearSelfSubmissionReceipt();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.studentPortal.registerAnotherBtn}</span>
                </button>
              </div>
            </motion.div>
            ) : (
              <motion.div
                key="self-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: MOTION_TIMING.ease }}
              >
                <StudentForm
                  language={language}
                  mode="self_register"
                  existingStudents={students}
                  prefillRoom={selfRegPrefillTarget}
                  submitting={submitting}
                  serverError={error}
                  onSubmit={async (values) => {
                    await submitSelfRegistration(values);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {typeof document !== "undefined"
        ? createPortal(toastPortal, document.body)
        : null}
    </section>
  );
}
