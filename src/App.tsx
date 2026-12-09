import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import CampusInfoSections from "./components/CampusInfoSections";
import DormitoryAnimationCanvas from "./components/DormitoryAnimationCanvas";
import HeroAndShowcaseSections from "./components/HeroAndShowcaseSections";
import Navbar from "./components/Navbar";
import ScrollProgressRail from "./components/ScrollProgressRail";

const AdminLoginView = lazy(() => import("./components/admin/AdminLoginView"));
const AdminPage = lazy(() => import("./components/admin/AdminPage"));
const StudentSelfPortal = lazy(
  () => import("./components/student-management/StudentSelfPortal")
);
import { NAV_ITEMS } from "./data/dormitoryData";
import { useStudentStore } from "./store/useStudentStore";
import type { CameraPresetId, FloorNumber, ThemeMode } from "./types/dormitory";

const THEME_STORAGE_KEY = "nuol-dormitory-theme";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "light";
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [panelsVisible, setPanelsVisible] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [activePreset, setActivePreset] = useState<CameraPresetId>("scroll");
  const [activeFloor, setActiveFloor] = useState<FloorNumber | null>(null);
  const [manualFrame, setManualFrame] = useState<number | null>(null);
  const [currentFrame, setCurrentFrame] = useState<number>(1);

  const scrollProgressRef = useRef<number>(0);
  const presetLockScrollYRef = useRef<number | null>(null);
  const ignoreAutoResetUntilRef = useRef<number>(0);
  const hasLoadedStudents = useStudentStore((s) => s.hasLoaded);
  const loadStudents = useStudentStore((s) => s.loadStudents);
  const portalView = useStudentStore((s) => s.portalView);
  const setPortalView = useStudentStore((s) => s.setPortalView);
  const adminSession = useStudentStore((s) => s.adminSession);

  useEffect(() => {
    if (!hasLoadedStudents) {
      void loadStudents();
    }
  }, [hasLoadedStudents, loadStudents]);

  // Keep User / Admin portal synced with URL hash (#/admin)
  useEffect(() => {
    const syncFromHash = () => {
      const nextView = window.location.hash === "#/admin" ? "admin" : "user";
      if (nextView !== useStudentStore.getState().portalView) {
        setPortalView(nextView);
      }
    };
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [setPortalView]);

  // Sync Dark/Light mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  // Passive scroll listener for smooth animation synchronization across all 50 frames
  useEffect(() => {
    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(
        0,
        Math.min(1, window.scrollY / maxScroll)
      );

      // Automatically resume scroll synchronization when user scrolls away from a pinned preset/frame
      if (performance.now() < ignoreAutoResetUntilRef.current) {
        presetLockScrollYRef.current = window.scrollY;
        return;
      }

      if (
        presetLockScrollYRef.current !== null &&
        Math.abs(window.scrollY - presetLockScrollYRef.current) > 160
      ) {
        presetLockScrollYRef.current = null;
        setActivePreset("scroll");
        setManualFrame(null);
      }
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  // Track currently visible section for Navbar & ScrollProgressRail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let bestId: string | null = null;
        let bestRatio = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = entry.target.id;
          }
        });
        if (bestId) {
          setActiveSection(bestId);
        }
      },
      {
        threshold: [0.2, 0.45, 0.7],
        rootMargin: "-10% 0px -20% 0px",
      }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const handleNavigate = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (target) {
      presetLockScrollYRef.current = null;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(id);
    }
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setManualFrame(null);
    setActivePreset(preset);
    presetLockScrollYRef.current =
      preset === "scroll" ? null : window.scrollY;
  }, []);

  const handleScrubFrame = useCallback((zeroBasedFrame: number) => {
    setManualFrame(zeroBasedFrame);
    presetLockScrollYRef.current = window.scrollY;
  }, []);

  const handleResetToScrollSync = useCallback(() => {
    presetLockScrollYRef.current = null;
    setManualFrame(null);
    setActivePreset("scroll");
  }, []);

  const handleFocusRoomIn3D = useCallback(
    (floor: FloorNumber, preset: CameraPresetId) => {
      setActiveFloor(floor);
      setManualFrame(null);
      setActivePreset(preset);
      ignoreAutoResetUntilRef.current = performance.now() + 950;
      presetLockScrollYRef.current = window.scrollY;
      const target = document.getElementById("dormitory-3d");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    []
  );

  const handleFocusRoomIn3DFromAdmin = useCallback(
    (floor: FloorNumber, preset: CameraPresetId) => {
      setPortalView("user");
      setTimeout(() => {
        handleFocusRoomIn3D(floor, preset);
      }, 60);
    },
    [setPortalView, handleFocusRoomIn3D]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-transparent">
      {/* Layer 0: Full-screen fixed scroll-synchronized animation (50 HD frames from picture/) */}
      <DormitoryAnimationCanvas
        activePreset={portalView === "admin" ? "overview" : activePreset}
        activeFloor={activeFloor}
        manualFrame={manualFrame}
        scrollProgressRef={scrollProgressRef}
        onFrameChange={setCurrentFrame}
      />

      {portalView === "admin" ? (
        <Suspense
          fallback={
            <div className="relative z-10 flex min-h-screen items-center justify-center text-xs font-bold text-slate-900 dark:text-white">
              Loading Admin Portal...
            </div>
          }
        >
          {adminSession?.authenticated ? (
            <AdminPage
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onFocusRoomIn3DFromAdmin={handleFocusRoomIn3DFromAdmin}
            />
          ) : (
            <AdminLoginView theme={theme} onToggleTheme={handleToggleTheme} />
          )}
        </Suspense>
      ) : (
        <>
          {/* Layer 20: Fixed top navigation & floating section rail */}
          <Navbar
            theme={theme}
            onToggleTheme={handleToggleTheme}
            panelsVisible={panelsVisible}
            onTogglePanels={() => setPanelsVisible((prev) => !prev)}
            activeSection={activeSection}
            activePreset={activePreset}
            manualFrame={manualFrame}
            currentFrame={currentFrame}
            onResetScrollCamera={handleResetToScrollSync}
            onNavigate={handleNavigate}
          />

          <ScrollProgressRail
            activeSection={activeSection}
            onNavigate={handleNavigate}
          />

          {/* Layer 10: Transparent scrollable website sections (Public Users & Student Self-Registration) */}
          <main
            className={`relative z-10 bg-transparent transition-opacity duration-300 ${
              panelsVisible
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            style={{ zIndex: 10 }}
          >
            <HeroAndShowcaseSections
              activePreset={activePreset}
              onSelectPreset={handleSelectPreset}
              activeFloor={activeFloor}
              onSelectFloor={setActiveFloor}
              currentFrame={currentFrame}
              manualFrame={manualFrame}
              onScrubFrame={handleScrubFrame}
              onResetToScrollSync={handleResetToScrollSync}
              onNavigate={handleNavigate}
            />

            <CampusInfoSections
              onFocusRoomIn3D={handleFocusRoomIn3D}
              onNavigate={handleNavigate}
              studentManagementSlot={
                <Suspense
                  fallback={
                    <section
                      id="student-management"
                      className="mx-auto min-h-[24rem] max-w-7xl px-4 py-10 sm:px-8"
                    />
                  }
                >
                  <StudentSelfPortal />
                </Suspense>
              }
            />
          </main>
        </>
      )}
    </div>
    </MotionConfig>
  );
}
