import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { notifyLead } from "@/lib/leadNotify.server";
import type { LeadInput } from "@/lib/leadSchema";

const lead: LeadInput = {
  name: "Email Test",
  phone: "(651) 555-0100",
  date: "2026-12-11",
  time: "20:30",
  source: "main form",
  note: "Please call first",
};
const fetchMock = vi.fn<typeof fetch>();

describe("lead email notifications", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "test-only-placeholder");
    vi.stubEnv("LEAD_NOTIFY_EMAIL", "owner@example.test");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(["main form", "chat"] as const)(
    "sends the requested fields for %s in Central wall-clock time",
    async (source) => {
      await notifyLead({ ...lead, source }, "saved-id");
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const call = fetchMock.mock.calls[0];
      if (!call) throw new Error("Expected an email request");
      expect(call[0]).toBe("https://api.resend.com/emails");
      expect(JSON.parse(String(call[1]?.body))).toEqual({
        from: "onboarding@resend.dev",
        to: ["owner@example.test"],
        subject: "New appointment request — St Paul Grocery",
        text: `Name: Email Test\nPhone: 6515550100\nAppointment date: 2026-12-11\nAppointment time: 8:30 PM Central (America/Chicago)\nSource: ${source}\nNote: Please call first`,
      });
      expect(new Headers(call[1]?.headers).get("Idempotency-Key")).toBe("lead-saved-id");
    },
  );

  it("omits an empty note", async () => {
    await notifyLead({ ...lead, note: "" }, "saved-id");
    const body = fetchMock.mock.calls[0]?.[1]?.body;
    expect(body).toBeDefined();
    expect(String(body)).not.toContain("Note:");
  });

  it.each(["RESEND_API_KEY", "LEAD_NOTIFY_EMAIL"])(
    "does not throw or send when %s is missing",
    async (key) => {
      vi.stubEnv(key, "");
      await expect(notifyLead(lead, "saved-id")).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledWith(
        "Lead notification failed: missing server configuration",
      );
    },
  );

  it("logs a rejected email without exposing provider content", async () => {
    fetchMock.mockResolvedValue(new Response("private response body", { status: 403 }));
    await expect(notifyLead(lead, "saved-id")).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      "Lead notification failed: Resend HTTP 403",
    );
  });

  it("catches network failures without logging their contents", async () => {
    fetchMock.mockRejectedValue(new Error("private network details"));
    await expect(notifyLead(lead, "saved-id")).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      "Lead notification failed: network error",
    );
  });

  it("aborts the email attempt after five seconds", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    );
    const sending = notifyLead(lead, "saved-id");
    await vi.advanceTimersByTimeAsync(5_000);
    await expect(sending).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      "Lead notification failed: request timed out",
    );
  });
});
