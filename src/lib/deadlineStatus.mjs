/**
 * Whether an admission deadline (an exam, a registration window) is over, by
 * date only (YYYY-MM-DD string comparison, no timezone).
 *
 * Used at build time by scripts/site-routes.mjs (past deadlines leave the
 * sitemap) and by the deadline page with BUILD_DATE (past deadlines render
 * noindex,follow without Event schema), so both agree for a given build and
 * the prerendered HTML matches the browser's first render.
 *
 * Plain JS so the Node scripts can import it too.
 */

/** The last day a deadline covers: its end date, else its start date, else null. */
export function deadlineLastDay(deadline) {
  const day = String(deadline?.endDate || deadline?.startDate || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}

/** True when the deadline's last day is before `today` (YYYY-MM-DD). Undated deadlines are never past. */
export function isDeadlinePast(deadline, today) {
  const last = deadlineLastDay(deadline);
  return last !== null && last < today;
}
