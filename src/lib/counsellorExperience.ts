/**
 * Counsellor experience as whole years.
 *
 * The API stores experience as a decimal ("5.08"), which the cards printed
 * as-is ("5.08 yrs"). Round down to whole years so a card never claims more
 * than the counsellor entered. Text that already says "year" is kept, and
 * anything unreadable comes back unchanged so nothing disappears.
 */
export function wholeYearsExperience(raw: string | number | null | undefined): string | null {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (text === "") return null;
  if (/year/i.test(text)) return text;
  const n = Number(text);
  if (!Number.isFinite(n) || n < 0) return text;
  return String(Math.floor(n));
}
