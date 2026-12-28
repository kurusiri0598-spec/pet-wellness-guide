/** Today's date as YYYY-MM-DD (local date string slice). */
export const todayISO = () => new Date().toISOString().slice(0, 10);

/** "Mar 5, 2026" style date for a YYYY-MM-DD string. */
export function formatFullDate(date) {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/** "Mar 5" style date for chart labels. */
export function formatShortDate(date) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Whole days from today until the given date (negative when overdue). */
export function daysUntil(date) {
  const target = new Date(`${date}T00:00:00`).getTime();
  const today = new Date(`${todayISO()}T00:00:00`).getTime();
  return Math.round((target - today) / 864e5);
}

/** "newborn", "7 mo", "2y 3mo" or "4y" for a birthday string. */
export function ageLabel(birthday) {
  if (!birthday) return null;
  const born = new Date(`${birthday}T00:00:00`);
  if (Number.isNaN(born.getTime())) return null;
  const months = Math.floor((Date.now() - born.getTime()) / (1e3 * 60 * 60 * 24 * 30.44));
  if (months < 1) return "newborn";
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest ? `${years}y ${rest}mo` : `${years}y`;
}
