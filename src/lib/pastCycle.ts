import { BUILD_DATE } from "@/lib/clientReady";

/**
 * The latest year a college's date block mentions, if every year in it is
 * before the build year: e.g. "B.Tech Admissions 2025" with May–July 2025
 * dates, shown in December 2026. Those blocks come from the college record as
 * entered and are last cycle's schedule, so pages label them that way instead
 * of presenting them as this year's. Null when the block mentions the current
 * year or later, or no year at all.
 */
export function pastCycleYear(
  group: { event?: string | null; details?: { date?: string | null; stage?: string | null }[] | null },
  today: string = BUILD_DATE,
): number | null {
  const text = [group.event ?? "", ...(group.details ?? []).flatMap((d) => [d?.date ?? "", d?.stage ?? ""])].join(" ");
  const years = (text.match(/\b20\d{2}\b/g) ?? []).map(Number);
  if (years.length === 0) return null;
  const latest = Math.max(...years);
  return latest < Number(today.slice(0, 4)) ? latest : null;
}

export const pastCycleNote = (year: number) =>
  `These are the ${year} admission dates, shown for reference. Check the college's official website for this year's schedule.`;
