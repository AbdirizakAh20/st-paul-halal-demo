import { formatTimeLabel } from "@/components/booking/timeSlots";
import { business } from "@/config/business";
import { normalizePhone, type LeadInput } from "./leadSchema";

const EMAIL_TIMEOUT_MS = 5_000;

// Best-effort only: a saved appointment must never become a failed booking.
export async function notifyLead(lead: LeadInput, savedId: string): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  const recipient = process.env["LEAD_NOTIFY_EMAIL"];
  if (!apiKey || !recipient) {
    console.error("Lead notification failed: missing server configuration");
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);
  try {
    const text = [
      `Name: ${lead.name}`,
      `Phone: ${normalizePhone(lead.phone)}`,
      `Appointment date: ${lead.date}`,
      `Appointment time: ${formatTimeLabel(lead.time)} Central (${business.hours.timeZone})`,
      `Source: ${lead.source}`,
      ...(lead.note ? [`Note: ${lead.note}`] : []),
    ].join("\n");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `lead-${savedId}`,
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: [recipient],
        subject: "New appointment request — St Paul Grocery",
        text,
      }),
    });
    if (!response.ok) {
      // Do not log the provider body: it can echo private recipient/input data.
      console.error(`Lead notification failed: Resend HTTP ${response.status}`);
    }
  } catch {
    console.error(
      controller.signal.aborted
        ? "Lead notification failed: request timed out"
        : "Lead notification failed: network error",
    );
  } finally {
    clearTimeout(timeout);
  }
}
