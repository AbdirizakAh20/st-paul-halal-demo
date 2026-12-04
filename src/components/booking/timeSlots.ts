export type TimeSlot = {
  value: string;
  label: string;
};

const OPEN_MINUTES = 9 * 60;
const LAST_SLOT_MINUTES = 20 * 60 + 30;
const SLOT_INTERVAL_MINUTES = 30;

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  return !Number.isNaN(date.getTime()) && getLocalDateKey(date) === value;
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

  const slots: TimeSlot[] = [];
  for (let totalMinutes = OPEN_MINUTES; totalMinutes <= LAST_SLOT_MINUTES; totalMinutes += SLOT_INTERVAL_MINUTES) {
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

    if (dateString === today) {
      const slotDate = new Date(now);
      slotDate.setHours(hour, minute, 0, 0);
      if (slotDate <= now) continue;
    }

    slots.push({ value, label: formatTimeLabel(value) });
  }

  return slots;
}
