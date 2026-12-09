import { z } from "zod";
import { getRoomCatalogByCode } from "../data/roomInventory";
import type { TranslationMessages } from "../i18n/translations";
import type { StudentFormValues, StudentRecord } from "../types/student";

const PHONE_REGEX = /^(\+?\d{1,3}[\s-]?)?0?\d[\d\s-]{6,13}\d$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function getAgeOnToday(dobIso: string): number {
  const [y, m, d] = dobIso.split("-").map(Number);
  const today = new Date();
  let age = today.getFullYear() - y;
  const monthDiff = today.getMonth() + 1 - m;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d)) {
    age -= 1;
  }
  return age;
}

export interface StudentSchemaContext {
  messages: TranslationMessages["validation"];
  existingStudents: StudentRecord[];
  editingRecordId?: string;
}

export function createStudentValidationSchema(ctx: StudentSchemaContext) {
  const { messages, existingStudents, editingRecordId } = ctx;

  return z
    .object({
      studentId: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(40),
      fullName: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(120),
      gender: z.enum(["male", "female", "other"]),
      dateOfBirth: z
        .string()
        .trim()
        .min(1, messages.required)
        .refine(isValidIsoDate, messages.invalidDob)
        .refine((val) => {
          const age = getAgeOnToday(val);
          return age >= 15 && age <= 65;
        }, messages.dobAgeRange),
      nationality: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(60),
      phoneNumber: z
        .string()
        .trim()
        .min(1, messages.required)
        .refine(
          (val) => PHONE_REGEX.test(val) && val.replace(/\D/g, "").length >= 8 && val.replace(/\D/g, "").length <= 15,
          messages.invalidPhone
        ),
      email: z
        .string()
        .trim()
        .min(1, messages.required)
        .email(messages.invalidEmail),
      profilePhoto: z.string(),
      university: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(150),
      faculty: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(150),
      major: z
        .string()
        .trim()
        .min(1, messages.required)
        .max(150),
      academicYear: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
        z.literal(6),
      ]),
      scholarshipStatus: z.enum(["full", "partial", "self_funded"]),
      building: z.string().trim().min(1, messages.required),
      floor: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      roomNumber: z.string().trim().min(1, messages.required),
      bedNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      checkInDate: z
        .string()
        .trim()
        .min(1, messages.required)
        .refine(isValidIsoDate, messages.invalidDate),
      expectedCheckOutDate: z
        .string()
        .trim()
        .min(1, messages.required)
        .refine(isValidIsoDate, messages.invalidDate),
      accommodationStatus: z.enum(["staying", "checked_out", "pending"]),
    })
    .superRefine((data, issueCtx) => {
      // 1. Unique Student ID check
      const normalizedId = data.studentId.trim().toLowerCase();
      const duplicate = existingStudents.find(
        (s) =>
          s.id !== editingRecordId &&
          s.studentId.trim().toLowerCase() === normalizedId
      );
      if (duplicate) {
        issueCtx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["studentId"],
          message: messages.duplicateStudentId,
        });
      }

      // 2. Check-out must be strictly after check-in
      if (
        isValidIsoDate(data.checkInDate) &&
        isValidIsoDate(data.expectedCheckOutDate) &&
        data.expectedCheckOutDate <= data.checkInDate
      ) {
        issueCtx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expectedCheckOutDate"],
          message: messages.checkoutAfterCheckin,
        });
      }

      // 3. Room existence, floor match & non-common room guard
      const room = getRoomCatalogByCode(data.roomNumber);
      if (!room || room.floor !== data.floor) {
        issueCtx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["roomNumber"],
          message: messages.invalidRoomForFloor,
        });
        return;
      }

      if (room.isCommon) {
        issueCtx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["roomNumber"],
          message: messages.commonRoomNotAllowed,
        });
        return;
      }

      // 4. Bed number within room capacity
      if (data.bedNumber > room.bedCapacity) {
        issueCtx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["bedNumber"],
          message: messages.bedExceedsCapacity,
        });
      }

      // 5. Bed conflict and capacity overflow (only when occupying/reserving a bed)
      if (data.accommodationStatus !== "checked_out") {
        const otherActiveInRoom = existingStudents.filter(
          (s) =>
            s.id !== editingRecordId &&
            s.accommodationStatus !== "checked_out" &&
            s.roomNumber === data.roomNumber
        );

        const bedTaken = otherActiveInRoom.find(
          (s) => s.bedNumber === data.bedNumber
        );
        if (bedTaken) {
          issueCtx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["bedNumber"],
            message: messages.bedAlreadyOccupied,
          });
        }

        if (otherActiveInRoom.length >= room.bedCapacity && !bedTaken) {
          issueCtx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["roomNumber"],
            message: messages.roomCapacityOverflow,
          });
        }
      }
    });
}

export type StudentZodSchema = ReturnType<typeof createStudentValidationSchema>;

export function validateStudentSync(
  values: StudentFormValues,
  ctx: StudentSchemaContext
): { success: true } | { success: false; errorMessage: string; fieldErrors: Record<string, string> } {
  const schema = createStudentValidationSchema(ctx);
  const parsed = schema.safeParse(values);
  if (parsed.success) {
    return { success: true };
  }
  const fieldErrors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const firstMessage = parsed.error.issues[0]?.message ?? ctx.messages.required;
  return { success: false, errorMessage: firstMessage, fieldErrors };
}
