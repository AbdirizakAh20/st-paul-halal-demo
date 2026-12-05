import { describe, expect, it, vi } from "vitest";
import { bookingSchema } from "@/components/booking/bookingSchema";
import { getLocalDateKey } from "@/components/booking/timeSlots";

function dateFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return getLocalDateKey(date);
}

const validBooking = {
  name: "Amina Ali",
  phone: "(651) 603-8622",
  date: dateFromNow(1),
  time: "09:00",
};

describe("Booking validation", () => {
  it("accepts a formatted 10-digit US phone number", () => {
    expect(bookingSchema.safeParse(validBooking).success).toBe(true);
  });

  it("rejects phone numbers that are not exactly 10 digits", () => {
    expect(bookingSchema.safeParse({ ...validBooking, phone: "651-603-862" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...validBooking, phone: "1-651-603-8622" }).success).toBe(false);
  });

  it("rejects past appointment dates", () => {
    expect(bookingSchema.safeParse({ ...validBooking, date: dateFromNow(-1) }).success).toBe(false);
  });

  it("requires an appointment time", () => {
    expect(bookingSchema.safeParse({ ...validBooking, time: "" }).success).toBe(false);
  });

  it("accepts today in Chicago after UTC midnight and rejects yesterday", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-05T00:30:00Z"));
    try {
      expect(bookingSchema.safeParse({ ...validBooking, date: "2026-12-04", time: "19:00" }).success).toBe(true);
      expect(bookingSchema.safeParse({ ...validBooking, date: "2026-12-03", time: "19:00" }).success).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
