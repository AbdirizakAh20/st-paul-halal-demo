import { describe, expect, it } from "vitest";
import { business } from "@/config/business";
import { buildSystemPrompt } from "@/lib/chat.server";

const APPROVED_ANSWER =
  "We specialize in halal meats and don't sell pork. For questions about a specific product, please call us at (651) 603-8622.";

describe("Halal claims stay accurate", () => {
  it("keeps the approved halal answer wording exact", () => {
    expect(business.halalPolicy).toBe(APPROVED_ANSWER);
  });

  it("tells the assistant to give only that answer and never claim certification", () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain(`reply with exactly: "${APPROVED_ANSWER}"`);
    expect(prompt).toContain(
      "Never make claims about halal certification, or about which products are or are not halal.",
    );
  });
});
