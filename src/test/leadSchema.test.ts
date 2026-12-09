import { describe, expect, it, vi, afterEach } from "vitest";
import { checkLead, normalizePhone } from "@/lib/leadSchema";

// 2026-12-09 15:00 UTC = 9:00 AM Central
const base = { name: "Amina Ali", phone: "(651) 603-8622", date: "2026-12-10", time: "09:00", source: "chat" };

describe("server lead validation", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-09T15:00:00Z"));
  afterEach(() => vi.setSystemTime(new Date("2026-12-09T15:00:00Z")));

  it("accepts a valid lead from either source", () => {
    expect(checkLead(base).ok).toBe(true);
    expect(checkLead({ ...base, source: "main form" }).ok).toBe(true);
  });
  it("rejects bad name, phone, past date, taken time, bad source and extra fields", () => {
    for (const bad of [
      { ...base, name: "A" },
      { ...base, phone: "651603862" },
      { ...base, date: "2026-12-08" },
      { ...base, date: "2026-12-09", time: "09:00" },
      { ...base, time: "21:00" },
      { ...base, source: "email" },
      { ...base, transferAmount: "500" },
    ]) expect(checkLead(bad)).toEqual({ ok: false, error: "invalid" });
  });
  it("rejects SSN patterns and 13+ digit runs in notes but allows phone numbers", () => {
    expect(checkLead({ ...base, note: "ssn 123-45-6789" })).toEqual({ ok: false, error: "note" });
    expect(checkLead({ ...base, note: "card 4111111111111111" })).toEqual({ ok: false, error: "note" });
    expect(checkLead({ ...base, note: "call me at 6516038622 or (651) 603-8622" }).ok).toBe(true);
  });
  it("normalizes phone to 10 digits", () => {
    expect(normalizePhone("(651) 603-8622")).toBe("6516038622");
  });
});
