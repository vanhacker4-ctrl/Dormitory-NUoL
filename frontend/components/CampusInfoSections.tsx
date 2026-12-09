import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  Bell,
  Bike,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Images,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Shirt,
  Utensils,
  Wifi,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  ANNOUNCEMENTS_DATA,
  FACILITIES_DATA,
  ROOM_TYPES,
} from "../data/dormitoryData";
import { computeRoomOccupancies } from "../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../i18n/translations";
import { useStudentStore } from "../store/useStudentStore";
import type {
  AnnouncementCategory,
  AnnouncementItem,
  CameraPresetId,
  FacilityItem,
  FloorNumber,
} from "../types/dormitory";
import RoomInteriorGallerySection from "./RoomInteriorGallerySection";
import {
  MOTION_TIMING,
  VIEWPORT_CONFIG,
  WordRevealText,
  cardGridVariants,
  cardItemVariants,
} from "./MotionPrimitives";
import NuolLogo from "./NuolLogo";

interface CampusInfoSectionsProps {
  onFocusRoomIn3D: (floor: FloorNumber, preset: CameraPresetId) => void;
  onNavigate: (id: string) => void;
  studentManagementSlot?: React.ReactNode;
}

const FACILITY_ICONS: Record<
  FacilityItem["iconName"],
  React.ComponentType<{ className?: string }>
> = {
  wifi: Wifi,
  shield: ShieldCheck,
  book: BookOpen,
  utensils: Utensils,
  shirt: Shirt,
  bike: Bike,
  zap: Zap,
  wrench: Wrench,
};

