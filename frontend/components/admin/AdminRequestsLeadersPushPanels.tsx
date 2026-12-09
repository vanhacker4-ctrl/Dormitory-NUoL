import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RefreshCw,
  Save,
  Send,
  Shield,
  UserCheck,
} from "lucide-react";
import { dormitoryFeatureService } from "../../services/dormitoryFeatureService";
import { StudentServiceError } from "../../services/studentService";
import type { FloorNumber } from "../../types/dormitory";
import type {
  AdminSession,
  LeaderPermissions,
  PersistentNotificationItem,
  StudentLeaderConfig,
  StudentRequestRecord,
  StudentRequestStatus,
} from "../../types/student";
import {
  getExistingPushSubscription,
  isWebPushSupported,
  subscribeBrowserToWebPush,
} from "../../utils/pushClient";

function canAdminOrLeader(
  session: AdminSession | null,
  perm: keyof LeaderPermissions
): boolean {
  if (!session) return false;
  if (session.role === "admin" || session.role === "staff") return true;
  if (session.role === "leader") return Boolean(session.permissions?.[perm]);
  return false;
}

// ============================================================================
// 1. Admin & Leader Student Request Workflow Panel
// ============================================================================
export function AdminRequestsWorkflowPanel({
  session,
}: {
  session: AdminSession;
}) {
  const [requests, setRequests] = useState<StudentRequestRecord[]>([]);
  const [leaders, setLeaders] = useState<StudentLeaderConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | StudentRequestStatus>(
    "all"
  );
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const reqs = await dormitoryFeatureService.listRequests(session.token);
      setRequests(reqs);
      if (session.role === "admin" || session.role === "staff") {
        const ldrs = await dormitoryFeatureService.listLeaders(session.token);
        setLeaders(ldrs);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to load student requests."
      );
    } finally {
      setLoading(false);
    }
  }, [session.role, session.token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStatusChange = async (
    id: string,
    nextStatus: Exclude<StudentRequestStatus, "submitted">
  ) => {
    setBusyId(id);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const updated = await dormitoryFeatureService.updateRequestStatus(
        id,
        nextStatus,
        notesById[id] ?? "",
        session.token
      );
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setFeedback(
        `Request ${updated.requestCode} updated to "${nextStatus.replace("_", " ")}" and requester notified via Web Push.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to update request status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAssignLeader = async (id: string, leaderId: string) => {
    setBusyId(id);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const updated = await dormitoryFeatureService.assignRequestLeader(
        id,
        leaderId || null,
        notesById[id] ?? "",
        session.token
      );
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setFeedback(`Updated leader assignment for ${updated.requestCode}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to assign leader."
      );
    } finally {
      setBusyId(null);
    }
  };

  const filtered =
    statusFilter === "all"
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  const canReview = canAdminOrLeader(session, "canReviewRequests");
  const canApprove = canAdminOrLeader(session, "canApproveRequests");
  const canResolve = canAdminOrLeader(session, "canResolveRequests");
  const canAssign = canAdminOrLeader(session, "canAssignRequests");

  return (
    <div className="glass-surface-strong space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 pb-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-950 sm:text-base dark:text-white">
              Student Requests Workflow
            </h2>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              {session.role === "leader" && session.assignedFloor
                ? `Scoped to Floor ${session.assignedFloor} & assigned requests`
                : "Review, assign to Student Leaders, approve, resolve, and auto-notify students."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | StudentRequestStatus)
            }
            className="glass-surface rounded-xl px-3 py-1.5 text-xs font-bold text-slate-950 dark:bg-slate-900/80 dark:text-white"
          >
            <option value="all">All ({requests.length})</option>
            <option value="submitted">Submitted</option>
            <option value="in_review">In Review</option>
            <option value="approved">Approved</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            type="button"
            onClick={() => void loadData()}
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {feedback ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-950 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center py-10 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading requests...
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-xs font-semibold text-slate-700 dark:text-slate-300">
          No student requests match this filter.
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="glass-surface space-y-3 rounded-2xl p-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-extrabold text-cyan-800 dark:text-cyan-300">
                      {req.requestCode}
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-950 dark:text-amber-200">
                      {req.status.replace("_", " ")}
                    </span>
                    <span className="rounded-full bg-slate-900/10 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-800 dark:bg-white/10 dark:text-slate-200">
                      {req.priority} · {req.category.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-extrabold text-slate-950 dark:text-white">
                    {req.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                    {req.requesterName} ({req.requesterEmail}) · Floor {req.floor}{" "}
                    · Room {req.roomNumber}
                  </p>
                </div>

                <span className="text-[10px] text-slate-500">
                  {new Date(req.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="rounded-xl bg-white/40 p-2.5 text-[11px] leading-relaxed text-slate-800 dark:bg-slate-950/45 dark:text-slate-200">
                {req.description}
              </p>

              <div className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={notesById[req.id] ?? ""}
                  onChange={(e) =>
                    setNotesById((prev) => ({
                      ...prev,
                      [req.id]: e.target.value,
                    }))
                  }
                  placeholder="Optional review / resolution note..."
                  className="glass-surface rounded-xl px-3 py-1.5 text-xs text-slate-950 sm:col-span-6 dark:bg-slate-900/75 dark:text-white"
                />

                {canAssign && leaders.length > 0 ? (
                  <select
                    value={req.assignedLeaderId ?? ""}
                    disabled={busyId === req.id}
                    onChange={(e) =>
                      void handleAssignLeader(req.id, e.target.value)
                    }
                    className="glass-surface rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-950 sm:col-span-6 dark:bg-slate-900/80 dark:text-white"
                  >
                    <option value="">Unassigned (Admin/Staff)</option>
                    {leaders.map((l) => (
                      <option key={l.id} value={l.id}>
                        Slot {l.slotNumber}: {l.displayName}{" "}
                        {l.isActive ? "" : "(Inactive)"}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {canReview ? (
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => void handleStatusChange(req.id, "in_review")}
                    className="cursor-pointer rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-950 ring-1 ring-amber-500/40 hover:bg-amber-500/30 dark:text-amber-200"
                  >
                    Mark In Review
                  </button>
                ) : null}
                {canApprove ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void handleStatusChange(req.id, "approved")}
                      className="cursor-pointer rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-950 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30 dark:text-emerald-200"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void handleStatusChange(req.id, "rejected")}
                      className="cursor-pointer rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-950 ring-1 ring-rose-500/40 hover:bg-rose-500/30 dark:text-rose-200"
                    >
                      Reject
                    </button>
                  </>
                ) : null}
                {canResolve ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() =>
                        void handleStatusChange(req.id, "in_progress")
                      }
                      className="cursor-pointer rounded-lg bg-indigo-500/20 px-2.5 py-1 text-[11px] font-bold text-indigo-950 ring-1 ring-indigo-500/40 hover:bg-indigo-500/30 dark:text-indigo-200"
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void handleStatusChange(req.id, "resolved")}
                      className="cursor-pointer rounded-lg bg-teal-500/20 px-2.5 py-1 text-[11px] font-bold text-teal-950 ring-1 ring-teal-500/40 hover:bg-teal-500/30 dark:text-teal-200"
                    >
                      Resolve
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. Super Admin: 3 Configurable Student Leader Accounts & RBAC
// ============================================================================
const PERMISSION_LABELS: Array<{
  key: keyof LeaderPermissions;
  label: string;
}> = [
  { key: "canViewStudents", label: "View Students Directory" },
  { key: "canViewSensitivePII", label: "View Unmasked PII (Phone/Email/DOB)" },
  { key: "canReviewRequests", label: "Review Student Requests" },
  { key: "canApproveRequests", label: "Approve / Reject Requests" },
  { key: "canAssignRequests", label: "Reassign Requests" },
  { key: "canResolveRequests", label: "Mark In-Progress / Resolve" },
  { key: "canSendTargetedPush", label: "Send Targeted Web Push Alerts" },
];

export function AdminLeadersConfigPanel({
  session,
}: {
  session: AdminSession;
}) {
  const [leaders, setLeaders] = useState<StudentLeaderConfig[]>([]);
  const [passwords, setPasswords] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingSlot, setSavingSlot] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadLeaders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await dormitoryFeatureService.listLeaders(session.token);
      setLeaders(list);
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to load student leaders."
      );
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    void loadLeaders();
  }, [loadLeaders]);

  const updateLocalLeader = (
    slot: 1 | 2 | 3,
    patch: Partial<StudentLeaderConfig>
  ) => {
    setLeaders((prev) =>
      prev.map((l) => (l.slotNumber === slot ? { ...l, ...patch } : l))
    );
  };

  const handleSaveLeader = async (leader: StudentLeaderConfig) => {
    setSavingSlot(leader.slotNumber);
    setErrorMsg(null);
    setMessage(null);
    try {
      const updated = await dormitoryFeatureService.updateLeader(
        leader.slotNumber,
        {
          email: leader.email,
          displayName: leader.displayName,
          title: leader.title,
          assignedFloor: leader.assignedFloor,
          isActive: leader.isActive,
          password: passwords[leader.slotNumber] || undefined,
          permissions: leader.permissions,
        },
        session.token
      );
      setLeaders((prev) =>
        prev.map((l) => (l.slotNumber === updated.slotNumber ? updated : l))
      );
      setPasswords((prev) => ({ ...prev, [leader.slotNumber]: "" }));
      setMessage(
        `Saved Student Leader Slot ${updated.slotNumber} (${updated.displayName}).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to save Student Leader."
      );
    } finally {
      setSavingSlot(null);
    }
  };

  return (
    <div className="glass-surface-strong space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 pb-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-amber-600 dark:text-amber-300" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-950 sm:text-base dark:text-white">
              3 Configurable Student Leader Accounts & RBAC
            </h2>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              Configure login Gmail, floor scope, scrypt-hashed password, and granular permissions per leader slot.
            </p>
          </div>
        </div>
      </div>

      {errorMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {message ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-950 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-600 dark:text-slate-300">
          <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
          Loading 3 leader slots...
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className="glass-surface flex flex-col justify-between space-y-3 rounded-2xl p-4 text-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-amber-800 dark:text-amber-300">
                    <UserCheck className="h-4 w-4" />
                    LEADER SLOT #{leader.slotNumber}
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold">
                    <input
                      type="checkbox"
                      checked={leader.isActive}
                      onChange={(e) =>
                        updateLocalLeader(leader.slotNumber, {
                          isActive: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />
                    <span>{leader.isActive ? "Active" : "Inactive"}</span>
                  </label>
                </div>

                <div>
                  <label className="mb-0.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    Leader Login Email (Gmail)
                  </label>
                  <input
                    type="email"
                    value={leader.email}
                    onChange={(e) =>
                      updateLocalLeader(leader.slotNumber, {
                        email: e.target.value,
                      })
                    }
                    placeholder={`leader${leader.slotNumber}@gmail.com`}
                    className="glass-surface w-full rounded-lg px-2.5 py-1.5 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-0.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={leader.displayName}
                    onChange={(e) =>
                      updateLocalLeader(leader.slotNumber, {
                        displayName: e.target.value,
                      })
                    }
                    className="glass-surface w-full rounded-lg px-2.5 py-1.5 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      Role Title
                    </label>
                    <input
                      type="text"
                      value={leader.title}
                      onChange={(e) =>
                        updateLocalLeader(leader.slotNumber, {
                          title: e.target.value,
                        })
                      }
                      className="glass-surface w-full rounded-lg px-2.5 py-1.5 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      Assigned Floor
                    </label>
                    <select
                      value={leader.assignedFloor ?? ""}
                      onChange={(e) =>
                        updateLocalLeader(leader.slotNumber, {
                          assignedFloor:
                            e.target.value === ""
                              ? null
                              : (Number(e.target.value) as FloorNumber),
                        })
                      }
                      className="glass-surface w-full rounded-lg px-2 py-1.5 text-xs text-slate-950 dark:bg-slate-900/80 dark:text-white"
                    >
                      <option value="">All Floors</option>
                      <option value={1}>Floor 1</option>
                      <option value={2}>Floor 2</option>
                      <option value={3}>Floor 3</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-0.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    {leader.hasPassword
                      ? "New Password (leave blank to keep current)"
                      : "Set Password (min 8 chars)"}
                  </label>
                  <input
                    type="password"
                    value={passwords[leader.slotNumber] ?? ""}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        [leader.slotNumber]: e.target.value,
                      }))
                    }
                    placeholder="••••••••"
                    className="glass-surface w-full rounded-lg px-2.5 py-1.5 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5 border-t border-slate-900/10 pt-2 dark:border-white/10">
                  <div className="text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-400">
                    RBAC Permissions
                  </div>
                  {PERMISSION_LABELS.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex cursor-pointer items-center justify-between gap-2 text-[11px] font-medium text-slate-800 dark:text-slate-200"
                    >
                      <span>{perm.label}</span>
                      <input
                        type="checkbox"
                        checked={leader.permissions[perm.key]}
                        onChange={(e) =>
                          updateLocalLeader(leader.slotNumber, {
                            permissions: {
                              ...leader.permissions,
                              [perm.key]: e.target.checked,
                            },
                          })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={savingSlot === leader.slotNumber}
                onClick={() => void handleSaveLeader(leader)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:brightness-105 disabled:opacity-60"
              >
                {savingSlot === leader.slotNumber ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save Leader #{leader.slotNumber}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. Targeted Web Push Composer & Delivery Status Panel
// ============================================================================
export function AdminPushBroadcastPanel({
  session,
}: {
  session: AdminSession;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<
    "announcement" | "request_update" | "leader_alert" | "system"
  >("announcement");
  const [targetType, setTargetType] = useState<
    "all" | "role" | "floor" | "room" | "email"
  >("all");
  const [targetValue, setTargetValue] = useState("");

  const [history, setHistory] = useState<PersistentNotificationItem[]>([]);
  const [subStats, setSubStats] = useState({
    active_count: 0,
    expired_count: 0,
  });
  const [browserSubscribed, setBrowserSubscribed] = useState(false);
  const [sending, setSending] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await dormitoryFeatureService.listNotifications({
        token: session.token,
      });
      setHistory(res.items);
      if (res.subscriptions) setSubStats(res.subscriptions);
      const sub = await getExistingPushSubscription();
      setBrowserSubscribed(Boolean(sub?.endpoint));
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to load notification delivery logs."
      );
    }
  }, [session.token]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleSubscribeAdminDevice = async () => {
    setErrorMsg(null);
    setResultMsg(null);
    try {
      const { publicKey } = await dormitoryFeatureService.getVapidPublicKey();
      const sub = await subscribeBrowserToWebPush(publicKey);
      await dormitoryFeatureService.subscribePush(
        {
          ...sub,
          subscriberRole: session.role,
          subscriberEmail: session.username,
          subscriberFloor: session.assignedFloor ?? null,
        },
        session.token
      );
      setBrowserSubscribed(true);
      setResultMsg(
        `Registered this device for ${session.role.toUpperCase()} Web Push alerts.`
      );
      await loadNotifications();
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to register browser push."
      );
    }
  };

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg(null);
    setResultMsg(null);
    try {
      const res = await dormitoryFeatureService.sendTargetedPush(
        {
          title,
          body,
          category,
          targetType,
          targetValue,
          url: "/",
        },
        session.token
      );
      setResultMsg(
        `Dispatched: ${res.sentCount} sent, ${res.expiredCount} expired (deactivated), ${res.failedCount} failed (out of ${res.targetedCount} matching active subscriptions).`
      );
      setTitle("");
      setBody("");
      await loadNotifications();
    } catch (err) {
      setErrorMsg(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to dispatch Web Push."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="glass-surface-strong space-y-4 rounded-2xl p-5 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-950 dark:text-white">
                Send Targeted Web Push
              </h2>
              <p className="text-[11px] text-slate-700 dark:text-slate-300">
                Active devices: {subStats.active_count} · Expired:{" "}
                {subStats.expired_count}
              </p>
            </div>
          </div>

          {isWebPushSupported() && !browserSubscribed ? (
            <button
              type="button"
              onClick={() => void handleSubscribeAdminDevice()}
              className="cursor-pointer rounded-xl bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-950 ring-1 ring-emerald-500/40 dark:text-emerald-200"
            >
              Enable on This Device
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSend} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as typeof category)
                }
                className="glass-surface w-full rounded-xl px-2.5 py-2 text-xs text-slate-950 dark:bg-slate-900/80 dark:text-white"
              >
                <option value="announcement">Announcement</option>
                <option value="request_update">Request Update</option>
                <option value="leader_alert">Leader / Urgent Alert</option>
                <option value="system">System Notice</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
                Target Scope
              </label>
              <select
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value as typeof targetType);
                  setTargetValue("");
                }}
                className="glass-surface w-full rounded-xl px-2.5 py-2 text-xs text-slate-950 dark:bg-slate-900/80 dark:text-white"
              >
                <option value="all">All Subscribers</option>
                <option value="role">By Role (admin/leader/student)</option>
                <option value="floor">By Floor (1/2/3)</option>
                <option value="room">By Room Number</option>
                <option value="email">By Email Address</option>
              </select>
            </div>
          </div>

          {targetType !== "all" ? (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
                Target Value
              </label>
              <input
                type="text"
                required
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                placeholder={
                  targetType === "floor"
                    ? "1, 2, or 3"
                    : targetType === "role"
                      ? "student | leader | admin"
                      : targetType === "room"
                        ? "e.g. 201"
                        : "user@example.com"
                }
                className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
              />
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Notification Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Water maintenance scheduled for Floor 2"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Message Body *
            </label>
            <textarea
              rows={3}
              required
              minLength={2}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write clear notification details..."
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 dark:bg-slate-900/75 dark:text-white"
            />
          </div>

          {errorMsg ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
              {errorMsg}
            </div>
          ) : null}

          {resultMsg ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-950 dark:text-emerald-200">
              {resultMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Send Real Web Push</span>
          </button>
        </form>
      </div>

      {/* Persistent History + Delivery Counts */}
      <div className="glass-surface-strong space-y-3 rounded-2xl p-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 dark:border-white/10">
          <h3 className="text-sm font-extrabold text-slate-950 dark:text-white">
            Persistent Notification History & Delivery Status
          </h3>
          <button
            type="button"
            onClick={() => void loadNotifications()}
            className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-200"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Refresh</span>
          </button>
        </div>

        {history.length === 0 ? (
          <p className="py-10 text-center text-xs font-semibold text-slate-600 dark:text-slate-400">
            No push notifications have been dispatched yet.
          </p>
        ) : (
          <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="glass-surface rounded-xl p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-950 dark:text-white">
                    {item.title}
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-950 dark:text-emerald-200">
                      Sent: {item.sentCount ?? 0}
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-amber-950 dark:text-amber-200">
                      Expired: {item.expiredCount ?? 0}
                    </span>
                    <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-rose-950 dark:text-rose-200">
                      Failed: {item.failedCount ?? 0}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {item.body}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                  <span>
                    Target: {item.targetType}
                    {item.targetValue ? ` (${item.targetValue})` : ""} · By{" "}
                    {item.createdBy} ({item.createdByRole})
                  </span>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
