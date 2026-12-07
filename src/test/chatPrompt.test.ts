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
  it("answers halal and certification questions with the one approved sentence", () => {
    const answer =
      "We specialize in halal meats and don't sell pork. For questions about a specific product, please call us at (651) 603-8622.";
    expect(prompt).toContain(`reply with exactly: "${answer}"`);
    expect(prompt).toContain(
      "Never make claims about halal certification, or about which products are or are not halal.",
    );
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
