import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/sections/Hero";
import { business } from "@/config/business";
import { buildSystemPrompt } from "@/lib/chat.server";

describe("Halal claims stay accurate", () => {
  it("keeps the halal policy wording to specializing in halal meats", () => {
    expect(business.halalPolicy).toBe("We do not sell pork. We specialize in halal meats.");
  });

  it("never claims every product is halal in the hero headline", () => {
    render(<Hero />);
    const headline = screen.getByRole("heading", { level: 1 }).textContent ?? "";
    expect(headline.toLowerCase()).not.toMatch(/halal groceries/);
    expect(headline.toLowerCase()).toContain("halal meats");
  });

  it("tells the chat assistant not to claim all products are halal", () => {
    expect(buildSystemPrompt()).toContain(
      "Never say all of our products are halal. Only say that we specialize in halal meats.",
    );
  });
});
