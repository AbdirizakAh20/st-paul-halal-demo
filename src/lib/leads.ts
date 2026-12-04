import type { BookingFormValues } from "@/components/booking/bookingSchema";

// Front-end-only placeholder. Replace this with a Lovable Cloud save later;
// the booking form will not need to change.
export async function submitLead(_lead: BookingFormValues): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 700));
}
