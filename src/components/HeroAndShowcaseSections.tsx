import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  BedDouble,
  Camera,
  Film,
  Layers,
  MapPin,
  Move3d,
  RotateCcw,
  User,
  Users,
} from "lucide-react";
import { CAMERA_PRESETS, FLOORS_DATA } from "../data/dormitoryData";
import { computeRoomOccupancies } from "../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../i18n/translations";
import { useStudentStore } from "../store/useStudentStore";
import type { CameraPresetId, FloorNumber } from "../types/dormitory";
import { TOTAL_ANIMATION_FRAMES } from "./DormitoryAnimationCanvas";
import {
  MOTION_TIMING,
  SequentialParagraph,
  TypewriterSubtitle,
  VIEWPORT_CONFIG,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "./MotionPrimitives";
import NuolLogo from "./NuolLogo";

interface HeroAndShowcaseSectionsProps {
  activePreset: CameraPresetId;
  onSelectPreset: (preset: CameraPresetId) => void;
  activeFloor: FloorNumber | null;
  onSelectFloor: (floor: FloorNumber | null) => void;
  currentFrame: number;
  manualFrame: number | null;
  onScrubFrame: (zeroBasedFrame: number) => void;
  onResetToScrollSync: () => void;
  onNavigate: (id: string) => void;
}

export default function HeroAndShowcaseSections({
  activePreset,
  onSelectPreset,
  activeFloor,
  onSelectFloor,
  currentFrame,
  manualFrame,
  onScrubFrame,
  onResetToScrollSync,
  onNavigate,
}: HeroAndShowcaseSectionsProps) {
  const [selectedFloorTab, setSelectedFloorTab] = useState<FloorNumber>(2);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "occupied"
  >("all");
  const [selectedRoomCode, setSelectedRoomCode] = useState<string>("205");

  const students = useStudentStore((s) => s.students);
  const language = useStudentStore((s) => s.language);
  const adminSession = useStudentStore((s) => s.adminSession);
  const setSelfRegPrefillTarget = useStudentStore(
    (s) => s.setSelfRegPrefillTarget
  );
  const clearSelfSubmissionReceipt = useStudentStore(
    (s) => s.clearSelfSubmissionReceipt
  );
  const setPortalView = useStudentStore((s) => s.setPortalView);
  const isAuthenticatedAdmin = Boolean(adminSession?.authenticated);
  const t = TRANSLATIONS[language];

  const roomOccupancies = useMemo(
    () => computeRoomOccupancies(students),
    [students]
  );

  const currentFloorInfo =
    FLOORS_DATA.find((f) => f.floor === selectedFloorTab) ?? FLOORS_DATA[0];

  const currentFloorRooms = useMemo(
    () => roomOccupancies.filter((r) => r.floor === selectedFloorTab),
    [roomOccupancies, selectedFloorTab]
  );

  const selectedRoomSummary = useMemo(
    () =>
      currentFloorRooms.find((r) => r.code === selectedRoomCode) ??
      currentFloorRooms[4] ??
      currentFloorRooms[0],
    [currentFloorRooms, selectedRoomCode]
  );

  const sampleRoom205 = useMemo(
    () => roomOccupancies.find((r) => r.code === "205"),
    [roomOccupancies]
  );

  const freeCount = currentFloorRooms.filter(
    (r) =>
      r.computedStatus === "available" || r.computedStatus === "partial"
  ).length;
  const notFreeCount = currentFloorRooms.filter(
    (r) => r.computedStatus === "occupied"
  ).length;

  const visibleFloorRooms =
    statusFilter === "all"
      ? currentFloorRooms
      : statusFilter === "available"
        ? currentFloorRooms.filter(
            (r) =>
              r.computedStatus === "available" ||
              r.computedStatus === "partial"
          )
        : currentFloorRooms.filter((r) => r.computedStatus === "occupied");

  const handleFloorTabClick = (floorNum: FloorNumber) => {
    setSelectedFloorTab(floorNum);
    onSelectFloor(floorNum);
    onSelectPreset("floors");
    const floorRooms = roomOccupancies.filter((r) => r.floor === floorNum);
    if (floorRooms.length > 0) {
      const firstWithOccupantsOrFree =
        floorRooms.find((r) => r.occupants.length > 0) ??
        floorRooms.find((r) => !r.isCommon && r.freeBeds > 0) ??
        floorRooms[0];
      setSelectedRoomCode(firstWithOccupantsOrFree.code);
    }
  };

  return (
    <>
      {/* 1. Home (Hero Section — Slim left anchor leaving 3D building unobstructed) */}
      <section
        id="hero"
        className="relative z-10 flex min-h-screen items-end bg-transparent px-4 pt-24 pb-12 sm:items-center sm:px-8"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div
            className="relative z-20 max-w-md rounded-2xl transition-colors dark:bg-slate-950/60 dark:p-5 dark:backdrop-blur-md dark:ring-1 dark:ring-cyan-400/25"
            style={{ zIndex: 20 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.52,
                ease: MOTION_TIMING.ease,
              }}
              className="glass-surface inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-[11px] font-semibold tracking-wider text-cyan-900 dark:text-cyan-200"
            >
              <NuolLogo size="xs" shape="circle" />
              <span className="font-display">
                {t.site.hero.badge}
              </span>
            </motion.div>

            <WordRevealText
              as="h1"
              mode="mount"
              delay={0.12}
              wordStagger={0.13}
              text={t.site.hero.titlePrimary}
              accentText={t.site.hero.titleAccent}
              className="hero-text-shadow-light dark:hero-text-shadow-dark mt-3 text-2xl leading-[1.2] font-extrabold text-slate-950 sm:text-4xl dark:text-white"
              accentClassName="text-cyan-800 dark:text-cyan-300"
            />

            <TypewriterSubtitle
              text={t.site.hero.subtitle}
              startDelayMs={520}
              charDelayMs={34}
              className="hero-text-shadow-light dark:hero-text-shadow-dark mt-1.5 font-display text-xs font-bold tracking-wide text-cyan-900 sm:text-sm dark:text-cyan-200"
            />

            <SequentialParagraph
              mode="mount"
              delay={1.05}
              className="hero-text-shadow-light dark:hero-text-shadow-dark mt-2.5 space-y-1 text-xs leading-relaxed font-semibold text-slate-900 sm:text-sm dark:text-slate-100"
              lines={[t.site.hero.desc1, t.site.hero.desc2]}
            />

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.1,
                    delayChildren: 1.55,
                  },
                },
              }}
              className="relative z-20 mt-4 flex flex-wrap items-center gap-2"
            >
              <motion.button
                variants={cardItemVariants}
                type="button"
                onClick={() => {
                  onSelectPreset("floors");
                  onNavigate("dormitory-3d");
                }}
                className="relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                <Move3d className="h-3.5 w-3.5" />
                <span>{t.site.hero.cta3d}</span>
              </motion.button>

              <motion.button
                variants={cardItemVariants}
                type="button"
                onClick={() => onNavigate("floors")}
                className="glass-surface-strong relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-950 transition hover:scale-[1.02] dark:text-white"
              >
                <Layers className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                <span>{t.site.hero.ctaFloors}</span>
              </motion.button>

              <motion.button
                variants={cardItemVariants}
                type="button"
                onClick={() => onNavigate("rooms")}
                className="glass-surface relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-white/70 dark:text-slate-100"
              >
                <BedDouble className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                <span>{t.site.hero.ctaRooms}</span>
              </motion.button>

              <motion.button
                variants={cardItemVariants}
                type="button"
                onClick={() => onNavigate("student-management")}
                className="relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-950 ring-1 ring-amber-600/40 transition hover:bg-amber-500/30 dark:text-amber-200 dark:ring-amber-400/40"
              >
                <Users className="h-3.5 w-3.5" />
                <span>{t.nav.studentPortal}</span>
              </motion.button>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 1.95,
                duration: 0.6,
                ease: MOTION_TIMING.ease,
              }}
              type="button"
              onClick={() => onNavigate("about")}
              className="hero-text-shadow-light dark:hero-text-shadow-dark relative z-20 mt-5 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-slate-900 transition hover:text-cyan-800 dark:text-slate-100 dark:hover:text-cyan-300"
            >
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              <span>{t.site.hero.scrollHint}</span>
            </motion.button>
          </div>
        </div>
      </section>

      {/* 2. About Me (Compact right-aligned card — keeps left/center 3D view open) */}
      <section
        id="about"
        className="relative z-10 flex min-h-[80vh] items-center bg-transparent px-4 py-16 sm:px-8"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto flex w-full max-w-7xl justify-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{
              duration: MOTION_TIMING.sectionDuration,
              ease: MOTION_TIMING.ease,
            }}
            className="glass-surface-strong relative z-20 w-full max-w-md rounded-2xl p-5"
            style={{ zIndex: 20 }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                <User className="h-3 w-3" />
                <span>{t.site.about.badge}</span>
              </span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <MapPin className="h-3 w-3 text-cyan-700 dark:text-cyan-300" />
                <span>{t.site.about.locationTag}</span>
              </span>
            </div>

            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.08}
              text={t.site.about.title}
              className="mt-3 text-xl font-bold text-slate-950 dark:text-white"
            />

            <SequentialParagraph
              mode="inView"
              delay={0.28}
              className="mt-2 space-y-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200"
              lines={[t.site.about.p1, t.site.about.p2]}
            />

            <motion.div
              variants={cardGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold"
            >
              {t.site.about.tags.map((tag) => (
                <motion.span
                  key={tag}
                  variants={cardItemVariants}
                  className="glass-surface rounded-lg px-2.5 py-1 text-slate-900 dark:text-slate-100"
                >
                  {tag}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3. 3D Dormitory (Compact left-edge control bar — zero box over center/right picture) */}
      <section
        id="dormitory-3d"
        className="relative z-10 flex min-h-[85vh] items-center bg-transparent px-4 py-16 sm:px-8"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{
              duration: MOTION_TIMING.sectionDuration,
              ease: MOTION_TIMING.ease,
            }}
            className="glass-surface-strong relative z-20 w-full max-w-sm rounded-2xl p-5"
            style={{ zIndex: 20 }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                <Move3d className="h-3 w-3" />
                <span>{t.site.dormitory3d.badge}</span>
              </span>
              <span className="font-display text-[11px] font-bold text-cyan-800 dark:text-cyan-300">
                {t.site.dormitory3d.framePrefix}{" "}
                {String(currentFrame).padStart(2, "0")}/
                {TOTAL_ANIMATION_FRAMES}
              </span>
            </div>

            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.08}
              text={t.site.dormitory3d.title}
              className="mt-2.5 text-lg font-bold text-slate-950 dark:text-white"
            />

            {/* Synchronized 3D camera transition description */}
            <AnimatePresence mode="wait">
              <motion.p
                key={manualFrame !== null ? "manual" : activePreset}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: MOTION_TIMING.ease }}
                className="mt-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
              >
                {manualFrame !== null
                  ? interpolate(t.site.dormitory3d.customFrameDesc, {
                      frame: String(currentFrame).padStart(2, "0"),
                      total: TOTAL_ANIMATION_FRAMES,
                    })
                  : (CAMERA_PRESETS.find((p) => p.id === activePreset)
                      ?.description ?? "")}
              </motion.p>
            </AnimatePresence>

            <motion.div
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.08,
                    delayChildren: 0.2,
                  },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {CAMERA_PRESETS.map((preset) => {
                const active =
                  manualFrame === null && activePreset === preset.id;
                return (
                  <motion.button
                    variants={cardItemVariants}
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`relative z-20 flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "bg-cyan-700 text-white shadow dark:bg-cyan-400 dark:text-slate-950"
                        : "glass-surface text-slate-900 hover:bg-cyan-500/15 dark:text-slate-100"
                    }`}
                  >
                    <Camera className="h-3 w-3 shrink-0" />
                    <span>{preset.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Frame Scrubber */}
            <div className="mt-3.5 border-t border-slate-900/10 pt-3 dark:border-white/10">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                <span className="flex items-center gap-1">
                  <Film className="h-3 w-3 text-cyan-700 dark:text-cyan-300" />
                  <span>{t.site.dormitory3d.scrubFrame}</span>
                </span>
                {activePreset !== "scroll" || manualFrame !== null ? (
                  <button
                    type="button"
                    onClick={onResetToScrollSync}
                    className="relative z-20 flex cursor-pointer items-center gap-1 rounded-lg bg-cyan-600/15 px-2 py-0.5 text-[10px] font-bold text-cyan-900 dark:text-cyan-200"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    <span>{t.site.scrollSyncBtn}</span>
                  </button>
                ) : (
                  <span className="text-[10px] text-emerald-800 dark:text-emerald-300">
                    {t.site.dormitory3d.syncedWithScroll}
                  </span>
                )}
              </div>

              <input
                type="range"
                min={0}
                max={TOTAL_ANIMATION_FRAMES - 1}
                value={currentFrame - 1}
                aria-label="Scrub 3D animation frame"
                onChange={(e) => onScrubFrame(Number(e.target.value))}
                className="mt-1.5 w-full cursor-pointer accent-cyan-600 dark:accent-cyan-400"
              />
            </div>

            {/* Live 3D Sample Room 205 Integration Bar */}
            {sampleRoom205 ? (
              <div className="glass-surface mt-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                <div className="min-w-0 text-[11px]">
                  <div className="font-bold text-slate-950 dark:text-white">
                    {t.site.dormitory3d.sampleRoomTitle}
                  </div>
                  <div className="font-semibold text-cyan-800 dark:text-cyan-300">
                    {interpolate(t.roomIntegration.freeBedsLabel, {
                      free: sampleRoom205.freeBeds,
                      capacity: sampleRoom205.bedCapacity,
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isAuthenticatedAdmin) {
                      setPortalView("admin");
                    } else {
                      const firstFree =
                        sampleRoom205.bedSlots.find((b) => !b.occupied)
                          ?.bedNumber ?? 3;
                      clearSelfSubmissionReceipt();
                      setSelfRegPrefillTarget({
                        floor: 2,
                        roomNumber: "205",
                        bedNumber: firstFree,
                      });
                      onNavigate("student-management");
                    }
                  }}
                  className="shrink-0 cursor-pointer rounded-lg bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold text-amber-950 ring-1 ring-amber-500/40 transition hover:bg-amber-500/30 dark:text-amber-200"
                >
                  {isAuthenticatedAdmin
                    ? t.nav.adminPage
                    : t.studentPortal.registerBedBtn}
                </button>
              </div>
            ) : null}
          </motion.div>
        </div>
      </section>

      {/* 4. Explore Floors 1, 2 & 3 (Slim left panel — keeps center/right 3-floor cutaway visible) */}
      <section
        id="floors"
        className="relative z-10 flex min-h-[85vh] items-center bg-transparent px-4 py-16 sm:px-8"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{
              duration: MOTION_TIMING.sectionDuration,
              ease: MOTION_TIMING.ease,
            }}
            className="glass-surface-strong relative z-20 w-full max-w-md rounded-2xl p-5"
            style={{ zIndex: 20 }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                <Layers className="h-3 w-3" />
                <span>{t.site.floors.badge}</span>
              </span>
              <span className="font-display text-[11px] font-bold text-cyan-800 dark:text-cyan-300">
                {activeFloor
                  ? `${t.site.floors.floorPrefix} ${activeFloor}`
                  : currentFloorInfo.roomRange}
              </span>
            </div>

            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.08}
              text={currentFloorInfo.title}
              className="mt-2.5 text-lg font-bold text-slate-950 dark:text-white"
            />

            {/* Floor Tabs Revealed One by One */}
            <motion.div
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.12,
                    delayChildren: 0.18,
                  },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="relative z-20 mt-3 flex flex-wrap gap-1.5"
            >
              {([1, 2, 3] as FloorNumber[]).map((floorNum) => {
                const isTabActive = selectedFloorTab === floorNum;
                return (
                  <motion.button
                    variants={cardItemVariants}
                    key={floorNum}
                    type="button"
                    onClick={() => handleFloorTabClick(floorNum)}
                    className={`relative z-20 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      isTabActive
                        ? "bg-cyan-700 text-white shadow dark:bg-cyan-400 dark:text-slate-950"
                        : "glass-surface text-slate-900 hover:bg-cyan-500/15 dark:text-slate-100"
                    }`}
                  >
                    {t.site.floors.floorPrefix} {floorNum}
                  </motion.button>
                );
              })}
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_CONFIG}
              transition={{
                delay: 0.24,
                duration: MOTION_TIMING.paragraphDuration,
                ease: MOTION_TIMING.ease,
              }}
              className="mt-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200"
            >
              {currentFloorInfo.summary}
            </motion.p>

            {/* Free vs Not Free Filter Bar */}
            <div className="relative z-20 mt-3 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  statusFilter === "all"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "glass-surface text-slate-800 dark:text-slate-200"
                }`}
              >
                {t.site.floors.allFilter} ({currentFloorRooms.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("available")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  statusFilter === "available"
                    ? "bg-emerald-600 text-white shadow"
                    : "bg-emerald-500/15 text-emerald-900 hover:bg-emerald-500/25 dark:text-emerald-200"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>{t.site.floors.availableFilter} ({freeCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("occupied")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  statusFilter === "occupied"
                    ? "bg-rose-600 text-white shadow"
                    : "bg-rose-500/15 text-rose-900 hover:bg-rose-500/25 dark:text-rose-200"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <span>{t.site.floors.occupiedFilter} ({notFreeCount})</span>
              </button>
            </div>

            {/* Full 20-Room Live Color-Coded Availability Grid (Sequential Room Numbers) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`floor-${selectedFloorTab}-${statusFilter}`}
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.025,
                      delayChildren: 0.05,
                    },
                  },
                }}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0 }}
                className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-5"
              >
                {visibleFloorRooms.map((room) => {
                  const isSelected = selectedRoomSummary?.code === room.code;
                  const statusStyles =
                    room.computedStatus === "available"
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-950 dark:bg-emerald-500/20 dark:text-emerald-100"
                      : room.computedStatus === "partial"
                        ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-950 dark:bg-cyan-500/20 dark:text-cyan-100"
                        : room.computedStatus === "common"
                          ? "border-amber-500/40 bg-amber-500/15 text-amber-950 dark:bg-amber-500/20 dark:text-amber-100"
                          : "border-rose-500/35 bg-rose-500/15 text-rose-950 dark:bg-rose-500/20 dark:text-rose-100";

                  const statusText =
                    room.computedStatus === "common"
                      ? t.roomIntegration.roomStatusShared
                      : room.computedStatus === "available"
                        ? t.roomIntegration.roomStatusFree
                        : room.computedStatus === "partial"
                          ? `${room.occupiedBeds}/${room.bedCapacity}`
                          : `${t.roomIntegration.roomStatusFull} ${room.occupiedBeds}/${room.bedCapacity}`;

                  return (
                    <motion.button
                      variants={{
                        hidden: { opacity: 0, y: 8 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: 0.28,
                            ease: MOTION_TIMING.ease,
                          },
                        },
                      }}
                      key={room.code}
                      type="button"
                      onClick={() => {
                        setSelectedRoomCode(room.code);
                        onSelectFloor(selectedFloorTab);
                      }}
                      className={`relative z-20 cursor-pointer rounded-xl border px-2 py-1.5 text-left transition ${statusStyles} ${
                        isSelected
                          ? "ring-2 ring-cyan-600 ring-offset-1 dark:ring-amber-400"
                          : "hover:brightness-105"
                      }`}
                    >
                      <div className="font-display text-xs font-extrabold">
                        {room.code}
                      </div>
                      <div className="truncate text-[9px] font-bold tracking-tight uppercase opacity-90">
                        {statusText}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Selected Room Live Detail & Assigned Student Card */}
            <AnimatePresence mode="wait">
              {selectedRoomSummary ? (
                <motion.div
                  key={selectedRoomSummary.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: MOTION_TIMING.ease }}
                  className="glass-surface mt-3 rounded-xl p-3"
                >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-950 dark:text-white">
                  <span className="truncate">{selectedRoomSummary.name}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      selectedRoomSummary.computedStatus === "available"
                        ? "bg-emerald-500/25 text-emerald-950 dark:text-emerald-200"
                        : selectedRoomSummary.computedStatus === "partial"
                          ? "bg-cyan-500/25 text-cyan-950 dark:text-cyan-200"
                          : selectedRoomSummary.computedStatus === "common"
                            ? "bg-amber-500/25 text-amber-950 dark:text-amber-200"
                            : "bg-rose-500/20 text-rose-950 dark:text-rose-200"
                    }`}
                  >
                    {selectedRoomSummary.computedStatus === "common"
                      ? t.roomIntegration.roomStatusShared
                      : interpolate(t.roomIntegration.freeBedsLabel, {
                          free: selectedRoomSummary.freeBeds,
                          capacity: selectedRoomSummary.bedCapacity,
                        })}
                  </span>
                </div>

                {/* Privacy-safe Bed Slots inside 3D Floors Explorer */}
                {!selectedRoomSummary.isCommon ? (
                  <div className="mt-2 space-y-1.5">
                    <div className="grid grid-cols-3 gap-1.5">
                      {selectedRoomSummary.bedSlots.map((slot) => (
                        <div
                          key={slot.bedNumber}
                          className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                            slot.occupied
                              ? "border-rose-500/30 bg-rose-500/12 text-rose-950 dark:text-rose-200"
                              : "border-emerald-500/35 bg-emerald-500/12 text-emerald-950 dark:text-emerald-200"
                          }`}
                        >
                          <div>
                            {t.table.bedLabel} {slot.bedNumber}
                          </div>
                          <div className="truncate text-[9px] opacity-85">
                            {slot.occupied
                              ? isAuthenticatedAdmin && slot.occupant
                                ? slot.occupant.studentId
                                : t.form.bedOccupiedTag
                              : t.form.bedFreeTag}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
                    {selectedRoomSummary.baseDescription}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  <span>
                    {selectedRoomSummary.positionLabel} •{" "}
                    {selectedRoomSummary.isCommon
                      ? t.roomIntegration.roomStatusShared
                      : interpolate(t.roomIntegration.freeBedsLabel, {
                          free: selectedRoomSummary.freeBeds,
                          capacity: selectedRoomSummary.bedCapacity,
                        })}
                  </span>
                  <div className="flex items-center gap-2">
                    {!selectedRoomSummary.isCommon &&
                    selectedRoomSummary.freeBeds > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          const firstFree =
                            selectedRoomSummary.bedSlots.find(
                              (b) => !b.occupied
                            )?.bedNumber ?? 1;
                          clearSelfSubmissionReceipt();
                          setSelfRegPrefillTarget({
                            floor: selectedRoomSummary.floor,
                            roomNumber: selectedRoomSummary.code,
                            bedNumber: firstFree,
                          });
                          onNavigate("student-management");
                        }}
                        className="cursor-pointer rounded-lg bg-amber-500/20 px-2 py-1 font-bold text-amber-950 ring-1 ring-amber-500/35 hover:bg-amber-500/30 dark:text-amber-200"
                      >
                        {t.studentPortal.registerBedBtn}
                      </button>
                    ) : null}
                    {isAuthenticatedAdmin ? (
                      <button
                        type="button"
                        onClick={() => setPortalView("admin")}
                        className="cursor-pointer font-bold text-amber-800 hover:underline dark:text-amber-300"
                      >
                        {t.nav.adminPage} →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            selectedRoomSummary.freeBeds > 0
                              ? "student-management"
                              : "rooms"
                          )
                        }
                        className="cursor-pointer font-bold text-cyan-800 hover:underline dark:text-cyan-300"
                      >
                        {selectedRoomSummary.freeBeds > 0
                          ? `${t.nav.studentPortal} →`
                          : t.site.floors.roomDetailsLink}
                      </button>
                    )}
                  </div>
                </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  );
}
