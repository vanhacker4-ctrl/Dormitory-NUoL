import { NAV_ITEMS } from "../data/dormitoryData";
import { TRANSLATIONS } from "../i18n/translations";
import { useStudentStore } from "../store/useStudentStore";

interface ScrollProgressRailProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export default function ScrollProgressRail({
  activeSection,
  onNavigate,
}: ScrollProgressRailProps) {
  const language = useStudentStore((s) => s.language);
  const t = TRANSLATIONS[language];

  const getLocalizedLabel = (id: string, fallback: string) => {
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

  return (
    <aside
      aria-label="Page section index"
      className="fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex"
      style={{ zIndex: 20 }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeSection === item.id;
        const label = getLocalizedLabel(item.id, item.label);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            title={label}
            className="group relative z-20 flex cursor-pointer items-center gap-2 focus:outline-none"
          >
            <span
              className={`glass-surface rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all ${
                isActive
                  ? "translate-x-0 opacity-100 text-cyan-800 dark:text-cyan-200"
                  : "pointer-events-none translate-x-2 opacity-0 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100 text-slate-800 dark:text-slate-100"
              }`}
            >
              {label}
            </span>
            <span
              className={`block rounded-full transition-all ${
                isActive
                  ? "h-3 w-3 bg-cyan-500 ring-4 ring-cyan-400/30 dark:bg-cyan-300"
                  : "h-2 w-2 bg-slate-500/60 group-hover:bg-cyan-400 dark:bg-slate-400/60"
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
