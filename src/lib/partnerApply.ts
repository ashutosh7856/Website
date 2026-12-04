/**
 * Partner (tie-up) college applications: Apply opens our short form (name and
 * mobile), the lead goes to the MBA desk, and then the student gets the
 * institute's own application link.
 */

/** Today's date in India as YYYY-MM-DD. */
function indiaToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * True once the application deadline has passed, in India time. The deadline
 * is a day (YYYY-MM-DD, open through that day) or a month (YYYY-MM, open
 * through the end of that month). Anything else, or no deadline, counts as open.
 */
export function applicationsClosed(deadline: string | null | undefined, now: Date = new Date()): boolean {
  if (!deadline) return false;
  const today = indiaToday(now);
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return today > deadline;
  if (/^\d{4}-\d{2}$/.test(deadline)) return today.slice(0, 7) > deadline;
  return false;
}

/** The lead remark the MBA desk sees, e.g. "Partner application: IIMS Pune — PGDM". */
export function partnerApplicationIntent(college: string, programme: string): string {
  return `Partner application: ${college} — ${programme}`;
}

/** Where the student goes after the form: the institute's application link, or its official website. */
export interface PartnerApplyTarget {
  url: string;
  /** rel="sponsored" for the institute's own (commercial) application links. */
  sponsored: boolean;
}
