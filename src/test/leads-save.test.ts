import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveLead } from "@/lib/leads.server";
import { checkLead, type LeadInput } from "@/lib/leadSchema";

const { rpc, notify } = vi.hoisted(() => ({ rpc: vi.fn(), notify: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc } }));
vi.mock("@/lib/leadNotify.server", () => ({ notifyLead: notify }));
const lead: LeadInput = {
  name: "Email Test",
  phone: "6515550100",
  date: "2026-12-11",
  time: "09:00",
  source: "chat",
  note: "",
};

describe("post-save email orchestration", () => {
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({ data: "saved-id", error: null });
    notify.mockReset().mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("attempts exactly one notification after the save completes", async () => {
    let finish: ((value: unknown) => void) | undefined;
    rpc.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const saving = saveLead(lead);
    expect(notify).not.toHaveBeenCalled();
    finish?.({ data: "saved-id", error: null });
    expect(await saving).toEqual({ ok: true });
    expect(notify).toHaveBeenCalledExactlyOnceWith(lead, "saved-id");
  });
  it("does not notify after a database failure", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "test save failed" } });
    expect(await saveLead(lead)).toEqual({ ok: false, error: "failed" });
    expect(notify).not.toHaveBeenCalled();
  });
  it("does not notify for the fourth request blocked by the daily cap", async () => {
    rpc
      .mockResolvedValueOnce({ data: "one", error: null })
      .mockResolvedValueOnce({ data: "two", error: null })
      .mockResolvedValueOnce({ data: "three", error: null })
      .mockResolvedValueOnce({ data: null, error: null });
    for (let i = 0; i < 3; i++) expect(await saveLead(lead)).toEqual({ ok: true });
    expect(await saveLead(lead)).toEqual({ ok: false, error: "limit" });
    expect(notify).toHaveBeenCalledTimes(3);
    expect(rpc).toHaveBeenLastCalledWith(
      "insert_lead_limited",
      expect.objectContaining({ _daily_limit: 3 }),
    );
  });
  it("preserves successful booking even if notification unexpectedly throws", async () => {
    notify.mockRejectedValue(new Error("private error details"));
    expect(await saveLead(lead)).toEqual({ ok: true });
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      "Lead notification failed: unexpected error",
    );
  });
  it("does not save or notify invalid input through the existing validation gate", async () => {
    const checked = checkLead({ ...lead, name: "A" });
    const result = checked.ok ? await saveLead(checked.lead) : checked;
    expect(result).toEqual({ ok: false, error: "invalid" });
    expect(rpc).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });
});