export default function CampusInfoSections({
  onFocusRoomIn3D,
  onNavigate,
  studentManagementSlot,
}: CampusInfoSectionsProps) {
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(
    FACILITIES_DATA[0].id
  );
  const [noticeFilter, setNoticeFilter] = useState<AnnouncementCategory>("all");
  const [activeNotice, setActiveNotice] = useState<AnnouncementItem | null>(
    null
  );

  // Contact form state
  const [senderName, setSenderName] = useState("");
  const [senderContact, setSenderContact] = useState("");
  const [inquiryTopic, setInquiryTopic] = useState("Room Availability Inquiry");
  const [messageText, setMessageText] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const students = useStudentStore((s) => s.students);
  const language = useStudentStore((s) => s.language);
  const t = TRANSLATIONS[language];
  const roomOccupancies = useMemo(
    () => computeRoomOccupancies(students),
    [students]
  );

  const liveQuadStats = useMemo(() => {
    const residential = roomOccupancies.filter((r) => !r.isCommon);
    const freeRooms = residential.filter((r) => r.freeBeds > 0);
    const fullRooms = residential.filter((r) => r.freeBeds === 0);
    return {
      freeCount: freeRooms.length,
      sampleFreeCodes: freeRooms.slice(0, 6).map((r) => r.code),
      fullCodes: fullRooms.slice(0, 8).map((r) => r.code),
    };
  }, [roomOccupancies]);

  const activeRoom = ROOM_TYPES[0];
  const sampleRoom205 = roomOccupancies.find((r) => r.code === "205");
  const activeBedBreakdown = sampleRoom205
    ? sampleRoom205.bedSlots.map((slot) => ({
        label: `${t.table.bedLabel} ${slot.bedNumber} • ${slot.occupied ? t.form.bedOccupiedTag : t.form.bedFreeTag}`,
        status: slot.occupied ? ("occupied" as const) : ("available" as const),
      }))
    : activeRoom.bedBreakdown;

  const activeFacility =
    FACILITIES_DATA.find((f) => f.id === selectedFacilityId) ??
    FACILITIES_DATA[0];
  const ActiveFacilityIcon = FACILITY_ICONS[activeFacility.iconName];

  const visibleNotices =
    noticeFilter === "all"
      ? ANNOUNCEMENTS_DATA
      : ANNOUNCEMENTS_DATA.filter((a) => a.category === noticeFilter);

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!senderName.trim() || !senderContact.trim() || !messageText.trim()) {
      setFormError(t.site.contact.validationError);
      setSubmittedNotice(null);
      return;
    }
    setFormError(null);
    setSubmittedNotice(
      interpolate(t.site.contact.submitSuccess, {
        name: senderName.trim(),
        topic: inquiryTopic,
      })
    );
    setSenderName("");
    setSenderContact("");
    setMessageText("");
  };

  return (
    <>
      {/* 5. Room Information (Open 3D room showcase above + Room cards & Detailed Info below) */}
      <section
        id="rooms"
        className="relative z-10 flex min-h-screen flex-col justify-end bg-transparent px-4 pt-[36vh] pb-14 sm:px-8 sm:pt-[42vh]"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl space-y-3">
          {/* Header Strip */}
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                <BedDouble className="h-3 w-3" />
                <span>{t.site.rooms.badge}</span>
              </span>
              <WordRevealText
                as="h2"
                mode="inView"
                delay={0.05}
                text={activeRoom.title}
                className="text-sm font-bold text-slate-950 sm:text-base dark:text-white"
              />
            </div>

            <div className="relative z-20 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                {interpolate(t.site.rooms.roomsWithOpenBedsCount, {
                  count: liveQuadStats.freeCount,
                })}
              </span>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                {t.site.rooms.freeBadge} • {activeRoom.size}
              </span>
            </div>
          </motion.div>

          {/* Detailed Room Information Panel Directly Below */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{
              delay: 0.12,
              duration: MOTION_TIMING.sectionDuration,
              ease: MOTION_TIMING.ease,
            }}
            className="glass-surface-strong relative z-20 rounded-2xl p-5"
            style={{ zIndex: 20 }}
          >
            <div className="flex flex-col justify-between gap-3 border-b border-slate-900/10 pb-3.5 sm:flex-row sm:items-center dark:border-white/10">
              <div>
                <div className="text-[11px] font-bold text-cyan-800 dark:text-cyan-300">
                  {t.site.rooms.specHeader} • {activeRoom.floorRange}
                </div>
                <h3 className="mt-0.5 text-base font-bold text-slate-950 sm:text-lg dark:text-white">
                  {activeRoom.title}
                </h3>
              </div>

              <div className="relative z-20 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onFocusRoomIn3D(activeRoom.focusFloor, "room")}
                  className="relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t.site.rooms.viewIn3d}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("room-gallery")}
                  className="glass-surface relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-cyan-900 transition hover:bg-cyan-500/15 dark:text-cyan-200"
                >
                  <Images className="h-3.5 w-3.5" />
                  <span>{t.site.rooms.interiorPhotos}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInquiryTopic(`Inquiry about ${activeRoom.title}`);
                    onNavigate("contact");
                  }}
                  className="glass-surface relative z-20 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-cyan-500/15 dark:text-slate-100"
                >
                  {t.site.rooms.inquireBook}
                </button>
              </div>
            </div>

            <motion.div
              variants={cardGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="mt-4 grid gap-4 md:grid-cols-3"
            >
              {/* Free Accommodation & Student Support */}
              <motion.div
                variants={cardItemVariants}
                className="glass-surface rounded-xl p-3.5"
              >
                <div className="text-xs font-bold text-slate-950 dark:text-white">
                  {t.site.rooms.supportTitle}
                </div>
                <div className="mt-2 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                  <div>
                    <span className="font-semibold">{t.site.rooms.costLabel}: </span>
                    <span className="font-bold text-emerald-800 dark:text-emerald-300">
                      {t.site.rooms.costValue}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">{t.site.rooms.eligibilityLabel}: </span>
                    <span>{t.site.rooms.eligibilityValue}</span>
                  </div>
                  <div>
                    <span className="font-semibold">{t.site.rooms.supportLabel}: </span>
                    <span>{t.site.rooms.supportValue}</span>
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300">
                    {activeRoom.utilities}
                  </div>
                </div>
              </motion.div>

              {/* Beds & Available Room Codes */}
              <motion.div
                variants={cardItemVariants}
                className="glass-surface rounded-xl p-3.5"
              >
                <div className="text-xs font-bold text-slate-950 dark:text-white">
                  {t.site.rooms.bedStatusTitle}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeBedBreakdown.map((bed) => (
                    <span
                      key={bed.label}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                        bed.status === "available"
                          ? "bg-emerald-500/20 text-emerald-900 dark:text-emerald-200"
                          : "bg-rose-500/15 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200"
                      }`}
                    >
                      {bed.label}
                    </span>
                  ))}
                </div>
                <div className="mt-2.5 text-[11px] font-semibold text-emerald-900 dark:text-emerald-300">
                  {t.site.rooms.roomsWithOpenBedsLabel}:{" "}
                  <span className="font-display">
                    {liveQuadStats.sampleFreeCodes.length > 0
                      ? liveQuadStats.sampleFreeCodes.map((c) => `#${c}`).join(", ")
                      : t.site.rooms.noneLabel}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-semibold text-rose-900 dark:text-rose-300">
                  {t.site.rooms.occupiedFullLabel}:{" "}
                  <span className="font-display">
                    {liveQuadStats.fullCodes.length > 0
                      ? liveQuadStats.fullCodes.map((c) => `#${c}`).join(", ")
                      : t.site.rooms.noneLabel}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {t.site.rooms.sizeLabel}: {activeRoom.size} • {t.site.rooms.capacityLabel}: {activeRoom.capacity}
                </div>
              </motion.div>

              {/* Included Amenities */}
              <motion.div
                variants={cardItemVariants}
                className="glass-surface rounded-xl p-3.5"
              >
                <div className="text-xs font-bold text-slate-950 dark:text-white">
                  {t.site.rooms.furnishingsTitle}
                </div>
                <ul className="mt-2 space-y-1.5">
                  {activeRoom.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-1.5 text-[11px] text-slate-800 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-cyan-300" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 6. Dedicated Room Interior Gallery & Detailed Tour Below */}
      <RoomInteriorGallerySection
        onFocusRoomIn3D={onFocusRoomIn3D}
        onInquireRoom={(topic) => {
          setInquiryTopic(topic);
          onNavigate("contact");
        }}
      />

      {/* 7. Facilities & Services (Compact left-aligned pill selector + single detail card) */}
      <section
        id="facilities"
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
              <Wrench className="h-3 w-3" />
              <span>{t.site.facilities.badge}</span>
            </span>

            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.08}
              text={t.site.facilities.title}
              className="mt-2.5 text-lg font-bold text-slate-950 dark:text-white"
            />

            {/* Compact Selector Chips */}
            <motion.div
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.05, delayChildren: 0.16 },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="relative z-20 mt-3 flex flex-wrap gap-1.5"
            >
              {FACILITIES_DATA.map((item) => {
                const Icon = FACILITY_ICONS[item.iconName];
                const isSelected = item.id === activeFacility.id;
                return (
                  <motion.button
                    variants={cardItemVariants}
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFacilityId(item.id)}
                    className={`relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      isSelected
                        ? "bg-cyan-700 text-white shadow dark:bg-cyan-400 dark:text-slate-950"
                        : "glass-surface text-slate-900 hover:bg-cyan-500/15 dark:text-slate-100"
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="max-w-[140px] truncate">{item.title}</span>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Single Selected Facility Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFacility.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: MOTION_TIMING.ease }}
                className="glass-surface mt-4 rounded-xl p-4"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-800 dark:text-cyan-300">
                    <ActiveFacilityIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                      {activeFacility.title}
                    </h3>
                    <div className="text-[11px] font-medium text-cyan-800 dark:text-cyan-300">
                      {activeFacility.subtitle}
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeFacility.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-cyan-700 dark:text-cyan-300" />
                    <span>{activeFacility.hours}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-amber-700 dark:text-amber-300" />
                    <span>{activeFacility.location}</span>
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 7. Announcements (Compact right-aligned notice list — leaves 3D room visible on left/center) */}
      <section
        id="announcements"
        className="relative z-10 flex min-h-[85vh] items-center bg-transparent px-4 py-16 sm:px-8"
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                <Bell className="h-3 w-3" />
                <span>{t.site.announcements.badge}</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {visibleNotices.length === 1
                  ? t.site.announcements.noticeSingular
                  : interpolate(t.site.announcements.noticePlural, {
                      count: visibleNotices.length,
                    })}
              </span>
            </div>

            <div className="relative z-20 mt-3 flex flex-wrap gap-1.5">
              {[
                { id: "all", label: t.site.announcements.allTab },
                { id: "important", label: t.site.announcements.importantTab },
                { id: "utilities", label: t.site.announcements.utilitiesTab },
                { id: "community", label: t.site.announcements.communityTab },
              ].map((tab) => {
                const active = noticeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setNoticeFilter(tab.id as AnnouncementCategory)
                    }
                    className={`relative z-20 cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "bg-cyan-700 text-white shadow dark:bg-cyan-400 dark:text-slate-950"
                        : "glass-surface text-slate-900 hover:bg-cyan-500/15 dark:text-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <motion.div
              variants={cardGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="mt-3 space-y-2"
            >
              {visibleNotices.map((notice) => (
                <motion.button
                  variants={cardItemVariants}
                  key={notice.id}
                  type="button"
                  onClick={() => setActiveNotice(notice)}
                  className="glass-surface relative z-20 block w-full cursor-pointer rounded-xl p-3 text-left transition hover:ring-1 hover:ring-cyan-500/50"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        notice.category === "important"
                          ? "bg-rose-500/20 text-rose-900 dark:text-rose-200"
                          : notice.category === "utilities"
                            ? "bg-cyan-500/20 text-cyan-900 dark:text-cyan-200"
                            : "bg-emerald-500/20 text-emerald-900 dark:text-emerald-200"
                      }`}
                    >
                      {notice.categoryLabel}
                    </span>
                    <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <Calendar className="h-2.5 w-2.5" />
                      <span>{notice.date}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-slate-950 dark:text-white">
                    {notice.title}
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-cyan-800 dark:text-cyan-300">
                    {t.site.announcements.readDetails}
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Notice Details Modal */}
      <AnimatePresence>
        {activeNotice ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-modal-title"
            className="fixed inset-0 z-20 flex items-center justify-center bg-transparent p-4"
            style={{ zIndex: 20 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: MOTION_TIMING.ease }}
              className="glass-modal relative z-20 w-full max-w-lg rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                    {activeNotice.categoryLabel} • {activeNotice.date}
                  </span>
                  <h3
                    id="notice-modal-title"
                    className="mt-2 text-lg font-bold text-slate-950 dark:text-white"
                  >
                    {activeNotice.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  aria-label="Close announcement modal"
                  className="glass-surface cursor-pointer rounded-xl p-2 text-slate-800 hover:bg-rose-500/20 dark:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                {activeNotice.summary}
              </p>
              <p className="mt-3 rounded-2xl bg-slate-900/5 p-4 text-xs leading-relaxed text-slate-800 dark:bg-white/5 dark:text-slate-200">
                {activeNotice.details}
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  className="cursor-pointer rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white dark:bg-cyan-400 dark:text-slate-950"
                >
                  {t.site.announcements.closeBtn}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 8.5 Student Management Dashboard */}
      {studentManagementSlot}

      {/* 8. Contact (Compact left-aligned contact & slim footer — keeps 3D room unobstructed) */}
      <section
        id="contact"
        className="relative z-10 bg-transparent px-4 pt-16 pb-10 sm:px-8"
        style={{ zIndex: 10 }}
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <motion.form
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{
              duration: MOTION_TIMING.sectionDuration,
              ease: MOTION_TIMING.ease,
            }}
            onSubmit={handleContactSubmit}
            className="glass-surface-strong relative z-20 w-full max-w-md rounded-2xl p-5"
            style={{ zIndex: 20 }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                <MessageSquare className="h-3 w-3" />
                <span>{t.site.contact.badge}</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {t.site.contact.campusTag}
              </span>
            </div>

            <WordRevealText
              as="h2"
              mode="inView"
              delay={0.08}
              text={t.site.contact.title}
              className="mt-2.5 text-lg font-bold text-slate-950 dark:text-white"
            />

            {/* Compact contact info pills */}
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-slate-800 dark:text-slate-200">
              <span className="glass-surface inline-flex items-center gap-1 rounded-lg px-2 py-1">
                <Phone className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
                <span>+856 20 5550 2026</span>
              </span>
              <span className="glass-surface inline-flex items-center gap-1 rounded-lg px-2 py-1">
                <Mail className="h-3 w-3 text-amber-700 dark:text-amber-300" />
                <span>dongdok.dormhub@nuol.edu.la</span>
              </span>
            </div>

            <motion.div
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.08, delayChildren: 0.2 },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
            >
              <motion.div
                variants={cardItemVariants}
                className="mt-3.5 grid gap-2.5 sm:grid-cols-2"
              >
                <input
                  id="contact-name"
                  type="text"
                  aria-label="Your name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={t.site.contact.namePlaceholder}
                  className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                />
                <input
                  id="contact-info"
                  type="text"
                  aria-label="Phone, Telegram, or Email"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder={t.site.contact.contactPlaceholder}
                  className="glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                />
              </motion.div>

              <motion.select
                variants={cardItemVariants}
                id="contact-topic"
                aria-label="Inquiry topic"
                value={inquiryTopic}
                onChange={(e) => setInquiryTopic(e.target.value)}
                className="glass-surface mt-2.5 w-full rounded-xl px-3 py-2 text-xs text-slate-950 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:bg-slate-900/80 dark:text-white"
              >
                <option value="Room Availability Inquiry">
                  Room Availability Inquiry
                </option>
                <option value="Schedule a Floor 1, 2 or 3 Tour">
                  Schedule a Floor 1, 2 or 3 Tour
                </option>
                <option value="Facilities & Maintenance Request">
                  Facilities & Maintenance Request
                </option>
                <option value="Dong Dok Campus Life Question">
                  Dong Dok Campus Life Question
                </option>
              </motion.select>

              <motion.textarea
                variants={cardItemVariants}
                id="contact-message"
                aria-label="Your message"
                rows={3}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={t.site.contact.messagePlaceholder}
                className="glass-surface mt-2.5 w-full rounded-xl px-3 py-2 text-xs text-slate-950 placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
              />
            </motion.div>

            <AnimatePresence>
              {formError ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-2.5 rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-900 dark:text-rose-200"
                >
                  {formError}
                </motion.div>
              ) : null}

              {submittedNotice ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-2.5 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-900 dark:text-emerald-200"
                >
                  {submittedNotice}
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="relative z-20 mt-3 flex justify-end">
              <button
                type="submit"
                className="relative z-20 flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.site.contact.sendBtn}</span>
              </button>
            </div>
          </motion.form>

          {/* Compact Footer */}
          <footer
            className="glass-surface relative z-20 mt-6 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[11px] text-slate-800 dark:text-slate-200"
            style={{ zIndex: 20 }}
          >
            <span className="font-display inline-flex items-center gap-2 font-bold text-slate-950 dark:text-white">
              <NuolLogo size="xs" />
              <span>{t.site.contact.footerBrand}</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate("hero")}
              className="relative z-20 cursor-pointer rounded-lg bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-900 transition hover:bg-cyan-500/25 dark:text-cyan-200"
            >
              {t.site.contact.backToTop}
            </button>
          </footer>
        </div>
      </section>
    </>
  );
}
