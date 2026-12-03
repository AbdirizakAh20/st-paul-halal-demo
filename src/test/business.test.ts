import { describe, expect, it } from "vitest";
import { business } from "@/config/business";

describe("Confirmed prices and transfer fee", () => {
  it("lists dates at $8.99 per box", () => {
    expect(business.products.find((product) => product.id === "dates")).toMatchObject({ price: "$8.99", unit: "per box" });
  });

  it("lists beef cubes at $10.00 per pound", () => {
    expect(business.products.find((product) => product.id === "beef-cubes")).toMatchObject({ price: "$10.00", unit: "per pound" });
  });

  it("lists rice with no price and no produce anywhere in the facts", () => {
    const rice = business.products.find((product) => product.id === "rice");
    expect(rice?.name).toBe("Rice");
    expect("price" in (rice ?? {})).toBe(false);
    const names = business.products.map((product) => product.name).join(" ");
    expect(names.toLowerCase()).not.toContain("produce");
    expect(business.sells.join(" ")).not.toMatch(/produce/i);
  });

  it("uses $3 for every $50 sent and $6 for the $100 example", () => {
    const transfer = business.moneyTransfer;
    expect(transfer.feePer).toBe(3);
    expect(transfer.perAmount).toBe(50);
    expect(transfer.exampleAmount).toBe(100);
    expect((transfer.exampleAmount / transfer.perAmount) * transfer.feePer).toBe(6);
  });
});