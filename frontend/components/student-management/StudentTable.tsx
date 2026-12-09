import { motion } from "framer-motion";
import {
  ArrowDownUp,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { ROOM_CATALOG } from "../../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import type { FloorNumber } from "../../types/dormitory";
import type {
  AccommodationStatus,
  Gender,
  LanguageCode,
  RolePermissions,
  SortDirection,
  StudentFilterState,
  StudentRecord,
  StudentSortField,
} from "../../types/student";
import { maskEmailAddress, maskPhoneNumber } from "../../utils/security";
import StudentAvatar from "./StudentAvatar";
import { MOTION_TIMING } from "../MotionPrimitives";

interface StudentTableProps {
  language: LanguageCode;
  permissions: RolePermissions;
  maskPII: boolean;
  loading: boolean;
  students: StudentRecord[];
  totalFilteredCount: number;
  filters: StudentFilterState;
  sortField: StudentSortField;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
  totalPages: number;
  onFilterChange: (patch: Partial<StudentFilterState>) => void;
  onResetFilters: () => void;
  onSort: (field: StudentSortField) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onViewStudent: (student: StudentRecord) => void;
  onEditStudent: (student: StudentRecord) => void;
  onTransferStudent: (student: StudentRecord) => void;
  onDeleteStudent: (student: StudentRecord) => void;
  onAddNew: () => void;
}

const STATUS_BADGE_MAP: Record<AccommodationStatus, string> = {
  staying:
    "bg-emerald-500/20 text-emerald-950 ring-1 ring-emerald-500/40 dark:text-emerald-200",
  pending:
    "bg-amber-500/20 text-amber-950 ring-1 ring-amber-500/40 dark:text-amber-200",
  checked_out:
    "bg-slate-500/20 text-slate-900 ring-1 ring-slate-500/35 dark:text-slate-300",
};

export default function StudentTable({
  language,
  permissions,
  maskPII,
  loading,
  students,
  totalFilteredCount,
  filters,
  sortField,
  sortDirection,
  page,
  pageSize,
  totalPages,
  onFilterChange,
  onResetFilters,
  onSort,
  onPageChange,
  onPageSizeChange,
  onViewStudent,
  onEditStudent,
  onTransferStudent,
  onDeleteStudent,
  onAddNew,
}: StudentTableProps) {
  const t = TRANSLATIONS[language];

  const availableRoomFilterOptions = ROOM_CATALOG.filter(
    (r) => !r.isCommon && (filters.floor === "all" || r.floor === filters.floor)
  );

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.floor !== "all" ||
    filters.roomNumber !== "all" ||
    filters.gender !== "all" ||
    filters.status !== "all";

  const renderSortIcon = (field: StudentSortField) => {
    const active = sortField === field;
    return (
      <ArrowDownUp
        className={`h-3 w-3 transition ${
          active
            ? "text-amber-600 dark:text-amber-300"
            : "opacity-45 group-hover:opacity-80"
        } ${active && sortDirection === "desc" ? "rotate-180" : ""}`}
      />
    );
  };

  return (
    <div className="glass-surface-strong rounded-2xl p-4 sm:p-5">
      {/* Toolbar: Search + Filters */}
      <div className="flex flex-col gap-3 border-b border-slate-900/10 pb-4 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-700 dark:text-amber-300" />
            <h3 className="text-sm font-extrabold text-slate-950 sm:text-base dark:text-white">
              {t.dashboard.viewSectionTitle}
            </h3>
          </div>

          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            {interpolate(t.filters.resultsCount, {
              shown: students.length,
              total: totalFilteredCount,
            })}
          </span>
        </div>

        <div className="grid gap-2 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              placeholder={t.filters.searchPlaceholder}
              aria-label={t.filters.searchPlaceholder}
              className="glass-surface w-full rounded-xl py-2 pr-3 pl-8 text-xs text-slate-950 placeholder:text-slate-600 focus:ring-2 focus:ring-amber-500/80 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
            />
          </div>

          {/* Floor Filter */}
          <select
            aria-label={t.filters.floorAll}
            value={filters.floor}
            onChange={(e) =>
              onFilterChange({
                floor:
                  e.target.value === "all"
                    ? "all"
                    : (Number(e.target.value) as FloorNumber),
              })
            }
            className="glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500/80 focus:outline-none md:col-span-2 dark:bg-slate-900/75 dark:text-white"
          >
            <option value="all">{t.filters.floorAll}</option>
            <option value={1}>{t.filters.floorPrefix} 1 (101–120)</option>
            <option value={2}>{t.filters.floorPrefix} 2 (201–220)</option>
            <option value={3}>{t.filters.floorPrefix} 3 (301–320)</option>
          </select>

          {/* Room Filter */}
          <select
            aria-label={t.filters.roomAll}
            value={filters.roomNumber}
            onChange={(e) => onFilterChange({ roomNumber: e.target.value })}
            className="glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500/80 focus:outline-none md:col-span-2 dark:bg-slate-900/75 dark:text-white"
          >
            <option value="all">{t.filters.roomAll}</option>
            {availableRoomFilterOptions.map((room) => (
              <option key={room.code} value={room.code}>
                {t.table.roomLabel} {room.code}
              </option>
            ))}
          </select>

          {/* Gender Filter */}
          <select
            aria-label={t.filters.genderAll}
            value={filters.gender}
            onChange={(e) =>
              onFilterChange({
                gender: e.target.value as "all" | Gender,
              })
            }
            className="glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500/80 focus:outline-none md:col-span-2 dark:bg-slate-900/75 dark:text-white"
          >
            <option value="all">{t.filters.genderAll}</option>
            <option value="male">{t.enums.gender.male}</option>
            <option value="female">{t.enums.gender.female}</option>
            <option value="other">{t.enums.gender.other}</option>
          </select>

          {/* Status Filter */}
          <select
            aria-label={t.filters.statusAll}
            value={filters.status}
            onChange={(e) =>
              onFilterChange({
                status: e.target.value as "all" | AccommodationStatus,
              })
            }
            className="glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500/80 focus:outline-none md:col-span-2 dark:bg-slate-900/75 dark:text-white"
          >
            <option value="all">{t.filters.statusAll}</option>
            <option value="staying">{t.enums.status.staying}</option>
            <option value="pending">{t.enums.status.pending}</option>
            <option value="checked_out">{t.enums.status.checked_out}</option>
          </select>
        </div>

        {hasActiveFilters ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-900 transition hover:bg-amber-500/25 dark:text-amber-200"
            >
              <FilterX className="h-3 w-3" />
              <span>{t.filters.clearFilters}</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-amber-600 dark:text-amber-300" />
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t.dashboard.loadingText}
          </p>
        </div>
      ) : students.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-950 dark:text-white">
              {t.table.emptyTitle}
            </h4>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              {t.table.emptySubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {t.filters.clearFilters}
              </button>
            ) : null}
            {permissions.canCreate ? (
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.table.addFirstBtn}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          {/* Responsive Table */}
          <div className="mt-3 overflow-x-auto rounded-xl">
            <table className="w-full min-w-[960px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-900/15 text-[11px] font-extrabold whitespace-nowrap text-slate-800 dark:border-white/15 dark:text-slate-200">
                  <th className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSort("studentId")}
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      <span>{t.table.studentId}</span>
                      {renderSortIcon("studentId")}
                    </button>
                  </th>
                  <th className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSort("fullName")}
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      <span>{t.table.studentName}</span>
                      {renderSortIcon("fullName")}
                    </button>
                  </th>
                  <th className="px-2.5 py-2.5">{t.table.academic}</th>
                  <th className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSort("roomNumber")}
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      <span>{t.table.dormAssignment}</span>
                      {renderSortIcon("roomNumber")}
                    </button>
                  </th>
                  <th className="px-2.5 py-2.5">{t.table.contact}</th>
                  <th className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSort("checkInDate")}
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      <span>{t.table.dates}</span>
                      {renderSortIcon("checkInDate")}
                    </button>
                  </th>
                  <th className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSort("accommodationStatus")}
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      <span>{t.table.status}</span>
                      {renderSortIcon("accommodationStatus")}
                    </button>
                  </th>
                  <th className="px-2.5 py-2.5 text-right">{t.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {students.map((student, rowIdx) => {
                  const displayPhone = maskPII
                    ? maskPhoneNumber(student.phoneNumber)
                    : student.phoneNumber;
                  const displayEmail = maskPII
                    ? maskEmailAddress(student.email)
                    : student.email;

                  return (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: Math.min(rowIdx * 0.045, 0.42),
                        duration: 0.35,
                        ease: MOTION_TIMING.ease,
                      }}
                      onClick={() => onViewStudent(student)}
                      className="cursor-pointer transition-colors hover:bg-amber-500/10 dark:hover:bg-amber-400/10"
                    >
                      <td className="px-2.5 py-3 align-middle">
                        <div className="font-display font-bold whitespace-nowrap text-slate-950 dark:text-amber-200">
                          {student.studentId}
                        </div>
                        {student.isDemoData ? (
                          <span className="mt-0.5 inline-block rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-amber-900 dark:text-amber-200">
                            {t.dashboard.demoDataBadge}
                          </span>
                        ) : null}
                      </td>

                      <td className="px-2.5 py-3 align-middle">
                        <div className="flex items-center gap-2">
                          <StudentAvatar
                            src={student.profilePhoto}
                            name={student.fullName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="max-w-[150px] truncate font-bold text-slate-950 dark:text-white">
                              {student.fullName}
                            </div>
                            <div className="max-w-[150px] truncate text-[11px] text-slate-700 dark:text-slate-300">
                              {t.enums.gender[student.gender]} •{" "}
                              {student.nationality}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-2.5 py-3 align-middle">
                        <div className="max-w-[150px] truncate font-semibold text-slate-900 dark:text-slate-100">
                          {student.major}
                        </div>
                        <div className="max-w-[150px] truncate text-[11px] text-slate-700 dark:text-slate-300">
                          {student.faculty} •{" "}
                          {student.academicYear === 6
                            ? t.form.graduateYear
                            : `${t.form.yearPrefix} ${student.academicYear}`}
                        </div>
                      </td>

                      <td className="px-2.5 py-3 align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2 py-0.5 font-bold whitespace-nowrap text-cyan-950 dark:text-cyan-200">
                          <span>
                            {t.table.floorLabel} {student.floor} •{" "}
                            {t.table.roomLabel} {student.roomNumber}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {t.table.bedLabel} {student.bedNumber}
                        </div>
                      </td>

                      <td className="px-2.5 py-3 align-middle">
                        <div className="font-semibold whitespace-nowrap text-slate-900 dark:text-slate-100">
                          {displayPhone}
                        </div>
                        <div className="max-w-[145px] truncate text-[11px] text-slate-700 dark:text-slate-300">
                          {displayEmail}
                        </div>
                      </td>

                      <td className="px-2.5 py-3 align-middle text-[11px] whitespace-nowrap text-slate-800 dark:text-slate-200">
                        <div className="font-semibold">
                          {student.checkInDate}
                        </div>
                        <div className="opacity-75">
                          → {student.expectedCheckOutDate}
                        </div>
                      </td>

                      <td className="px-2.5 py-3 align-middle">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                            STATUS_BADGE_MAP[student.accommodationStatus]
                          }`}
                        >
                          {t.enums.status[student.accommodationStatus]}
                        </span>
                      </td>

                      <td
                        className="px-2.5 py-3 text-right align-middle whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onViewStudent(student)}
                            title={t.table.viewBtn}
                            aria-label={`${t.table.viewBtn} ${student.fullName}`}
                            className="glass-surface cursor-pointer rounded-lg p-1.5 text-cyan-800 transition hover:bg-cyan-500/20 dark:text-cyan-300"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={!permissions.canEdit}
                            onClick={() => onEditStudent(student)}
                            title={
                              permissions.canEdit
                                ? t.table.editBtn
                                : t.dashboard.adminOnlyHint
                            }
                            aria-label={`${t.table.editBtn} ${student.fullName}`}
                            className="glass-surface cursor-pointer rounded-lg p-1.5 text-amber-800 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-35 dark:text-amber-300"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={!permissions.canTransfer}
                            onClick={() => onTransferStudent(student)}
                            title={
                              permissions.canTransfer
                                ? t.table.transferBtn
                                : t.dashboard.adminOnlyHint
                            }
                            aria-label={`${t.table.transferBtn} ${student.fullName}`}
                            className="glass-surface cursor-pointer rounded-lg p-1.5 text-indigo-800 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-35 dark:text-indigo-300"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={!permissions.canDelete}
                            onClick={() => onDeleteStudent(student)}
                            title={
                              permissions.canDelete
                                ? t.table.deleteBtn
                                : t.dashboard.adminOnlyHint
                            }
                            aria-label={`${t.table.deleteBtn} ${student.fullName}`}
                            className="glass-surface cursor-pointer rounded-lg p-1.5 text-rose-700 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-35 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-3 text-xs dark:border-white/10">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
              <span className="text-[11px] font-semibold">
                {t.table.rowsPerPage}:
              </span>
              <select
                aria-label={t.table.rowsPerPage}
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="glass-surface rounded-lg px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none dark:bg-slate-900/80 dark:text-white"
              >
                {[5, 8, 12, 20].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {interpolate(t.table.pageOf, { page, totalPages })}
              </span>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label={t.table.prev}
                className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-900 transition hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-40 dark:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{t.table.prev}</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label={t.table.next}
                className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-900 transition hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-40 dark:text-white"
              >
                <span>{t.table.next}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
