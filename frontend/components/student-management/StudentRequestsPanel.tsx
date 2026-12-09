import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  Search,
  Send,
} from "lucide-react";
import { ROOM_CATALOG } from "../../data/roomInventory";
import { dormitoryFeatureService } from "../../services/dormitoryFeatureService";
import { StudentServiceError } from "../../services/studentService";
import type { FloorNumber } from "../../types/dormitory";
import type {
  StudentRequestCategory,
  StudentRequestPriority,
  StudentRequestRecord,
  StudentRequestStatus,
} from "../../types/student";
import { MOTION_TIMING } from "../MotionPrimitives";

const STATUS_BADGE_MAP: Record<StudentRequestStatus, string> = {
  submitted:
    "bg-sky-500/20 text-sky-900 ring-1 ring-sky-500/40 dark:text-sky-200",
  in_review:
    "bg-amber-500/20 text-amber-950 ring-1 ring-amber-500/40 dark:text-amber-200",
  approved:
    "bg-emerald-500/20 text-emerald-950 ring-1 ring-emerald-500/40 dark:text-emerald-200",
  in_progress:
    "bg-indigo-500/20 text-indigo-950 ring-1 ring-indigo-500/40 dark:text-indigo-200",
  resolved:
    "bg-teal-500/20 text-teal-950 ring-1 ring-teal-500/40 dark:text-teal-200",
  rejected:
    "bg-rose-500/20 text-rose-950 ring-1 ring-rose-500/40 dark:text-rose-200",
};

const CATEGORY_OPTIONS: Array<{ value: StudentRequestCategory; label: string }> = [
  { value: "maintenance", label: "Maintenance / Repair" },
  { value: "room_transfer", label: "Room Transfer" },
  { value: "facility", label: "Facility / Equipment" },
  { value: "complaint", label: "Dormitory Complaint" },
  { value: "leave", label: "Leave / Absence Notice" },
  { value: "other", label: "Other Request" },
];

