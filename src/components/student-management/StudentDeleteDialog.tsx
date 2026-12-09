import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import type { LanguageCode, StudentRecord } from "../../types/student";
import { MOTION_TIMING } from "../MotionPrimitives";
import StudentAvatar from "./StudentAvatar";

interface StudentDeleteDialogProps {
  student: StudentRecord | null;
  language: LanguageCode;
  deleting: boolean;
  onConfirmDelete: (student: StudentRecord) => Promise<void> | void;
  onCancel: () => void;
}

export default function StudentDeleteDialog({
  student,
  language,
  deleting,
  onConfirmDelete,
  onCancel,
}: StudentDeleteDialogProps) {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [student, deleting, onCancel]);

  return (
    <AnimatePresence>
      {student ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="student-delete-title"
          onClick={() => {
            if (!deleting) onCancel();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          style={{ zIndex: 55 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.26, ease: MOTION_TIMING.ease }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-md rounded-3xl p-5 sm:p-6"
          >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-700 ring-1 ring-rose-500/40 dark:text-rose-300">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h3
              id="student-delete-title"
              className="text-base font-extrabold text-slate-950 dark:text-white"
            >
              {t.deleteDialog.title}
            </h3>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label={t.deleteDialog.cancelBtn}
            className="glass-surface cursor-pointer rounded-xl p-1.5 text-slate-800 hover:bg-slate-900/10 dark:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {t.deleteDialog.warning}
        </p>

        {/* Clearly identify student being deleted */}
        <div className="glass-surface mt-3 rounded-2xl p-3.5">
          <div className="mb-2 text-[10px] font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
            {t.deleteDialog.studentSummaryLabel}
          </div>
          <div className="flex items-center gap-3">
            <StudentAvatar
              src={student.profilePhoto}
              name={student.fullName}
              size="md"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold text-slate-950 dark:text-white">
                {student.fullName}
              </div>
              <div className="font-display text-xs font-bold text-amber-800 dark:text-amber-300">
                {student.studentId}
              </div>
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {t.table.floorLabel} {student.floor} • {t.table.roomLabel}{" "}
                {student.roomNumber} • {t.table.bedLabel} {student.bedNumber}
              </div>
            </div>
          </div>
        </div>

        {student.accommodationStatus !== "checked_out" ? (
          <p className="mt-3 rounded-xl bg-emerald-500/15 px-3 py-2 text-[11px] font-semibold text-emerald-950 dark:text-emerald-200">
            {interpolate(t.deleteDialog.roomReleaseNote, {
              room: student.roomNumber,
              bed: student.bedNumber,
            })}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-slate-900/10 dark:text-white"
          >
            {t.deleteDialog.cancelBtn}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirmDelete(student)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>
              {deleting
                ? t.deleteDialog.deletingBtn
                : t.deleteDialog.confirmBtn}
            </span>
          </button>
        </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
