import { z } from "zod";
import { getLocalDateKey, isValidDateString } from "./timeSlots";

export const SENSITIVE_NOTE_MESSAGE = "Please remove financial or ID details from your note.";

// SSN pattern (123-45-6789) or 13+ digits in a row (card-like). 10-digit phone numbers stay allowed.
export function hasSensitiveDetails(note: string): boolean {
  return /\b\d{3}-\d{2}-\d{4}\b/.test(note) || /\d{13,}/.test(note);
}

export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Keep your name under 80 characters."),
  phone: z
    .string()
    .trim()
    .refine((value) => /^\d{10}$/.test(value.replace(/\D/g, "")), "Enter a 10-digit US phone number."),
  date: z
    .string()
    .min(1, "Choose a date.")
    .refine(isValidDateString, "Enter a valid date.")
    .refine((value) => value >= getLocalDateKey(), "Choose today or a future date."),
  time: z.string().min(1, "Choose a time."),
  note: z
    .string()
    .trim()
    .max(500, "Keep your note under 500 characters.")
    .refine((value) => !hasSensitiveDetails(value), SENSITIVE_NOTE_MESSAGE)
    .optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
