import {
  ArrowLeftRight,
  BedDouble,
  Building2,
  Calendar,
  Eye,
  GraduationCap,
  Lock,
  Mail,
  Pencil,
  Phone,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { getRoomCatalogByCode } from "../../data/roomInventory";
import { TRANSLATIONS } from "../../i18n/translations";
import type { CameraPresetId, FloorNumber } from "../../types/dormitory";
import type {
  LanguageCode,
  RolePermissions,
  StudentRecord,
} from "../../types/student";
import {
  maskDateOfBirth,
  maskEmailAddress,
  maskPhoneNumber,
} from "../../utils/security";
import StudentAvatar from "./StudentAvatar";

interface StudentProfileProps {
  student: StudentRecord;
  language: LanguageCode;
  permissions: RolePermissions;
  maskPII: boolean;
  onEdit: (student: StudentRecord) => void;
  onTransfer: (student: StudentRecord) => void;
  onDelete: (student: StudentRecord) => void;
  onFocusRoomIn3D?: (floor: FloorNumber, preset: CameraPresetId) => void;
}

export default function StudentProfile({
  student,
  language,
  permissions,
  maskPII,
  onEdit,
  onTransfer,
  onDelete,
  onFocusRoomIn3D,
}: StudentProfileProps) {
  const t = TRANSLATIONS[language];
  const roomMeta = getRoomCatalogByCode(student.roomNumber);

  const dobDisplay = maskPII
    ? maskDateOfBirth(student.dateOfBirth)
    : student.dateOfBirth;
  const phoneDisplay = maskPII
    ? maskPhoneNumber(student.phoneNumber)
    : student.phoneNumber;
  const emailDisplay = maskPII
    ? maskEmailAddress(student.email)
    : student.email;

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="glass-surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <StudentAvatar
            src={student.profilePhoto}
            name={student.fullName}
            size="lg"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-display rounded-lg bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-950 dark:text-amber-200">
                {student.studentId}
              </span>
              {student.isDemoData ? (
                <span className="rounded-lg bg-slate-900/10 px-2 py-0.5 text-[10px] font-bold text-slate-800 dark:bg-white/10 dark:text-slate-200">
                  {t.dashboard.demoDataBadge}
                </span>
              ) : null}
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  student.accommodationStatus === "staying"
                    ? "bg-emerald-500/20 text-emerald-950 dark:text-emerald-200"
                    : student.accommodationStatus === "pending"
                      ? "bg-amber-500/20 text-amber-950 dark:text-amber-200"
                      : "bg-slate-500/20 text-slate-800 dark:text-slate-300"
                }`}
              >
                {t.enums.status[student.accommodationStatus]}
              </span>
            </div>

            <h3 className="mt-1.5 text-lg font-extrabold text-slate-950 dark:text-white">
              {student.fullName}
            </h3>
            <p className="text-xs font-semibold text-cyan-800 dark:text-cyan-300">
              {student.major} • {student.faculty}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {onFocusRoomIn3D ? (
            <button
              type="button"
              onClick={() =>
                onFocusRoomIn3D(
                  student.floor,
                  student.roomNumber === "205" ? "room" : "floors"
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.profile.viewIn3DBtn}</span>
            </button>
          ) : null}

          <button
            type="button"
            disabled={!permissions.canEdit}
            onClick={() => onEdit(student)}
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-amber-200"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{t.profile.editBtn}</span>
          </button>

          <button
            type="button"
            disabled={!permissions.canTransfer}
            onClick={() => onTransfer(student)}
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-indigo-900 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-indigo-200"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{t.profile.transferBtn}</span>
          </button>

          <button
            type="button"
            disabled={!permissions.canDelete}
            onClick={() => onDelete(student)}
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-800 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.profile.deleteBtn}</span>
          </button>
        </div>
      </div>

      {maskPII ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-950 dark:text-amber-200">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>{t.dashboard.piiMaskedHint}</span>
        </div>
      ) : null}

      {/* Three Information Panels */}
      <div className="grid gap-3 md:grid-cols-3">
        {/* Personal Info */}
        <div className="glass-surface rounded-2xl p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
            <User className="h-4 w-4" />
            <span>{t.profile.personalInfo}</span>
          </div>
          <dl className="space-y-2 text-xs">
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.gender} / {t.form.nationality}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {t.enums.gender[student.gender]} • {student.nationality}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.dateOfBirth}
              </dt>
              <dd className="flex items-center gap-1 font-semibold text-slate-950 dark:text-white">
                <Calendar className="h-3 w-3 opacity-70" />
                <span>{dobDisplay}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.phoneNumber}
              </dt>
              <dd className="flex items-center gap-1 font-semibold text-slate-950 dark:text-white">
                <Phone className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
                <span>{phoneDisplay}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.email}
              </dt>
              <dd className="flex items-center gap-1 truncate font-semibold text-slate-950 dark:text-white">
                <Mail className="h-3 w-3 shrink-0 text-amber-700 dark:text-amber-300" />
                <span className="truncate">{emailDisplay}</span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Academic Info */}
        <div className="glass-surface rounded-2xl p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
            <GraduationCap className="h-4 w-4" />
            <span>{t.profile.academicInfo}</span>
          </div>
          <dl className="space-y-2 text-xs">
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.university}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {student.university}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.faculty}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {student.faculty}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.major} • {t.form.academicYear}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {student.major} (
                {student.academicYear === 6
                  ? t.form.graduateYear
                  : `${t.form.yearPrefix} ${student.academicYear}`}
                )
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.scholarshipStatus}
              </dt>
              <dd className="mt-0.5 inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-950 dark:text-amber-200">
                <Shield className="h-3 w-3" />
                <span>{t.enums.scholarship[student.scholarshipStatus]}</span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Dormitory Assignment */}
        <div className="glass-surface rounded-2xl p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
            <Building2 className="h-4 w-4" />
            <span>{t.profile.dormitoryInfo}</span>
          </div>
          <dl className="space-y-2 text-xs">
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.building}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {student.building}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.floor} / {t.form.roomNumber} / {t.form.bedNumber}
              </dt>
              <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-bold text-cyan-900 dark:text-cyan-200">
                <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2 py-0.5">
                  <BedDouble className="h-3 w-3" />
                  <span>
                    {t.table.floorLabel} {student.floor} • {t.table.roomLabel}{" "}
                    {student.roomNumber} • {t.table.bedLabel}{" "}
                    {student.bedNumber}
                  </span>
                </span>
              </dd>
              {roomMeta ? (
                <div className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {roomMeta.name} ({roomMeta.positionLabel})
                </div>
              ) : null}
            </div>
            <div>
              <dt className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {t.form.checkInDate} → {t.form.expectedCheckOutDate}
              </dt>
              <dd className="font-semibold text-slate-950 dark:text-white">
                {student.checkInDate} → {student.expectedCheckOutDate}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
