import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { dormitoryFeatureService } from "../../services/dormitoryFeatureService";
import { StudentServiceError } from "../../services/studentService";
import type { FloorNumber } from "../../types/dormitory";
import type {
  PersistentNotificationItem,
  PushNotificationPreferences,
} from "../../types/student";
import {
  getExistingPushSubscription,
  isWebPushSupported,
  subscribeBrowserToWebPush,
  unsubscribeBrowserFromWebPush,
} from "../../utils/pushClient";

export default function PushNotificationsPanel() {
  const supported = isWebPushSupported();
  const [permission, setPermission] = useState<string>(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const [endpoint, setEndpoint] = useState<string>("");
  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [subscriberFloor, setSubscriberFloor] = useState<"" | FloorNumber>("");
  const [roomNumber, setRoomNumber] = useState("");

  const [prefs, setPrefs] = useState<PushNotificationPreferences>({
    enableRequestUpdates: true,
    enableAnnouncements: true,
    enableUrgentAlerts: true,
    floorFilter: "all",
  });
  const [history, setHistory] = useState<PersistentNotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadHistoryAndPrefs = useCallback(
    async (activeEndpoint?: string) => {
      setLoading(true);
      try {
        const [notifRes, prefRes] = await Promise.all([
          dormitoryFeatureService.listNotifications({
            email: subscriberEmail || undefined,
            floor: subscriberFloor === "" ? undefined : subscriberFloor,
          }),
          dormitoryFeatureService.getPushPreferences(
            activeEndpoint || endpoint || undefined,
            subscriberEmail || undefined
          ),
        ]);
        setHistory(notifRes.items);
        setPrefs(prefRes);
      } catch (err) {
        setErrorMessage(
          err instanceof StudentServiceError || err instanceof Error
            ? err.message
            : "Unable to load notifications."
        );
      } finally {
        setLoading(false);
      }
    },
    [endpoint, subscriberEmail, subscriberFloor]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const sub = await getExistingPushSubscription();
      if (!active) return;
      if (sub?.endpoint) {
        setEndpoint(sub.endpoint);
      }
      await loadHistoryAndPrefs(sub?.endpoint);
    })();
    return () => {
      active = false;
    };
  }, [loadHistoryAndPrefs]);

  const handleEnablePush = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setLoading(true);
    try {
      const { publicKey } = await dormitoryFeatureService.getVapidPublicKey();
      const serialized = await subscribeBrowserToWebPush(publicKey);
      setPermission(Notification.permission);
      await dormitoryFeatureService.subscribePush({
        ...serialized,
        subscriberRole: "student",
        subscriberEmail: subscriberEmail.trim(),
        subscriberFloor: subscriberFloor === "" ? null : subscriberFloor,
        roomNumber: roomNumber.trim(),
      });
      setEndpoint(serialized.endpoint);
      setStatusMessage("Real Web Push subscription activated for this browser.");
      await loadHistoryAndPrefs(serialized.endpoint);
    } catch (err) {
      if (typeof Notification !== "undefined") {
        setPermission(Notification.permission);
      }
      setErrorMessage(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to enable Web Push."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDisablePush = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setLoading(true);
    try {
      const removedEndpoint = await unsubscribeBrowserFromWebPush();
      if (removedEndpoint) {
        await dormitoryFeatureService.unsubscribePush(removedEndpoint);
      }
      setEndpoint("");
      setStatusMessage("Push subscription paused for this browser.");
    } catch (err) {
      setErrorMessage(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Failed to disable Web Push."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrefs = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingPrefs(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await dormitoryFeatureService.updatePushPreferences({
        ...prefs,
        endpoint,
        subscriberEmail,
      });
      setStatusMessage("Notification preferences saved to PostgreSQL.");
    } catch (err) {
      setErrorMessage(
        err instanceof StudentServiceError || err instanceof Error
          ? err.message
          : "Subscribe or enter your email first to save preferences."
      );
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Subscription & Preferences */}
      <div className="space-y-4 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-amber-600 dark:text-amber-300" />
            <div>
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                PWA Web Push Notifications
              </h3>
              <p className="text-[11px] text-slate-700 dark:text-slate-300">
                Permission: <span className="font-bold">{permission}</span> ·{" "}
                {endpoint ? "Subscribed" : "Not subscribed"}
              </p>
            </div>
          </div>

          {!supported ? (
            <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-[10px] font-bold text-rose-900 dark:text-rose-200">
              Push Unsupported
            </span>
          ) : endpoint ? (
            <button
              type="button"
              disabled={loading}
              onClick={handleDisablePush}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-500/18 px-3 py-2 text-xs font-bold text-rose-900 ring-1 ring-rose-500/35 transition hover:bg-rose-500/25 dark:text-rose-200"
            >
              <BellOff className="h-3.5 w-3.5" />
              <span>Unsubscribe</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleEnablePush}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:brightness-105"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Bell className="h-3.5 w-3.5" />
              )}
              <span>Enable Push Alerts</span>
            </button>
          )}
        </div>

        {/* Subscriber Targeting Context */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Your Email (for personal request alerts)
            </label>
            <input
              type="email"
              value={subscriberEmail}
              onChange={(e) => setSubscriberEmail(e.target.value)}
              placeholder="student@nuol.edu.la"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Floor
            </label>
            <select
              value={subscriberFloor}
              onChange={(e) =>
                setSubscriberFloor(
                  e.target.value === ""
                    ? ""
                    : (Number(e.target.value) as FloorNumber)
                )
              }
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
            >
              <option value="">All</option>
              <option value={1}>Floor 1</option>
              <option value={2}>Floor 2</option>
              <option value={3}>Floor 3</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Room (optional)
            </label>
            <input
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="201"
              className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <form
          onSubmit={handleSavePrefs}
          className="glass-surface space-y-3 rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-950 dark:text-white">
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" />
            <span>Notification Preferences</span>
          </div>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
            <span>Request status updates</span>
            <input
              type="checkbox"
              checked={prefs.enableRequestUpdates}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  enableRequestUpdates: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-cyan-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
            <span>Dormitory announcements</span>
            <input
              type="checkbox"
              checked={prefs.enableAnnouncements}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  enableAnnouncements: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-cyan-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
            <span>Urgent leader / campus alerts</span>
            <input
              type="checkbox"
              checked={prefs.enableUrgentAlerts}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  enableUrgentAlerts: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-cyan-500"
            />
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Broadcast floor filter
            </span>
            <select
              value={prefs.floorFilter}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  floorFilter: e.target.value as PushNotificationPreferences["floorFilter"],
                }))
              }
              className="glass-surface rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-950 dark:bg-slate-900/80 dark:text-white"
            >
              <option value="all">All Floors</option>
              <option value="1">Floor 1 only</option>
              <option value="2">Floor 2 only</option>
              <option value="3">Floor 3 only</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-950 ring-1 ring-cyan-500/40 transition hover:bg-cyan-500/30 dark:text-cyan-200"
          >
            {savingPrefs ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : null}
            <span>Save Preferences</span>
          </button>
        </form>

        {errorMessage ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {statusMessage ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-950 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        ) : null}
      </div>

      {/* Right: Persistent Notification History */}
      <div className="glass-surface space-y-3 rounded-2xl p-4 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-900/10 pb-2.5 dark:border-white/10">
          <h4 className="text-sm font-extrabold text-slate-950 dark:text-white">
            Persistent Notification History
          </h4>
          <button
            type="button"
            onClick={() => void loadHistoryAndPrefs()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-900/10 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {history.length === 0 ? (
          <p className="py-8 text-center text-xs font-semibold text-slate-600 dark:text-slate-400">
            No persistent notifications yet. Real announcements and request updates will appear here.
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-900/10 bg-white/50 p-3 text-xs dark:border-white/10 dark:bg-slate-900/55"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-950 dark:text-white">
                    {item.title}
                  </span>
                  <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-900 dark:text-cyan-200">
                    {item.category.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {item.body}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>
                    Target: {item.targetType}
                    {item.targetValue ? ` (${item.targetValue})` : ""}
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
