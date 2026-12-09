import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, BedDouble, Loader2, X } from "lucide-react";
import { BUILDINGS, computeRoomOccupancies } from "../../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import type { TransferRoomRequest } from "../../types/api";
import type { FloorNumber } from "../../types/dormitory";
import type { LanguageCode, StudentRecord } from "../../types/student";
import { MOTION_TIMING } from "../MotionPrimitives";

interface RoomTransferModalProps {
  student: StudentRecord | null;
  allStudents: StudentRecord[];
  language: LanguageCode;
  submitting: boolean;
  onConfirmTransfer: (request: TransferRoomRequest) => Promise<void> | void;
  onClose: () => void;
}

export default function RoomTransferModal({
  student,
  allStudents,
  language,
  submitting,
  onConfirmTransfer,
  onClose,
}: RoomTransferModalProps) {
  const t = TRANSLATIONS[language];

  const [building, setBuilding] = useState<string>(BUILDINGS[0]);
  const [floor, setFloor] = useState<FloorNumber>(2);
  const [roomNumber, setRoomNumber] = useState<string>("205");
  const [bedNumber, setBedNumber] = useState<1 | 2 | 3>(1);
  const [reason, setReason] = useState<string>("");

  const occupanciesExcludingSelf = useMemo(
    () =>
      computeRoomOccupancies(
        allStudents.filter((s) => s.id !== student?.id)
      ),
    [allStudents, student?.id]
  );

  useEffect(() => {
    if (!student) return;
    setBuilding(student.building);
    setFloor(student.floor);
    setRoomNumber(student.roomNumber);
    setBedNumber(student.bedNumber);
    setReason("");
  }, [student]);

  const floorRooms = useMemo(
    () =>
      occupanciesExcludingSelf.filter(
        (r) => !r.isCommon && r.floor === floor
      ),
    [occupanciesExcludingSelf, floor]
  );

  const selectedRoom = useMemo(
    () =>
      occupanciesExcludingSelf.find((r) => r.code === roomNumber) ??
      floorRooms[0],
    [occupanciesExcludingSelf, roomNumber, floorRooms]
  );

  const handleFloorChange = (nextFloor: FloorNumber) => {
    setFloor(nextFloor);
    const roomsOnFloor = occupanciesExcludingSelf.filter(
      (r) => !r.isCommon && r.floor === nextFloor
    );
    const firstFree = roomsOnFloor.find((r) => r.freeBeds > 0) ?? roomsOnFloor[0];
    if (firstFree) {
      setRoomNumber(firstFree.code);
      const freeSlot = firstFree.bedSlots.find((b) => !b.occupied);
      setBedNumber(freeSlot?.bedNumber ?? 1);
    }
  };

  const handleRoomChange = (nextCode: string) => {
    setRoomNumber(nextCode);
    const summary = occupanciesExcludingSelf.find((r) => r.code === nextCode);
    if (summary) {
      const freeSlot = summary.bedSlots.find((b) => !b.occupied);
      setBedNumber(freeSlot?.bedNumber ?? 1);
    }
  };

  const selectedSlot = selectedRoom?.bedSlots.find(
    (b) => b.bedNumber === bedNumber
  );
  const canTransferHere =
    Boolean(selectedRoom) &&
    selectedRoom!.freeBeds > 0 &&
    selectedSlot !== undefined &&
    !selectedSlot.occupied;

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
          aria-labelledby="transfer-modal-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          style={{ zIndex: 52 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-lg rounded-3xl p-5 sm:p-6"
          >
        <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 pb-3 dark:border-white/10">
          <div>
            <h3
              id="transfer-modal-title"
              className="flex items-center gap-2 text-base font-extrabold text-slate-950 dark:text-white"
            >
              <ArrowLeftRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              <span>{t.transferModal.title}</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
              {t.transferModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-surface cursor-pointer rounded-xl p-1.5 text-slate-800 hover:bg-rose-500/20 dark:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Current Assignment */}
        <div className="glass-surface mt-4 rounded-2xl p-3.5 text-xs">
          <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
            {t.transferModal.currentAssignment}
          </div>
          <div className="mt-1 font-extrabold text-slate-950 dark:text-white">
            {student.fullName} ({student.studentId})
          </div>
          <div className="mt-0.5 font-semibold text-cyan-800 dark:text-cyan-300">
            {student.building} • {t.table.floorLabel} {student.floor} •{" "}
            {t.table.roomLabel} {student.roomNumber} • {t.table.bedLabel}{" "}
            {student.bedNumber}
          </div>
        </div>

        {/* Target Assignment */}
        <div className="mt-4 space-y-3">
          <div className="text-xs font-extrabold text-slate-900 dark:text-amber-200">
            {t.transferModal.targetAssignment}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {t.form.building}
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:outline-none dark:bg-slate-900/75 dark:text-white"
              >
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {t.form.floor}
              </label>
              <select
                value={floor}
                onChange={(e) =>
                  handleFloorChange(Number(e.target.value) as FloorNumber)
                }
                className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:outline-none dark:bg-slate-900/75 dark:text-white"
              >
                {([1, 2, 3] as FloorNumber[]).map((fl) => (
                  <option key={fl} value={fl}>
                    {t.filters.floorPrefix} {fl} ({fl}01–{fl}20)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              {t.form.roomNumber}
            </label>
            <select
              value={roomNumber}
              onChange={(e) => handleRoomChange(e.target.value)}
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            >
              {floorRooms.map((r) => (
                <option key={r.code} value={r.code} disabled={r.freeBeds === 0}>
                  {r.code} ({r.occupiedBeds}/{r.bedCapacity}) —{" "}
                  {r.freeBeds > 0
                    ? interpolate(t.roomIntegration.freeBedsLabel, {
                        free: r.freeBeds,
                        capacity: r.bedCapacity,
                      })
                    : t.roomIntegration.roomStatusFull}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 text-[11px] font-bold text-slate-800 dark:text-slate-200">
              {t.form.bedNumber}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {(selectedRoom?.bedSlots ?? []).map((slot) => {
                const isSelected = bedNumber === slot.bedNumber;
                return (
                  <button
                    key={slot.bedNumber}
                    type="button"
                    disabled={slot.occupied}
                    onClick={() => setBedNumber(slot.bedNumber)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      slot.occupied
                        ? "cursor-not-allowed border-rose-500/30 bg-rose-500/10 text-rose-800 opacity-70 dark:text-rose-200"
                        : isSelected
                          ? "border-amber-500 bg-amber-500/20 text-slate-950 ring-2 ring-amber-500/50 dark:text-white"
                          : "glass-surface border-emerald-500/30 text-slate-900 hover:bg-emerald-500/10 dark:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5" />
                      <span>
                        {t.table.bedLabel} {slot.bedNumber}
                      </span>
                    </span>
                    <span className="text-[10px]">
                      {slot.occupied
                        ? t.form.bedOccupiedTag
                        : t.form.bedFreeTag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              {t.transferModal.reasonLabel}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.transferModal.reasonPlaceholder}
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 placeholder:text-slate-500 focus:outline-none dark:text-white"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-900/10 pt-3.5 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-slate-900 dark:text-white"
          >
            {t.transferModal.cancel}
          </button>
          <button
            type="button"
            disabled={!canTransferHere || submitting}
            onClick={() =>
              onConfirmTransfer({
                studentId: student.id,
                targetBuilding: building,
                targetFloor: floor,
                targetRoomNumber: roomNumber,
                targetBedNumber: bedNumber,
                reason: reason.trim() || undefined,
              })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ArrowLeftRight className="h-3.5 w-3.5" />
            )}
            <span>
              {submitting
                ? t.transferModal.transferring
                : t.transferModal.confirmTransfer}
            </span>
          </button>
        </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
