import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  ChevronDown,
  Compass,
  Eye,
  EyeOff,
  Globe,
  Home,
  Layers,
  LayoutGrid,
  Menu,
  Moon,
  Move3d,
  RotateCcw,
  ShieldCheck,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { NAV_ITEMS } from "../data/dormitoryData";
import { TRANSLATIONS, interpolate } from "../i18n/translations";
import { useStudentStore } from "../store/useStudentStore";
import type { CameraPresetId, ThemeMode } from "../types/dormitory";
import type { LanguageCode } from "../types/student";
import { MOTION_TIMING } from "./MotionPrimitives";
import NuolLogo from "./NuolLogo";

const navLinkListVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.1,
    },
  },
};

const navLinkItemVariants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: MOTION_TIMING.ease,
    },
  },
};

const menuStaggerVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.28,
      ease: MOTION_TIMING.ease,
      staggerChildren: 0.038,
      delayChildren: 0.04,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.2, ease: MOTION_TIMING.ease },
  },
};

const menuItemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: MOTION_TIMING.ease },
  },
};

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  panelsVisible: boolean;
  onTogglePanels: () => void;
  activeSection: string;
  activePreset: CameraPresetId;
  manualFrame: number | null;
  currentFrame: number;
  onResetScrollCamera: () => void;
  onNavigate: (id: string) => void;
}

const CORE_DESKTOP_ITEMS: Array<{
  id: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  hideOnLg?: boolean;
}> = [
  { id: "hero", shortLabel: "Home", icon: Home },
  { id: "dormitory-3d", shortLabel: "3D Dormitory", icon: Move3d },
  { id: "floors", shortLabel: "Floors 1–3", icon: Layers },
  { id: "rooms", shortLabel: "Room Info", icon: BedDouble, hideOnLg: true },
];

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "km", label: "KH" },
  { code: "en", label: "EN" },
  { code: "lo", label: "LO" },
];

