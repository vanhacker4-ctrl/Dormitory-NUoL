import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  BedDouble,
  Building2,
  Eye,
  Plus,
  UserCheck,
  X,
} from "lucide-react";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import type { FloorNumber } from "../../types/dormitory";
import type {
  LanguageCode,
  RolePermissions,
  RoomOccupancySummary,
  StudentRecord,
} from "../../types/student";
import { MOTION_TIMING } from "../MotionPrimitives";
import StudentAvatar from "./StudentAvatar";

interface RoomOccupancyModalProps {
  room: RoomOccupancySummary | null;
  language: LanguageCode;
  permissions: RolePermissions;
  onClose: () => void;
  onAssignToBed: (
    floor: FloorNumber,
    roomNumber: string,
    bedNumber: 1 | 2 | 3
  ) => void;
  onViewStudent: (student: StudentRecord) => void;
  onTransferStudent: (student: StudentRecord) => void;
}

export default function RoomOccupancyModal({
  room,
  language,
  permissions,
  onClose,
  onAssignToBed,
  onViewStudent,
  onTransferStudent,
}: RoomOccupancyModalProps) {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!room) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [room, onClose]);

  return (
    <AnimatePresence>
      {room ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-occupancy-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          style={{ zIndex: 45 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-xl rounded-3xl p-5 sm:p-6"
          >
        <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 pb-3 dark:border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-900 dark:text-cyan-200">
              <Building2 className="h-3 w-3" />
              <span>{room.positionLabel}</span>
            </span>
            <h3
              id="room-occupancy-title"
              className="mt-1.5 text-base font-extrabold text-slate-950 sm:text-lg dark:text-white"
            >
              {interpolate(t.roomIntegration.roomModalTitle, {
                room: room.code,
                floor: room.floor,
              })}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              {room.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-surface cursor-pointer rounded-xl p-1.5 text-slate-900 hover:bg-rose-500/20 dark:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {room.isCommon ? (
          <div className="glass-surface mt-4 rounded-2xl p-4 text-xs font-semibold text-amber-900 dark:text-amber-200">
            <p>{t.roomIntegration.commonRoomNotice}</p>
            <p className="mt-1 text-slate-700 dark:text-slate-300">
              {room.baseDescription}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {t.roomIntegration.occupiedBy}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-950 dark:text-emerald-200">
                {interpolate(t.roomIntegration.freeBedsLabel, {
                  free: room.freeBeds,
                  capacity: room.bedCapacity,
                })}
              </span>
            </div>

            <div className="space-y-2.5">
              {room.bedSlots.map((slot) => (
                <div
                  key={slot.bedNumber}
                  className={`rounded-2xl border p-3 ${
                    slot.occupied
                      ? "border-rose-500/30 bg-rose-500/10 dark:bg-rose-500/15"
                      : "border-emerald-500/35 bg-emerald-500/10 dark:bg-emerald-500/15"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950 dark:text-white">
                      <BedDouble className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                      <span>
                        {interpolate(t.roomIntegration.bedSlotLabel, {
                          bed: slot.bedNumber,
                        })}
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        slot.occupied
                          ? "bg-rose-500/20 text-rose-950 dark:text-rose-200"
                          : "bg-emerald-500/20 text-emerald-950 dark:text-emerald-200"
                      }`}
                    >
                      {slot.occupied
                        ? t.form.bedOccupiedTag
                        : t.form.bedFreeTag}
                    </span>
                  </div>

                  {slot.occupant ? (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar
                          src={slot.occupant.profilePhoto}
                          name={slot.occupant.fullName}
                          size="sm"
                        />
                        <div>
                          <div className="text-xs font-extrabold text-slate-950 dark:text-white">
                            {slot.occupant.fullName}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {slot.occupant.studentId} • {slot.occupant.major}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onViewStudent(slot.occupant!);
                          }}
                          className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold text-cyan-900 hover:bg-cyan-500/20 dark:text-cyan-200"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{t.roomIntegration.viewStudentBtn}</span>
                        </button>
                        {permissions.canTransfer ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onTransferStudent(slot.occupant!);
                            }}
                            className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-500/20 dark:text-amber-200"
                          >
                            <ArrowLeftRight className="h-3 w-3" />
                            <span>{t.roomIntegration.transferOccupantBtn}</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-950 dark:text-emerald-200">
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>{t.roomIntegration.emptyBedSlot}</span>
                      </span>
                      {permissions.canCreate ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onAssignToBed(
                              room.floor,
                              room.code,
                              slot.bedNumber
                            );
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 shadow transition hover:brightness-105"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{t.roomIntegration.assignHereBtn}</span>
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
