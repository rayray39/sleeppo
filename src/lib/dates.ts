/**
 * Date helpers for the sleep-log window.
 *
 * A record's `sleepDate` is a plain `YYYY-MM-DD` string so the 7-day window
 * never drifts by timezone. Everything here works in local time.
 */

export const WINDOW_DAYS = 7;

/** Format a Date as a local `YYYY-MM-DD` string (never UTC). */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parse a `YYYY-MM-DD` string into a Date at local midnight. */
export function fromISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Shift a Date by a whole number of days, returning a new Date. */
export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Display a `YYYY-MM-DD` string as `DD/MM/YYYY`. */
export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

/**
 * The selectable window: the 7 calendar dates ending yesterday.
 * Today and every future date are out of the window.
 */
export function getWindow(today: Date = new Date()): {
  from: string;
  to: string;
} {
  return {
    from: toISODate(addDays(today, -WINDOW_DAYS)),
    to: toISODate(addDays(today, -1)),
  };
}

/** True when `iso` falls inside the window ending yesterday. */
export function isInWindow(iso: string, today: Date = new Date()): boolean {
  const { from, to } = getWindow(today);
  return iso >= from && iso <= to;
}

/** True for a well-formed `YYYY-MM-DD` string naming a real calendar date. */
export function isValidISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  return toISODate(fromISODate(value)) === value;
}