export default function Navbar({
  theme,
  onToggleTheme,
  panelsVisible,
  onTogglePanels,
  activeSection,
  activePreset,
  manualFrame,
  currentFrame,
  onResetScrollCamera,
  onNavigate,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const language = useStudentStore((s) => s.language);
  const setLanguage = useStudentStore((s) => s.setLanguage);
  const setPortalView = useStudentStore((s) => s.setPortalView);
  const t = TRANSLATIONS[language];

  const getLocalizedNavLabel = (id: string, fallback: string) => {
    switch (id) {
      case "hero":
        return t.nav.home;
      case "about":
        return t.nav.about;
      case "dormitory-3d":
        return t.nav.dormitory3d;
      case "floors":
        return t.nav.floors;
      case "rooms":
        return t.nav.rooms;
      case "room-gallery":
        return t.nav.roomGallery;
      case "facilities":
        return t.nav.facilities;
      case "announcements":
        return t.nav.announcements;
      case "student-management":
        return t.nav.studentPortal;
      case "contact":
        return t.nav.contact;
      default:
        return fallback;
    }
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleLinkClick = (id: string) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  const isScrollSynced = activePreset === "scroll" && manualFrame === null;
  const isStudentMgmtActive = activeSection === "student-management";
  const isSecondaryActive = !CORE_DESKTOP_ITEMS.some(
    (item) => item.id === activeSection
  ) && !isStudentMgmtActive;

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: MOTION_TIMING.ease }}
      className="fixed top-0 right-0 left-0 z-20 px-3 pt-2.5 sm:px-6 sm:pt-3"
      style={{ zIndex: 20 }}
    >
      <nav
        aria-label="Main navigation"
        className="glass-navbar relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-2.5 rounded-2xl px-3 py-2 shadow-lg transition-colors duration-200 sm:px-4"
        style={{ zIndex: 20 }}
      >
        {/* Subtle Top Gold/Cyan Accent Line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent dark:via-amber-300/50"
        />

        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => handleLinkClick("hero")}
          className="group relative z-20 flex min-w-0 shrink cursor-pointer items-center gap-2.5 rounded-xl pr-1 text-left focus:outline-none"
        >
          <NuolLogo
            size="sm"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="min-w-0 leading-tight whitespace-nowrap">
            <span className="font-display flex items-center gap-1.5 truncate text-xs font-extrabold tracking-wider whitespace-nowrap text-slate-950 sm:text-[13px] dark:text-white">
              <span className="truncate">{t.site.brandTitle}</span>
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] font-semibold tracking-wide whitespace-nowrap text-cyan-800 dark:text-amber-300/90">
              <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              <span className="truncate">{t.site.brandSubtitle}</span>
            </span>
          </span>
        </button>

        {/* Center Navigation Track (Desktop lg+) */}
        <div className="relative z-20 hidden items-center gap-1 rounded-xl bg-slate-900/5 p-1 ring-1 ring-slate-900/10 lg:flex dark:bg-white/5 dark:ring-white/10">
          {/* Core 3D & Floor Links (Desktop lg+) */}
          <motion.div
            variants={navLinkListVariants}
            initial="hidden"
            animate="visible"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {CORE_DESKTOP_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <motion.button
                  variants={navLinkItemVariants}
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`${
                    item.hideOnLg ? "hidden xl:inline-flex" : "inline-flex"
                  } h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-cyan-700 text-white shadow-sm dark:bg-cyan-400 dark:text-slate-950"
                      : "text-slate-800 hover:bg-slate-900/10 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" />
                  <span>{getLocalizedNavLabel(item.id, item.shortLabel)}</span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Featured Student Self-Registration CTA (Visible on md+ tablet & desktop) */}
          <button
            type="button"
            onClick={() => handleLinkClick("student-management")}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold whitespace-nowrap transition-colors ${
              isStudentMgmtActive
                ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-sm ring-1 ring-amber-600/40"
                : "bg-amber-500/18 text-amber-950 ring-1 ring-amber-500/35 hover:bg-amber-500/28 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/35 dark:hover:bg-amber-400/25"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5 shrink-0" />
            <span>{t.nav.studentPortal}</span>
          </button>

          {/* All Sections Dropdown (Desktop lg+) */}
          <div ref={dropdownRef} className="relative z-20 hidden shrink-0 lg:block">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                isSecondaryActive || dropdownOpen
                  ? "bg-slate-900/12 text-slate-950 dark:bg-white/15 dark:text-white"
                  : "text-slate-800 hover:bg-slate-900/10 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0 opacity-80" />
              <span>{t.nav.allSections}</span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen ? (
                <motion.div
                  variants={menuStaggerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="glass-modal absolute top-full right-0 z-20 mt-2.5 w-72 origin-top-right rounded-2xl p-2 shadow-2xl"
                  style={{ zIndex: 25 }}
                >
                  <div className="mb-1.5 flex items-center justify-between border-b border-slate-900/10 px-2.5 py-1.5 dark:border-white/10">
                    <span className="text-[11px] font-extrabold text-cyan-900 dark:text-amber-300">
                      {interpolate(t.site.allSectionsCount, {
                        count: NAV_ITEMS.length,
                      })}
                    </span>
                    <span className="font-display text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      3D • {String(currentFrame).padStart(2, "0")}/50
                    </span>
                  </div>
                  <div className="max-h-[65vh] space-y-0.5 overflow-y-auto">
                    {NAV_ITEMS.map((item, idx) => {
                      const isActive = activeSection === item.id;
                      const isStudentMgmt = item.id === "student-management";
                      const label = getLocalizedNavLabel(item.id, item.label);
                      return (
                        <motion.button
                          variants={menuItemVariants}
                          key={item.id}
                          type="button"
                          onClick={() => handleLinkClick(item.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                            isActive
                              ? isStudentMgmt
                                ? "bg-amber-500/25 font-bold text-amber-950 dark:text-amber-200"
                                : "bg-cyan-600/20 font-bold text-cyan-950 dark:text-cyan-200"
                              : "font-medium text-slate-800 hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/10"
                          }`}
                        >
                          <span className="truncate pr-2">
                            {idx + 1}. {label}
                          </span>
                          <span className="font-display shrink-0 text-[10px] opacity-65">
                            #{item.enLabel}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Utility & Control Cluster */}
        <div className="relative z-20 flex shrink-0 items-center gap-1.5">
          {/* Separate Admin Portal Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setDropdownOpen(false);
              setPortalView("admin");
            }}
            className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-950 px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-300 ring-1 ring-amber-400/45 transition hover:bg-slate-900 sm:inline-flex dark:bg-amber-400/20 dark:text-amber-200 dark:hover:bg-amber-400/30"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{t.nav.adminPage}</span>
          </button>

          {/* Frame / Scroll Sync Pill (xl+) */}
          {!isScrollSynced ? (
            <button
              type="button"
              onClick={onResetScrollCamera}
              title={t.site.resumeScrollSyncTitle}
              className="relative z-20 hidden h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500/20 px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-950 ring-1 ring-amber-600/40 transition-colors hover:bg-amber-500/30 xl:inline-flex dark:text-amber-200"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{t.site.scrollSyncBtn}</span>
            </button>
          ) : (
            <span className="hidden h-8 items-center gap-1.5 rounded-xl bg-emerald-500/15 px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-950 ring-1 ring-emerald-600/30 2xl:inline-flex dark:text-emerald-200">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>3D • {String(currentFrame).padStart(2, "0")}/50</span>
            </span>
          )}

          {/* Language Switcher (KH / EN / LO) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="hidden h-8 items-center gap-0.5 rounded-xl bg-slate-900/8 p-0.5 ring-1 ring-slate-900/12 sm:inline-flex dark:bg-white/8 dark:ring-white/15"
          >
            <Globe className="mx-1 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`h-7 cursor-pointer rounded-lg px-2 text-[10px] font-extrabold ${
                  language === opt.code
                    ? "bg-amber-500 text-slate-950 shadow-xs dark:bg-amber-400"
                    : "text-slate-800 hover:bg-slate-900/10 dark:text-slate-200 dark:hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Visibility & Theme Grouped Capsule */}
          <div className="inline-flex h-8 items-center gap-1 rounded-xl bg-slate-900/8 p-0.5 ring-1 ring-slate-900/12 dark:bg-white/8 dark:ring-white/15">
            <button
              type="button"
              onClick={onTogglePanels}
              title={
                panelsVisible
                  ? t.site.hidePanelsTitle
                  : t.site.showPanelsTitle
              }
              aria-label={
                panelsVisible
                  ? t.site.hidePanelsTitle
                  : t.site.showPanelsTitle
              }
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-900 transition-colors hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/12"
            >
              {panelsVisible ? (
                <EyeOff className="h-3.5 w-3.5 text-cyan-800 dark:text-cyan-300" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
              )}
            </button>

            <span
              aria-hidden="true"
              className="h-4 w-px bg-slate-900/15 dark:bg-white/15"
            />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
              }
              className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[11px] font-bold whitespace-nowrap text-slate-900 transition-colors hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/12"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden lg:inline">{t.site.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-700" />
                  <span className="hidden lg:inline">{t.site.darkMode}</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile & Tablet Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="relative z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-slate-900/10 text-slate-900 ring-1 ring-slate-900/15 transition-colors hover:bg-slate-900/15 lg:hidden dark:bg-white/10 dark:text-slate-100 dark:ring-white/20"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            variants={menuStaggerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="glass-modal relative z-20 mx-auto mt-2 max-w-7xl origin-top rounded-2xl p-3.5 shadow-2xl lg:hidden"
            style={{ zIndex: 20 }}
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-900/10 pb-2 dark:border-white/10">
              <span className="text-[11px] font-extrabold text-cyan-900 dark:text-amber-300">
                {interpolate(t.site.navDrawerTitle, {
                  count: NAV_ITEMS.length,
                })}
              </span>
              <span className="font-display text-[10px] font-bold text-slate-700 dark:text-slate-300">
                3D • {String(currentFrame).padStart(2, "0")}/50
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.id;
                const isStudentMgmt = item.id === "student-management";
                const label = getLocalizedNavLabel(item.id, item.label);
                return (
                  <motion.button
                    variants={menuItemVariants}
                    key={item.id}
                    type="button"
                    onClick={() => handleLinkClick(item.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      isActive
                        ? isStudentMgmt
                          ? "bg-amber-500/25 text-amber-950 ring-1 ring-amber-600/45 dark:text-amber-200"
                          : "bg-cyan-600/20 text-cyan-950 ring-1 ring-cyan-600/40 dark:text-cyan-200"
                        : isStudentMgmt
                          ? "bg-amber-500/12 text-amber-950 ring-1 ring-amber-500/25 dark:text-amber-200"
                          : "text-slate-900 hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate pr-2">
                      {isStudentMgmt ? (
                        <UserPlus className="h-3.5 w-3.5 shrink-0" />
                      ) : null}
                      <span className="truncate">
                        {idx + 1}. {label}
                      </span>
                    </span>
                    <span className="font-display shrink-0 text-[10px] opacity-65">
                      #{item.enLabel}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setPortalView("admin");
              }}
              className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-amber-300 ring-1 ring-amber-400/45 sm:hidden dark:bg-amber-400/20 dark:text-amber-200"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.nav.adminPage}</span>
            </button>

            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-slate-900/5 px-3 py-2 sm:hidden dark:bg-white/5">
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {t.site.languageLabel}
              </span>
              <div className="flex gap-1">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                      language === opt.code
                        ? "bg-amber-500 text-slate-950"
                        : "glass-surface text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {!isScrollSynced ? (
              <button
                type="button"
                onClick={() => {
                  onResetScrollCamera();
                  setMobileMenuOpen(false);
                }}
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-900 ring-1 ring-amber-600/40 dark:text-amber-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.site.resumeScrollSync}</span>
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
