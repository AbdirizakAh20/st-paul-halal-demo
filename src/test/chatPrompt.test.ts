import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "@/lib/chat.server";
import { chatInputSchema } from "@/lib/chatSchema";

describe("chat assistant", () => {
  const prompt = buildSystemPrompt();
  it("uses the confirmed fee rule and caveat", () => {
    expect(prompt).toContain("$3 for every $50 sent");
    expect(prompt).toContain("sending $100 costs $6");
    expect(prompt).toContain("Ask in store for the exact fee on your amount.");
  });
  it("answers pork or non-halal questions with the halal policy", () => {
    expect(prompt).toContain("We do not sell pork. We specialize in halal meats.");
    expect(prompt).toContain('If asked about pork or non-halal meat, reply with: "We do not sell pork. We specialize in halal meats."');
  });
  it("uses the required fallback line", () => {
    expect(prompt).toContain("I'm not sure — please call us at (651) 603-8622.");
  });
  it("rejects messages over 500 characters", () => {
    expect(chatInputSchema.safeParse({ messages: [{ role: "user", content: "a".repeat(501) }] }).success).toBe(false);
    expect(chatInputSchema.safeParse({ messages: [{ role: "user", content: "Hours?" }] }).success).toBe(true);
  });
  it("rejects more than 10 history messages", () => {
    const messages = Array.from({ length: 11 }, () => ({ role: "user" as const, content: "hi" }));
    expect(chatInputSchema.safeParse({ messages }).success).toBe(false);
  });
});
