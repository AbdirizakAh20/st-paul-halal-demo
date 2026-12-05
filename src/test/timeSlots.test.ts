import { describe, expect, it } from "vitest";
import { getAvailableTimeSlots, getLocalDateKey } from "@/components/booking/timeSlots";

describe("Booking time slots", () => {
  it("offers 24 half-hour slots from 9:00 AM through 8:30 PM", () => {
    const slots = getAvailableTimeSlots("2026-12-05", new Date("2026-12-04T18:00:00Z"));

    expect(slots).toHaveLength(24);
    expect(slots[0]).toEqual({ value: "09:00", label: "9:00 AM" });
    expect(slots.at(-1)).toEqual({ value: "20:30", label: "8:30 PM" });
    expect(slots.slice(0, 4).map((slot) => slot.value)).toEqual(["09:00", "09:30", "10:00", "10:30"]);
  });

  it("only shows times after now when today is selected", () => {
    const slots = getAvailableTimeSlots("2026-12-04", new Date("2026-12-04T15:00:00Z"));

    expect(slots[0]?.value).toBe("09:30");
    expect(slots.at(-1)?.value).toBe("20:30");
  });

  it("returns no times after the last slot today", () => {
    expect(getAvailableTimeSlots("2026-12-04", new Date("2026-12-05T02:30:00Z"))).toEqual([]);
  });

  it("returns no times for past or invalid dates", () => {
    const now = new Date("2026-12-04T18:00:00Z");

    expect(getAvailableTimeSlots("2026-12-03", now)).toEqual([]);
    expect(getAvailableTimeSlots("2026-02-30", now)).toEqual([]);
  });

  it("keeps the minimum date on December 4 after UTC moves to December 5", () => {
    expect(getLocalDateKey(new Date("2026-12-05T00:30:00Z"))).toBe("2026-12-04");
    expect(getLocalDateKey(new Date("2026-12-05T06:00:00Z"))).toBe("2026-12-05");
  });

  it("keeps Central evening slots and hides only times already passed in Chicago", () => {
    const slots = getAvailableTimeSlots("2026-12-04", new Date("2026-12-05T00:30:00Z"));
    expect(slots.map((slot) => slot.value)).toEqual(["19:00", "19:30", "20:00", "20:30"]);
  });

  it("uses Central daylight time during summer", () => {
    const now = new Date("2026-07-05T00:15:00Z");
    expect(getLocalDateKey(now)).toBe("2026-07-04");
    expect(getAvailableTimeSlots("2026-07-04", now).map((slot) => slot.value)).toEqual(["19:30", "20:00", "20:30"]);
  });
});