const PRIORITY_OPTIONS: Array<{ value: StudentRequestPriority; label: string }> = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export default function StudentRequestsPanel() {
  const [studentId, setStudentId] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [floor, setFloor] = useState<FloorNumber>(1);
  const [roomNumber, setRoomNumber] = useState("102");
  const [category, setCategory] = useState<StudentRequestCategory>("maintenance");
  const [priority, setPriority] = useState<StudentRequestPriority>("normal");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<StudentRequestRecord | null>(null);

  // Tracker state
  const [trackCode, setTrackCode] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedRequest, setTrackedRequest] =
    useState<StudentRequestRecord | null>(null);

  const floorRooms = useMemo(
    () =>
      ROOM_CATALOG.filter(
        (r) => r.floor === floor && !r.isCommon
      ),
    [floor]
  );

  const handleFloorChange = (nextFloor: FloorNumber) => {
    setFloor(nextFloor);
    const firstRoom = ROOM_CATALOG.find(
      (r) => r.floor === nextFloor && !r.isCommon
    );
    if (firstRoom) setRoomNumber(firstRoom.code);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await dormitoryFeatureService.submitRequest({
        studentId,
        requesterName,
        requesterEmail,
        requesterPhone,
        floor,
        roomNumber,
        category,
        priority,
        title,
        description,
      });
      setSubmittedRequest(created);
      setTrackedRequest(created);
      setTrackCode(created.requestCode);
      setTrackEmail(created.requesterEmail);
      setTitle("");
      setDescription("");
    } catch (err) {
      setSubmitError(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to submit student request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTracking(true);
    setTrackError(null);
    try {
      const found = await dormitoryFeatureService.trackRequest(
        trackCode,
        trackEmail
      );
      setTrackedRequest(found);
    } catch (err) {
      setTrackedRequest(null);
      setTrackError(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Request not found."
      );
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Submit Request Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 lg:col-span-7"
      >
        <div className="flex items-center gap-2 border-b border-slate-900/10 pb-3 dark:border-white/10">
          <ClipboardList className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
          <div>
            <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
              Submit Dormitory Student Request
            </h3>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              Maintenance, room transfer, facility, leave or general support — saved directly to PostgreSQL.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              placeholder="Sok Dara"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Email (for status & Web Push updates) *
            </label>
            <input
              type="email"
              required
              value={requesterEmail}
              onChange={(e) => setRequesterEmail(e.target.value)}
              placeholder="student@nuol.edu.la"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Student ID (optional)
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="NUOL-2026-001"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Phone / WhatsApp (optional)
            </label>
            <input
              type="text"
              value={requesterPhone}
              onChange={(e) => setRequesterPhone(e.target.value)}
              placeholder="+856 20 ..."
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Floor *
            </label>
            <select
              value={floor}
              onChange={(e) =>
                handleFloorChange(Number(e.target.value) as FloorNumber)
              }
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
            >
              <option value={1}>Floor 1 (102–119)</option>
              <option value={2}>Floor 2 (201–220)</option>
              <option value={3}>Floor 3 (302–320)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Room *
            </label>
            <select
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
            >
              {floorRooms.map((r) => (
                <option key={r.code} value={r.code}>
                  Room {r.code} — {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as StudentRequestCategory)
              }
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as StudentRequestPriority)
              }
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
            Subject / Title *
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Ceiling fan or door lock maintenance needed"
            className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
            Details *
          </label>
          <textarea
            rows={3}
            required
            minLength={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue, requested dates, or room transfer reason..."
            className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
          />
        </div>

        <AnimatePresence>
          {submitError ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </motion.div>
          ) : null}

          {submittedRequest ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-950 dark:text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                Request submitted! Tracking code:{" "}
                <span className="font-display font-extrabold">
                  {submittedRequest.requestCode}
                </span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>Submit Request</span>
        </button>
      </form>

      {/* Right: Request Status Tracker */}
      <div className="glass-surface space-y-4 rounded-2xl p-4 lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-slate-900/10 pb-2.5 dark:border-white/10">
          <Search className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          <h4 className="text-sm font-extrabold text-slate-950 dark:text-white">
            Track Existing Request
          </h4>
        </div>

        <form onSubmit={handleTrack} className="space-y-2.5">
          <input
            type="text"
            required
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Request Code (e.g. REQ-2026-XXXXXX)"
            className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 uppercase focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
          />
          <input
            type="email"
            required
            value={trackEmail}
            onChange={(e) => setTrackEmail(e.target.value)}
            placeholder="Requester Email"
            className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
          />
          <button
            type="submit"
            disabled={tracking}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950"
          >
            {tracking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Search className="h-3.5 w-3.5" />
            )}
            <span>Check Status</span>
          </button>
        </form>

        {trackError ? (
          <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
            {trackError}
          </p>
        ) : null}

        <AnimatePresence mode="wait">
          {trackedRequest ? (
            <motion.div
              key={trackedRequest.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: MOTION_TIMING.ease }}
              className="space-y-3 rounded-2xl border border-slate-900/10 bg-white/50 p-3.5 text-xs dark:border-white/10 dark:bg-slate-900/55"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display font-extrabold text-cyan-800 dark:text-cyan-300">
                  {trackedRequest.requestCode}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${STATUS_BADGE_MAP[trackedRequest.status]}`}
                >
                  {trackedRequest.status.replace("_", " ")}
                </span>
              </div>
              <div className="font-bold text-slate-950 dark:text-white">
                {trackedRequest.title}
              </div>
              <div className="text-[11px] text-slate-700 dark:text-slate-300">
                Floor {trackedRequest.floor} · Room {trackedRequest.roomNumber} ·{" "}
                {trackedRequest.category.replace("_", " ")}
              </div>
              {trackedRequest.resolutionNote ? (
                <div className="rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-medium text-amber-950 dark:text-amber-200">
                  Note: {trackedRequest.resolutionNote}
                </div>
              ) : null}

              <div className="space-y-1.5 border-t border-slate-900/10 pt-2 dark:border-white/10">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>Workflow History</span>
                </div>
                {trackedRequest.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-2 text-[11px]"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {ev.toStatus.replace("_", " ")}
                      </span>{" "}
                      <span className="text-slate-700 dark:text-slate-300">
                        — {ev.note || ev.actorName}
                      </span>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-500">
                      {new Date(ev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
