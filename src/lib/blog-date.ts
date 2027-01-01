export function todayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Only "today" depends on the local time zone. Index calendar days in UTC so
// every step on the ruler is exactly one day, including across DST changes.
const DAY_MS = 86_400_000;

export function dayNumber(iso: string) {
  return Date.parse(iso) / DAY_MS;
}

export function calendarDate(day: number) {
  return new Date(day * DAY_MS);
}

export function shiftMonth(day: number, offset: number) {
  const date = calendarDate(day);
  const original = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + offset + 1, 0);
  date.setUTCDate(Math.min(original, date.getUTCDate()));
  return date.getTime() / DAY_MS;
}
