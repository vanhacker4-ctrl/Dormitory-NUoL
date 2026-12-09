import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  BedDouble,
  Building2,
  GraduationCap,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  BUILDINGS,
  computeRoomOccupancies,
  getRoomsByFloor,
} from "../../data/roomInventory";
import { TRANSLATIONS, interpolate } from "../../i18n/translations";
import { createStudentValidationSchema } from "../../schemas/studentSchema";
import type { FloorNumber } from "../../types/dormitory";
import type {
  AcademicYear,
  LanguageCode,
  StudentFormValues,
  StudentRecord,
} from "../../types/student";
import { processProfilePhotoFile } from "../../utils/security";
import {
  MOTION_TIMING,
  VIEWPORT_CONFIG,
  cardItemVariants,
} from "../MotionPrimitives";
import StudentAvatar from "./StudentAvatar";

interface StudentFormProps {
  language: LanguageCode;
  mode?: "admin" | "self_register";
  existingStudents: StudentRecord[];
  editingStudent?: StudentRecord | null;
  prefillRoom?: {
    floor: FloorNumber;
    roomNumber: string;
    bedNumber: 1 | 2 | 3;
  } | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (values: StudentFormValues) => Promise<void> | void;
  onCancel?: () => void;
}

function getDefaultCheckIn(): string {
  return "2026-09-01";
}

function getDefaultCheckOut(): string {
  return "2027-06-30";
}

function buildInitialValues(
  editingStudent: StudentRecord | null | undefined,
  existingStudents: StudentRecord[],
  prefillRoom?: { floor: FloorNumber; roomNumber: string; bedNumber: 1 | 2 | 3 } | null,
  mode: "admin" | "self_register" = "admin"
): StudentFormValues {
  if (editingStudent) {
    return {
      studentId: editingStudent.studentId,
      fullName: editingStudent.fullName,
      gender: editingStudent.gender,
      dateOfBirth: editingStudent.dateOfBirth,
      nationality: editingStudent.nationality,
      phoneNumber: editingStudent.phoneNumber,
      email: editingStudent.email,
      profilePhoto: editingStudent.profilePhoto,
      university: editingStudent.university,
      faculty: editingStudent.faculty,
      major: editingStudent.major,
      academicYear: editingStudent.academicYear,
      scholarshipStatus: editingStudent.scholarshipStatus,
      building: editingStudent.building,
      floor: editingStudent.floor,
      roomNumber: editingStudent.roomNumber,
      bedNumber: editingStudent.bedNumber,
      checkInDate: editingStudent.checkInDate,
      expectedCheckOutDate: editingStudent.expectedCheckOutDate,
      accommodationStatus: editingStudent.accommodationStatus,
    };
  }

  const occupancies = computeRoomOccupancies(existingStudents);
  const preferredRoom = prefillRoom
    ? occupancies.find((r) => r.code === prefillRoom.roomNumber)
    : occupancies.find((r) => !r.isCommon && r.freeBeds > 0);

  const fallbackFloor: FloorNumber = prefillRoom?.floor ?? preferredRoom?.floor ?? 1;
  const fallbackRoom =
    prefillRoom?.roomNumber ??
    preferredRoom?.code ??
    getRoomsByFloor(fallbackFloor)[0]?.code ??
    "102";
  const firstFreeBed =
    prefillRoom?.bedNumber ??
    preferredRoom?.bedSlots.find((b) => !b.occupied)?.bedNumber ??
    1;

  return {
    studentId: "",
    fullName: "",
    gender: "male",
    dateOfBirth: "2005-01-15",
    nationality: "Cambodian",
    phoneNumber: "",
    email: "",
    profilePhoto: "",
    university: "National University of Laos (NUOL)",
    faculty: "",
    major: "",
    academicYear: 1,
    scholarshipStatus: "full",
    building: BUILDINGS[0],
    floor: fallbackFloor,
    roomNumber: fallbackRoom,
    bedNumber: firstFreeBed,
    checkInDate: getDefaultCheckIn(),
    expectedCheckOutDate: getDefaultCheckOut(),
    accommodationStatus: mode === "self_register" ? "pending" : "staying",
  };
}

