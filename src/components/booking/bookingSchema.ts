import { z } from "zod";
import { getLocalDateKey, isValidDateString } from "./timeSlots";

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
  note: z.string().trim().max(500, "Keep your note under 500 characters.").optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
