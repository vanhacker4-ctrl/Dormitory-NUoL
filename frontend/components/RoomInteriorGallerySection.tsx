import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Images,
  Maximize2,
  Ruler,
  X,
} from "lucide-react";
import { ROOM_GALLERY_ITEMS } from "../data/dormitoryData";
import { TRANSLATIONS } from "../i18n/translations";
import { useStudentStore } from "../store/useStudentStore";
import type { CameraPresetId, FloorNumber } from "../types/dormitory";
import {
  MOTION_TIMING,
  VIEWPORT_CONFIG,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "./MotionPrimitives";

interface RoomInteriorGallerySectionProps {
  onFocusRoomIn3D: (floor: FloorNumber, preset: CameraPresetId) => void;
  onInquireRoom: (topic: string) => void;
}

export default function RoomInteriorGallerySection({
  onFocusRoomIn3D,
  onInquireRoom,
}: RoomInteriorGallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const language = useStudentStore((s) => s.language);
  const t = TRANSLATIONS[language];

  const activeItem = ROOM_GALLERY_ITEMS[activeIndex] ?? ROOM_GALLERY_ITEMS[0];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? ROOM_GALLERY_ITEMS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === ROOM_GALLERY_ITEMS.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === 0 ? ROOM_GALLERY_ITEMS.length - 1 : prev - 1
        );
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === ROOM_GALLERY_ITEMS.length - 1 ? 0 : prev + 1
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen]);

  return (
    <section
      id="room-gallery"
      className="relative z-10 flex min-h-screen items-center bg-transparent px-4 py-16 sm:px-8"
      style={{ zIndex: 10 }}
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-4">
        {/* Section Header Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_CONFIG}
          transition={{
            duration: MOTION_TIMING.headingDuration,
            ease: MOTION_TIMING.ease,
          }}
          className="glass-surface-strong relative z-20 flex flex-col justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center"
          style={{ zIndex: 20 }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
              <Images className="h-3 w-3" />
              <span>{t.site.gallery.badge}</span>
            </span>
            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.06}
              text={t.site.gallery.title}
              className="text-sm font-bold text-slate-950 sm:text-base dark:text-white"
            />
          </div>

          <div className="relative z-20 flex items-center gap-2">
            <span className="font-display text-xs font-bold text-cyan-800 dark:text-cyan-300">
              {t.site.gallery.photoLabel} {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(ROOM_GALLERY_ITEMS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous room photo"
              className="glass-surface cursor-pointer rounded-xl p-1.5 text-slate-900 transition hover:bg-cyan-500/15 dark:text-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next room photo"
              className="glass-surface cursor-pointer rounded-xl p-1.5 text-slate-900 transition hover:bg-cyan-500/15 dark:text-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>

        {/* Main Featured Photo + Detailed Description */}
        <div
          className="relative z-20 grid items-stretch gap-4 lg:grid-cols-12"
          style={{ zIndex: 20 }}
        >
          {/* Large Clean Interior Picture Frame (zero text overlay covering photo) */}
          <div className="glass-surface-strong relative flex flex-col justify-between rounded-2xl p-2.5 lg:col-span-7">
            <div className="group relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100/80 dark:bg-slate-900/50">
              <img
                src={activeItem.imageSrc}
                alt={activeItem.title}
                onClick={() => setLightboxOpen(true)}
                style={{
                  transform: `scale(${activeItem.cropScale})`,
                  transformOrigin: activeItem.cropOrigin,
                }}
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 ease-out"
              />

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Enlarge room interior photo"
                className="glass-modal absolute right-3 bottom-3 z-20 flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-900 shadow transition hover:scale-105 dark:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                <span>{t.site.gallery.zoomPhoto}</span>
              </button>
            </div>
          </div>

          {/* Detailed Zone Breakdown */}
          <div className="glass-surface-strong flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: MOTION_TIMING.ease }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-900 dark:text-cyan-200">
                    {activeItem.zoneLabel}
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900 dark:text-emerald-200">
                    {activeItem.recommendedFloor}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-950 dark:text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                  {activeItem.subtitle}
                </p>

                <p className="mt-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeItem.summary}
                </p>

                <div className="glass-surface mt-3 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                  <Ruler className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                  <span>{t.site.gallery.dimensionsLabel}: {activeItem.dimensions}</span>
                </div>

                <motion.ul
                  variants={{
                    hidden: {},
                    visible: {
                      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
                    },
                  }}
                  initial="hidden"
                  animate="visible"
                  className="mt-3.5 space-y-1.5"
                >
                  {activeItem.highlights.map((item) => (
                    <motion.li
                      variants={cardItemVariants}
                      key={item}
                      className="flex items-start gap-2 text-xs text-slate-900 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-cyan-300" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            </AnimatePresence>

            <div className="relative z-20 mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onFocusRoomIn3D(2, "room")}
                className="relative z-20 flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cyan-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{t.site.gallery.viewCutaway}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onInquireRoom(`Inquiry about ${activeItem.title}`)
                }
                className="glass-surface relative z-20 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-cyan-500/15 dark:text-slate-100"
              >
                {t.site.gallery.askBook}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Interior Photo Thumbnail Selector Strip */}
        <motion.div
          variants={cardGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="relative z-20 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
          style={{ zIndex: 20 }}
        >
          {ROOM_GALLERY_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <motion.button
                variants={cardItemVariants}
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative z-20 flex cursor-pointer flex-col overflow-hidden rounded-2xl p-2 text-left transition ${
                  isSelected
                    ? "glass-surface-strong ring-2 ring-cyan-600 dark:ring-cyan-400"
                    : "glass-surface hover:ring-1 hover:ring-cyan-500/45"
                }`}
              >
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100/70 dark:bg-slate-900/40">
                  <img
                    src={item.imageSrc}
                    alt={item.title}
                    style={{
                      transform: `scale(${item.cropScale})`,
                      transformOrigin: item.cropOrigin,
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-2 px-0.5">
                  <div className="text-[10px] font-bold text-cyan-800 dark:text-cyan-300">
                    {item.zoneLabel.split("•")[0].trim()}
                  </div>
                  <div className="truncate text-[11px] font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Fullscreen Photo Lightbox Modal (z-index: 20) */}
      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            className="fixed inset-0 z-20 flex items-center justify-center bg-transparent p-4"
            style={{ zIndex: 20 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
              className="glass-modal relative z-20 w-full max-w-4xl rounded-3xl p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-cyan-800 dark:text-cyan-300">
                    {activeItem.zoneLabel} • {activeItem.dimensions}
                  </span>
                  <h3
                    id="gallery-lightbox-title"
                    className="text-base font-bold text-slate-950 sm:text-lg dark:text-white"
                  >
                    {activeItem.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous photo"
                    className="glass-surface cursor-pointer rounded-xl p-2 text-slate-900 hover:bg-cyan-500/20 dark:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next photo"
                    className="glass-surface cursor-pointer rounded-xl p-2 text-slate-900 hover:bg-cyan-500/20 dark:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close photo lightbox"
                    className="glass-surface cursor-pointer rounded-xl p-2 text-slate-900 hover:bg-rose-500/20 dark:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-100/80 dark:bg-slate-900/50">
                <img
                  src={activeItem.imageSrc}
                  alt={activeItem.title}
                  style={{
                    transform: `scale(${activeItem.cropScale})`,
                    transformOrigin: activeItem.cropOrigin,
                  }}
                  className="h-full w-full object-cover transition-transform duration-500"
                />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {activeItem.summary}
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
