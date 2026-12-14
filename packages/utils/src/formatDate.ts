/**
 * Format a date string or object into a human-readable format.
 * @param date The date to format
 * @param options Formatting options (e.g. { includeTime: boolean })
 */
export function formatDate(
  date: Date | string | number,
  options: { includeTime?: boolean; locale?: string } = {}
): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "Invalid Date";

  const locale = options.locale || "en-US";
  
  if (options.includeTime) {
    return d.toLocaleString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return d.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format a calendar date without shifting it through the browser's time zone. */
export function formatCalendarDate(value: string, locale?: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  return date.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
}

export function localDateInputValue(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