export default function StudentForm({
  language,
  mode = "admin",
  existingStudents,
  editingStudent,
  prefillRoom,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: StudentFormProps) {
  const t = TRANSLATIONS[language];
  const isSelfRegister = mode === "self_register";
  const [photoError, setPhotoError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      createStudentValidationSchema({
        messages: t.validation,
        existingStudents,
        editingRecordId: editingStudent?.id,
      }),
    [t.validation, existingStudents, editingStudent?.id]
  );

  const initialValues = useMemo(
    () => buildInitialValues(editingStudent, existingStudents, prefillRoom, mode),
    [editingStudent, existingStudents, prefillRoom, mode]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
    mode: "onBlur",
  });

  useEffect(() => {
    reset(buildInitialValues(editingStudent, existingStudents, prefillRoom, mode));
  }, [editingStudent, prefillRoom, mode, reset]);

  const watchedFloor = watch("floor");
  const watchedRoomNumber = watch("roomNumber");
  const watchedBedNumber = watch("bedNumber");
  const watchedPhoto = watch("profilePhoto");
  const watchedFullName = watch("fullName");
  const watchedStatus = watch("accommodationStatus");

  // Recompute room occupancies excluding the student currently being edited
  const studentsExcludingSelf = useMemo(
    () => existingStudents.filter((s) => s.id !== editingStudent?.id),
    [existingStudents, editingStudent?.id]
  );

  const roomOccupancies = useMemo(
    () => computeRoomOccupancies(studentsExcludingSelf),
    [studentsExcludingSelf]
  );

  const floorRooms = useMemo(
    () => roomOccupancies.filter((r) => !r.isCommon && r.floor === watchedFloor),
    [roomOccupancies, watchedFloor]
  );

  const selectedRoomSummary = useMemo(
    () =>
      roomOccupancies.find((r) => r.code === watchedRoomNumber) ??
      floorRooms[0],
    [roomOccupancies, watchedRoomNumber, floorRooms]
  );

  // Keep roomNumber & bedNumber synchronized when user switches floor
  const handleFloorChange = (newFloor: FloorNumber) => {
    setValue("floor", newFloor, { shouldValidate: true });
    const roomsOnFloor = roomOccupancies.filter(
      (r) => !r.isCommon && r.floor === newFloor
    );
    const firstAvailable =
      roomsOnFloor.find((r) => r.freeBeds > 0) ?? roomsOnFloor[0];
    if (firstAvailable) {
      setValue("roomNumber", firstAvailable.code, { shouldValidate: true });
      const freeSlot = firstAvailable.bedSlots.find((b) => !b.occupied);
      setValue("bedNumber", freeSlot?.bedNumber ?? 1, {
        shouldValidate: true,
      });
    }
  };

  const handleRoomChange = (newRoomCode: string) => {
    setValue("roomNumber", newRoomCode, { shouldValidate: true });
    const summary = roomOccupancies.find((r) => r.code === newRoomCode);
    if (summary) {
      const freeSlot = summary.bedSlots.find((b) => !b.occupied);
      const safeBed = freeSlot?.bedNumber ?? 1;
      setValue("bedNumber", safeBed, { shouldValidate: true });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await processProfilePhotoFile(file, {
        invalidType: t.validation.photoInvalidType,
        tooLarge: t.validation.photoTooLarge,
      });
      setValue("profilePhoto", dataUrl, { shouldDirty: true });
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : t.validation.photoInvalidType
      );
    }
  };

  const isEditing = Boolean(editingStudent);
  const inputBaseClass =
    "glass-surface w-full rounded-xl px-3 py-2 text-xs text-slate-950 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-500/80 dark:focus:ring-amber-400 focus:outline-none dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-400";
  const labelClass =
    "mb-1 block text-[11px] font-bold text-slate-800 dark:text-slate-200";
  const errorClass =
    "mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300";

  return (
    <motion.form
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.1, delayChildren: 0.04 },
        },
      }}
      onSubmit={handleSubmit(async (data) => {
        await onSubmit(data);
      })}
      noValidate
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 pb-3.5 dark:border-white/10">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:text-amber-200">
            <User className="h-3 w-3" />
            <span>
              {isSelfRegister
                ? t.studentPortal.badge
                : isEditing
                  ? t.form.editTitle
                  : t.form.addTitle}
            </span>
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-slate-950 dark:text-white">
            {isSelfRegister
              ? t.studentPortal.title
              : isEditing
                ? t.form.editTitle
                : t.form.addTitle}
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            {isSelfRegister
              ? t.studentPortal.subtitle
              : isEditing
                ? t.form.editSubtitle
                : t.form.addSubtitle}
          </p>
        </div>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.form.cancel}
            className="glass-surface cursor-pointer rounded-xl p-2 text-slate-800 transition hover:bg-rose-500/20 dark:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs font-semibold text-rose-900 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      {/* Section 1: Personal Information */}
      <motion.div
        variants={cardItemVariants}
        className="glass-surface rounded-2xl p-4"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
          <User className="h-4 w-4" />
          <span>{t.form.personalSection}</span>
        </div>

        {/* Profile Photo Picker */}
        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-900/10 bg-white/30 p-3 dark:border-white/10 dark:bg-slate-950/35">
          <StudentAvatar
            src={watchedPhoto}
            name={watchedFullName || "NUOL"}
            size="lg"
          />
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {t.form.profilePhoto}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1.5 text-[11px] font-bold text-amber-950 ring-1 ring-amber-600/35 transition hover:bg-amber-500/30 dark:text-amber-200 dark:ring-amber-400/40">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{t.form.uploadPhoto}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {watchedPhoto ? (
                <button
                  type="button"
                  onClick={() => setValue("profilePhoto", "")}
                  className="glass-surface inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-rose-800 hover:bg-rose-500/15 dark:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{t.form.removePhoto}</span>
                </button>
              ) : null}
            </div>
            <p className="text-[10px] text-slate-600 dark:text-slate-400">
              {t.form.photoHint}
            </p>
            {photoError ? <p className={errorClass}>{photoError}</p> : null}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="studentId" className={labelClass}>
              {t.form.studentId} *
            </label>
            <input
              id="studentId"
              type="text"
              placeholder={t.form.studentIdPlaceholder}
              {...register("studentId")}
              className={inputBaseClass}
            />
            {errors.studentId ? (
              <p className={errorClass}>{errors.studentId.message}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label htmlFor="fullName" className={labelClass}>
              {t.form.fullName} *
            </label>
            <input
              id="fullName"
              type="text"
              placeholder={t.form.fullNamePlaceholder}
              {...register("fullName")}
              className={inputBaseClass}
            />
            {errors.fullName ? (
              <p className={errorClass}>{errors.fullName.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="gender" className={labelClass}>
              {t.form.gender} *
            </label>
            <select id="gender" {...register("gender")} className={inputBaseClass}>
              <option value="male">{t.enums.gender.male}</option>
              <option value="female">{t.enums.gender.female}</option>
              <option value="other">{t.enums.gender.other}</option>
            </select>
            {errors.gender ? (
              <p className={errorClass}>{errors.gender.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="dateOfBirth" className={labelClass}>
              {t.form.dateOfBirth} *
            </label>
            <input
              id="dateOfBirth"
              type="date"
              {...register("dateOfBirth")}
              className={inputBaseClass}
            />
            {errors.dateOfBirth ? (
              <p className={errorClass}>{errors.dateOfBirth.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="nationality" className={labelClass}>
              {t.form.nationality} *
            </label>
            <input
              id="nationality"
              type="text"
              placeholder={t.form.nationalityPlaceholder}
              {...register("nationality")}
              className={inputBaseClass}
            />
            {errors.nationality ? (
              <p className={errorClass}>{errors.nationality.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="phoneNumber" className={labelClass}>
              {t.form.phoneNumber} *
            </label>
            <input
              id="phoneNumber"
              type="tel"
              placeholder={t.form.phonePlaceholder}
              {...register("phoneNumber")}
              className={inputBaseClass}
            />
            {errors.phoneNumber ? (
              <p className={errorClass}>{errors.phoneNumber.message}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="email" className={labelClass}>
              {t.form.email} *
            </label>
            <input
              id="email"
              type="email"
              placeholder={t.form.emailPlaceholder}
              {...register("email")}
              className={inputBaseClass}
            />
            {errors.email ? (
              <p className={errorClass}>{errors.email.message}</p>
            ) : null}
          </div>
        </div>
      </motion.div>

      {/* Section 2: Academic Information */}
      <motion.div
        variants={cardItemVariants}
        className="glass-surface rounded-2xl p-4"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
          <GraduationCap className="h-4 w-4" />
          <span>{t.form.academicSection}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="university" className={labelClass}>
              {t.form.university} *
            </label>
            <input
              id="university"
              type="text"
              placeholder={t.form.universityPlaceholder}
              {...register("university")}
              className={inputBaseClass}
            />
            {errors.university ? (
              <p className={errorClass}>{errors.university.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="faculty" className={labelClass}>
              {t.form.faculty} *
            </label>
            <input
              id="faculty"
              type="text"
              placeholder={t.form.facultyPlaceholder}
              {...register("faculty")}
              className={inputBaseClass}
            />
            {errors.faculty ? (
              <p className={errorClass}>{errors.faculty.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="major" className={labelClass}>
              {t.form.major} *
            </label>
            <input
              id="major"
              type="text"
              placeholder={t.form.majorPlaceholder}
              {...register("major")}
              className={inputBaseClass}
            />
            {errors.major ? (
              <p className={errorClass}>{errors.major.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="academicYear" className={labelClass}>
              {t.form.academicYear} *
            </label>
            <select
              id="academicYear"
              value={watch("academicYear")}
              onChange={(e) =>
                setValue("academicYear", Number(e.target.value) as AcademicYear, {
                  shouldValidate: true,
                })
              }
              className={inputBaseClass}
            >
              {[1, 2, 3, 4, 5].map((y) => (
                <option key={y} value={y}>
                  {t.form.yearPrefix} {y}
                </option>
              ))}
              <option value={6}>{t.form.graduateYear}</option>
            </select>
            {errors.academicYear ? (
              <p className={errorClass}>{errors.academicYear.message}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label htmlFor="scholarshipStatus" className={labelClass}>
              {t.form.scholarshipStatus} *
            </label>
            <select
              id="scholarshipStatus"
              {...register("scholarshipStatus")}
              className={inputBaseClass}
            >
              <option value="full">{t.enums.scholarship.full}</option>
              <option value="partial">{t.enums.scholarship.partial}</option>
              {editingStudent?.scholarshipStatus === "self_funded" ? (
                <option value="self_funded">
                  {t.enums.scholarship.self_funded}
                </option>
              ) : null}
            </select>
            {errors.scholarshipStatus ? (
              <p className={errorClass}>{errors.scholarshipStatus.message}</p>
            ) : null}
          </div>
        </div>
      </motion.div>

      {/* Section 3: Dormitory Information */}
      <motion.div
        variants={cardItemVariants}
        className="glass-surface rounded-2xl p-4"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-900 dark:text-amber-300">
            <Building2 className="h-4 w-4" />
            <span>{t.form.dormitorySection}</span>
          </div>
          {selectedRoomSummary ? (
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-900 dark:text-cyan-200">
              {interpolate(t.form.roomCapacityInfo, {
                occupied: selectedRoomSummary.occupiedBeds,
                capacity: selectedRoomSummary.bedCapacity,
              })}
            </span>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="building" className={labelClass}>
              {t.form.building} *
            </label>
            <select
              id="building"
              {...register("building")}
              className={inputBaseClass}
            >
              {BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {errors.building ? (
              <p className={errorClass}>{errors.building.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="floor" className={labelClass}>
              {t.form.floor} *
            </label>
            <select
              id="floor"
              value={watchedFloor}
              onChange={(e) =>
                handleFloorChange(Number(e.target.value) as FloorNumber)
              }
              className={inputBaseClass}
            >
              {([1, 2, 3] as FloorNumber[]).map((fl) => (
                <option key={fl} value={fl}>
                  {t.filters.floorPrefix} {fl} ({fl}01–{fl}20)
                </option>
              ))}
            </select>
            {errors.floor ? (
              <p className={errorClass}>{errors.floor.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="roomNumber" className={labelClass}>
              {t.form.roomNumber} *
            </label>
            <select
              id="roomNumber"
              value={watchedRoomNumber}
              onChange={(e) => handleRoomChange(e.target.value)}
              className={inputBaseClass}
            >
              {floorRooms.map((room) => {
                const isRoomFull =
                  room.freeBeds === 0 && watchedStatus !== "checked_out";
                return (
                  <option
                    key={room.code}
                    value={room.code}
                    disabled={isRoomFull}
                  >
                    {room.code} — {room.occupiedBeds}/{room.bedCapacity} (
                    {room.freeBeds > 0
                      ? interpolate(t.roomIntegration.freeBedsLabel, {
                          free: room.freeBeds,
                          capacity: room.bedCapacity,
                        })
                      : t.roomIntegration.roomStatusFull}
                    )
                  </option>
                );
              })}
            </select>
            {errors.roomNumber ? (
              <p className={errorClass}>{errors.roomNumber.message}</p>
            ) : null}
          </div>

          {/* Interactive Bed Picker */}
          <div className="sm:col-span-2 lg:col-span-3">
            <div className={labelClass}>{t.form.bedNumber} *</div>
            <div className="grid gap-2 sm:grid-cols-3">
              {(selectedRoomSummary?.bedSlots ?? []).map((slot) => {
                const isSelected = watchedBedNumber === slot.bedNumber;
                const isOccupiedByOther =
                  slot.occupied && watchedStatus !== "checked_out";
                const isOriginalSelfBed =
                  editingStudent?.roomNumber === selectedRoomSummary?.code &&
                  editingStudent?.bedNumber === slot.bedNumber;

                return (
                  <button
                    key={slot.bedNumber}
                    type="button"
                    disabled={isOccupiedByOther}
                    onClick={() =>
                      setValue("bedNumber", slot.bedNumber, {
                        shouldValidate: true,
                      })
                    }
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      isOccupiedByOther
                        ? "cursor-not-allowed border-rose-500/30 bg-rose-500/10 text-rose-800 opacity-75 dark:text-rose-200"
                        : isSelected
                          ? "border-amber-500 bg-amber-500/20 font-bold text-slate-950 ring-2 ring-amber-500/50 dark:border-amber-400 dark:text-white dark:ring-amber-400/50"
                          : "glass-surface border-emerald-500/30 text-slate-900 hover:bg-emerald-500/10 dark:text-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-bold">
                      <BedDouble className="h-3.5 w-3.5" />
                      <span>
                        {t.table.bedLabel} {slot.bedNumber}
                      </span>
                    </span>
                    <span className="truncate text-[10px] font-semibold">
                      {isOccupiedByOther
                        ? isSelfRegister
                          ? t.form.bedOccupiedTag
                          : `${t.form.bedOccupiedTag} (${slot.occupant?.studentId})`
                        : isOriginalSelfBed
                          ? t.form.bedCurrentTag
                          : t.form.bedFreeTag}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectedRoomSummary &&
            selectedRoomSummary.freeBeds === 0 &&
            watchedStatus !== "checked_out" ? (
              <p className={errorClass}>
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{t.form.roomFullWarning}</span>
              </p>
            ) : null}
            {errors.bedNumber ? (
              <p className={errorClass}>{errors.bedNumber.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkInDate" className={labelClass}>
              {t.form.checkInDate} *
            </label>
            <input
              id="checkInDate"
              type="date"
              {...register("checkInDate")}
              className={inputBaseClass}
            />
            {errors.checkInDate ? (
              <p className={errorClass}>{errors.checkInDate.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="expectedCheckOutDate" className={labelClass}>
              {t.form.expectedCheckOutDate} *
            </label>
            <input
              id="expectedCheckOutDate"
              type="date"
              {...register("expectedCheckOutDate")}
              className={inputBaseClass}
            />
            {errors.expectedCheckOutDate ? (
              <p className={errorClass}>{errors.expectedCheckOutDate.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="accommodationStatus" className={labelClass}>
              {t.form.accommodationStatus} *
            </label>
            {isSelfRegister ? (
              <div className="glass-surface rounded-xl border border-amber-500/35 bg-amber-500/12 px-3 py-2 text-xs font-bold text-amber-950 dark:text-amber-200">
                <div>{t.studentPortal.pendingApprovalTag}</div>
                <div className="mt-0.5 text-[10px] font-medium opacity-85">
                  {t.studentPortal.pendingApprovalNote}
                </div>
              </div>
            ) : (
              <>
                <select
                  id="accommodationStatus"
                  {...register("accommodationStatus")}
                  className={inputBaseClass}
                >
                  <option value="staying">{t.enums.status.staying}</option>
                  <option value="pending">{t.enums.status.pending}</option>
                  <option value="checked_out">{t.enums.status.checked_out}</option>
                </select>
                {errors.accommodationStatus ? (
                  <p className={errorClass}>{errors.accommodationStatus.message}</p>
                ) : null}
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Footer Submit Controls */}
      <motion.div
        variants={cardItemVariants}
        transition={{ duration: MOTION_TIMING.sectionDuration, ease: MOTION_TIMING.ease }}
        className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-900/10 pt-3.5 dark:border-white/10"
      >
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="glass-surface cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-900/10 dark:text-slate-100 dark:hover:bg-white/10"
          >
            {t.form.cancel}
          </button>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2 text-xs font-bold text-slate-950 shadow-md transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 dark:from-amber-400 dark:to-amber-500"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>
            {submitting
              ? t.form.saving
              : isSelfRegister
                ? t.studentPortal.submitSelfRegBtn
                : isEditing
                  ? t.form.saveEdit
                  : t.form.saveAdd}
          </span>
        </button>
      </motion.div>
    </motion.form>
  );
}
