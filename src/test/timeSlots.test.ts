import { describe, expect, it } from "vitest";
import { getAvailableTimeSlots } from "@/components/booking/timeSlots";

describe("Booking time slots", () => {
  it("offers 24 half-hour slots from 9:00 AM through 8:30 PM", () => {
    const slots = getAvailableTimeSlots("2026-12-05", new Date(2026, 11, 4, 12, 0));

    expect(slots).toHaveLength(24);
    expect(slots[0]).toEqual({ value: "09:00", label: "9:00 AM" });
    expect(slots.at(-1)).toEqual({ value: "20:30", label: "8:30 PM" });
    expect(slots.slice(0, 4).map((slot) => slot.value)).toEqual(["09:00", "09:30", "10:00", "10:30"]);
  });

  it("only shows times after now when today is selected", () => {
    const slots = getAvailableTimeSlots("2026-12-04", new Date(2026, 11, 4, 9, 0));

    expect(slots[0]?.value).toBe("09:30");
    expect(slots.at(-1)?.value).toBe("20:30");
  });

  it("returns no times after the last slot today", () => {
    expect(getAvailableTimeSlots("2026-12-04", new Date(2026, 11, 4, 20, 30))).toEqual([]);
  });

  it("returns no times for past or invalid dates", () => {
    const now = new Date(2026, 11, 4, 12, 0);

    expect(getAvailableTimeSlots("2026-12-03", now)).toEqual([]);
    expect(getAvailableTimeSlots("2026-02-30", now)).toEqual([]);
  });
});
