// Assumption (see PRD Section 5 & 17): campus timezone is Asia/Kolkata (IST),
// a fixed UTC+5:30 offset with no daylight saving. If that assumption ever
// changes, this file is the single place to update.
export const TIMEZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const OPEN_HOUR = 9; // 9:00 AM IST
export const CLOSE_HOUR = 18; // 6:00 PM IST
export const SLOT_MINUTES = 30;
export const BOOKING_HORIZON_DAYS = 8; // today + next 7 days

function toISTDateParts(date: Date) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(),
    day: ist.getUTCDate(),
  };
}

function istWallToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
) {
  return new Date(Date.UTC(year, month, day, hour, minute) - IST_OFFSET_MS);
}

function addDays(year: number, month: number, day: number, days: number) {
  const d = new Date(Date.UTC(year, month, day));
  d.setUTCDate(d.getUTCDate() + days);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
}

export interface DaySlot {
  startUtc: Date;
  endUtc: Date;
}

export interface BookingDay {
  key: string;
  year: number;
  month: number;
  day: number;
  slots: DaySlot[];
}

export function getBookingWindow(now: Date = new Date()): BookingDay[] {
  const start = toISTDateParts(now);
  const days: BookingDay[] = [];

  for (let i = 0; i < BOOKING_HORIZON_DAYS; i++) {
    const { year, month, day } = addDays(start.year, start.month, start.day, i);
    const slots: DaySlot[] = [];
    const totalMinutes = (CLOSE_HOUR - OPEN_HOUR) * 60;

    for (let m = 0; m < totalMinutes; m += SLOT_MINUTES) {
      const hour = OPEN_HOUR + Math.floor(m / 60);
      const minute = m % 60;
      const startUtc = istWallToUtc(year, month, day, hour, minute);
      const endUtc = new Date(startUtc.getTime() + SLOT_MINUTES * 60_000);
      slots.push({ startUtc, endUtc });
    }

    days.push({
      key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      year,
      month,
      day,
      slots,
    });
  }

  return days;
}

const dateLabelFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
});
const shortWeekdayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  weekday: "short",
});
const dayNumberFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  day: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDateLabel(date: Date) {
  return dateLabelFormatter.format(date);
}

export function formatShortWeekday(date: Date) {
  return shortWeekdayFormatter.format(date);
}

export function formatDayNumber(date: Date) {
  return dayNumberFormatter.format(date);
}

export function formatTime(date: Date) {
  return timeFormatter.format(date);
}

export function formatTimeRange(start: Date, end: Date) {
  return `${timeFormatter.format(start)} - ${timeFormatter.format(end)}`;
}
