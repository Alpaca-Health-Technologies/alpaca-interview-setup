// Datetime formatting helpers.
// Convention: ISO strings come from the API in UTC; we render in the
// browser's local time via the standard Date constructor.

import { format, parseISO } from "date-fns";

export function formatTime(iso: string): string {
  return format(parseISO(iso), "h:mm a");
}

export function formatDate(iso: string): string {
  return format(parseISO(iso), "EEE, MMM d");
}

export function formatDateTimeLocalInput(iso: string): string {
  // <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" with no zone.
  return format(parseISO(iso), "yyyy-MM-dd'T'HH:mm");
}

export function localInputToUtcIso(value: string): string {
  // The input value is interpreted as the browser's local wall-clock time,
  // then serialized to a UTC ISO string for the API.
  return new Date(value).toISOString();
}

export function sameLocalDay(a: string, b: Date): boolean {
  const da = parseISO(a);
  return (
    da.getFullYear() === b.getFullYear() &&
    da.getMonth() === b.getMonth() &&
    da.getDate() === b.getDate()
  );
}
