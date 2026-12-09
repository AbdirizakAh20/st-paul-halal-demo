import { z } from "zod";
import { bookingSchema, SENSITIVE_NOTE_MESSAGE } from "@/components/booking/bookingSchema";
import { getAvailableTimeSlots } from "@/components/booking/timeSlots";

export const LEAD_SOURCES = ["main form", "chat"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];
export const DAILY_LEADS_PER_PHONE = 3;

// Server-side re-validation: only booking fields plus source; anything extra is rejected.
export const leadInputSchema = bookingSchema
  .extend({ source: z.enum(LEAD_SOURCES) })
  .strict()
  .refine((v) => getAvailableTimeSlots(v.date).some((slot) => slot.value === v.time), {
    path: ["time"],
    message: "Choose an available time.",
  });

export type LeadInput = z.infer<typeof leadInputSchema>;
export type LeadResult = { ok: true } | { ok: false; error: "invalid" | "note" | "limit" | "failed" };
export type CheckedLead = { ok: true; lead: LeadInput } | { ok: false; error: "invalid" | "note" };

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function checkLead(input: unknown): CheckedLead {
  const parsed = leadInputSchema.safeParse(input);
  if (parsed.success) return { ok: true, lead: parsed.data };
  const note = parsed.error.issues.some((i) => i.message === SENSITIVE_NOTE_MESSAGE);
  return { ok: false, error: note ? "note" : "invalid" };
}
