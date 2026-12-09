import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Moon,
  Sun,
} from "lucide-react";
import { TRANSLATIONS } from "../../i18n/translations";
import { useStudentStore } from "../../store/useStudentStore";
import type { ThemeMode } from "../../types/dormitory";
import type { LanguageCode } from "../../types/student";
import {
  MOTION_TIMING,
  WordRevealText,
  cardItemVariants,
} from "../MotionPrimitives";
import NuolLogo from "../NuolLogo";

interface AdminLoginViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "km", label: "KH" },
  { code: "en", label: "EN" },
  { code: "lo", label: "LO" },
];

export default function AdminLoginView({
  theme,
  onToggleTheme,
}: AdminLoginViewProps) {
  const { language, submitting, setLanguage, setPortalView, loginAdmin } =
    useStudentStore();
  const t = TRANSLATIONS[language];

  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    const ok = await loginAdmin(username, passcode);
    if (!ok) {
      setAuthError(t.adminPage.invalidCredentials);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8">
      {/* Minimal Admin Gate Header */}
      <header className="glass-navbar mx-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
        <button
          type="button"
          onClick={() => setPortalView("user")}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-slate-900/10 dark:text-white dark:hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4 text-amber-700 dark:text-amber-300" />
          <span>{t.adminPage.backToUserSite}</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-xl bg-slate-900/10 p-0.5 ring-1 ring-slate-900/15 dark:bg-white/10 dark:ring-white/20">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-bold ${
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
            aria-label={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-700" />
            )}
          </button>
        </div>
      </header>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: MOTION_TIMING.ease }}
        className="mx-auto my-8 w-full max-w-md"
      >
        <div className="glass-modal rounded-3xl p-6 shadow-2xl sm:p-7">
          <div className="flex items-center gap-3">
            <NuolLogo size="md" alt="National University of Laos Logo" />
            <div>
              <span className="font-display block text-[10px] font-extrabold tracking-widest text-cyan-800 uppercase dark:text-amber-300">
                NUOL DORMITORY HUB
              </span>
              <WordRevealText
                as="h1"
                mode="mount"
                delay={0.1}
                text={t.adminPage.loginTitle}
                className="text-lg font-extrabold text-slate-950 dark:text-white"
              />
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.25,
              duration: 0.55,
              ease: MOTION_TIMING.ease,
            }}
            className="mt-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200"
          >
            {t.adminPage.loginSubtitle}
          </motion.p>

          <motion.form
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.08, delayChildren: 0.25 },
              },
            }}
            initial="hidden"
            animate="visible"
            onSubmit={handleSubmit}
            className="mt-5 space-y-3.5"
          >
            <motion.div variants={cardItemVariants}>
              <label
                htmlFor="admin-username"
                className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200"
              >
                {t.adminPage.usernameLabel}
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="glass-surface w-full rounded-xl px-3 py-2.5 text-xs text-slate-950 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
              />
            </motion.div>

            <motion.div variants={cardItemVariants}>
              <label
                htmlFor="admin-passcode"
                className="mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200"
              >
                {t.adminPage.passcodeLabel}
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••••••"
                className="glass-surface w-full rounded-xl px-3 py-2.5 text-xs text-slate-950 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:bg-slate-900/75 dark:text-white"
              />
            </motion.div>

            <AnimatePresence>
              {authError ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <motion.button
              variants={cardItemVariants}
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{t.adminPage.signInBtn}</span>
            </motion.button>
          </motion.form>

          {/* Server Env Authentication Hint (Never ships passcodes in client bundle) */}
          <div className="glass-surface mt-5 rounded-2xl p-3.5 text-[11px]">
            <div className="flex items-center gap-1.5 font-extrabold text-amber-900 dark:text-amber-300">
              <KeyRound className="h-3.5 w-3.5" />
              <span>{t.adminPage.demoAuthNote}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
              Sign in with username{" "}
              <code className="font-mono font-bold">admin</code> (or{" "}
              <code className="font-mono font-bold">staff</code>) and the{" "}
              <code className="font-mono font-bold">ADMIN_PASSCODE</code> /{" "}
              <code className="font-mono font-bold">STAFF_PASSCODE</code>{" "}
              configured in <code className="font-mono">.env.local</code> and
              deployed to your Neon Function.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="mx-auto flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
        <NuolLogo size="xs" />
        <span>NUOL Dormitory Hub — Dong Dok Campus</span>
      </div>
    </div>
  );
}
