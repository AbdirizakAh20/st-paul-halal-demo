import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  DAILY_LEADS_PER_PHONE,
  normalizePhone,
  type LeadInput,
  type LeadResult,
} from "./leadSchema";
import { notifyLead } from "./leadNotify.server";

// Atomic insert with the per-phone Central-day cap; null id means the cap was reached.
export async function saveLead(v: LeadInput): Promise<LeadResult> {
  const { data, error } = await supabaseAdmin.rpc("insert_lead_limited", {
    _full_name: v.name,
    _phone: normalizePhone(v.phone),
    _appointment_date: v.date,
    _appointment_time: v.time,
    _note: v.note || null,
    _source: v.source,
    _daily_limit: DAILY_LEADS_PER_PHONE,
  } as never);
  if (error) {
    console.error("Lead save failed", error.message);
    return { ok: false, error: "failed" };
  }
  if (!data) return { ok: false, error: "limit" };
  try {
    await notifyLead(v, data);
  } catch {
    // Even an unexpected notification failure must not undo a saved booking.
    console.error("Lead notification failed: unexpected error");
  }
  return { ok: true };
}
