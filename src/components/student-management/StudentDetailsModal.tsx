import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { TRANSLATIONS } from "../../i18n/translations";
import type { CameraPresetId, FloorNumber } from "../../types/dormitory";
import type {
  LanguageCode,
  RolePermissions,
  StudentRecord,
} from "../../types/student";
import { MOTION_TIMING } from "../MotionPrimitives";
import StudentProfile from "./StudentProfile";

interface StudentDetailsModalProps {
  student: StudentRecord | null;
  language: LanguageCode;
  permissions: RolePermissions;
  maskPII: boolean;
  onClose: () => void;
  onEdit: (student: StudentRecord) => void;
  onTransfer: (student: StudentRecord) => void;
  onDelete: (student: StudentRecord) => void;
  onFocusRoomIn3D?: (floor: FloorNumber, preset: CameraPresetId) => void;
}

export default function StudentDetailsModal({
  student,
  language,
  permissions,
  maskPII,
  onClose,
  onEdit,
  onTransfer,
  onDelete,
  onFocusRoomIn3D,
}: StudentDetailsModalProps) {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [student, onClose]);

  return (
    <AnimatePresence>
      {student ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-details-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-xs"
          style={{ zIndex: 50 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal relative my-8 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-6"
          >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-900/10 pb-3 dark:border-white/10">
          <h2
            id="student-details-title"
            className="text-base font-extrabold text-slate-950 sm:text-lg dark:text-white"
          >
            {t.profile.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.profile.closeBtn}
            className="glass-surface cursor-pointer rounded-xl p-2 text-slate-900 transition hover:bg-rose-500/20 dark:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <StudentProfile
          student={student}
          language={language}
          permissions={permissions}
          maskPII={maskPII}
          onEdit={(s) => {
            onClose();
            onEdit(s);
          }}
          onTransfer={(s) => {
            onClose();
            onTransfer(s);
          }}
          onDelete={(s) => {
            onDelete(s);
          }}
          onFocusRoomIn3D={
            onFocusRoomIn3D
              ? (floor, preset) => {
                  onClose();
                  onFocusRoomIn3D(floor, preset);
                }
              : undefined
          }
        />

        <div className="mt-4 flex justify-end border-t border-slate-900/10 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-slate-900/10 dark:text-white dark:hover:bg-white/10"
          >
            {t.profile.closeBtn}
          </button>
        </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
