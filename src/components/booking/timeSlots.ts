import { business } from "@/config/business";

export type TimeSlot = {
  value: string;
  label: string;
};

const OPEN_MINUTES = 9 * 60;
const LAST_SLOT_MINUTES = 20 * 60 + 30;
const SLOT_INTERVAL_MINUTES = 30;

export function getLocalDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: business.hours.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10))));
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function formatTimeLabel(value: string): string {
  const hour = Number(value.slice(0, 2));
  const minutes = value.slice(3, 5);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
}

export function getAvailableTimeSlots(dateString: string, now = new Date()): TimeSlot[] {
  if (!isValidDateString(dateString)) return [];

  const today = getLocalDateKey(now);
  if (dateString < today) return [];

  const timeParts = new Intl.DateTimeFormat("en-US", {
    timeZone: business.hours.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const currentMinutes = Number(timeParts.find((part) => part.type === "hour")?.value) * 60
    + Number(timeParts.find((part) => part.type === "minute")?.value);

  const slots: TimeSlot[] = [];
  for (let totalMinutes = OPEN_MINUTES; totalMinutes <= LAST_SLOT_MINUTES; totalMinutes += SLOT_INTERVAL_MINUTES) {
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

    if (dateString === today && totalMinutes <= currentMinutes) continue;

    slots.push({ value, label: formatTimeLabel(value) });
  }

  return slots;
}
