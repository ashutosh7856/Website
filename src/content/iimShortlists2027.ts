import type { Source } from "@/api/mba";
import type { CompositePolicy } from "@/data/mbaSnapshotTypes";
import { IIMA_POLICY_2027, IIM_INDORE_POLICY_2027 } from "@/content/cat2026Result";

/**
 * IIM shortlist and interview-call tracker for the 2027 intake, for
 * /iim-shortlists-2027. THE ONE PLACE TO UPDATE, every day of shortlist season.
 *
 * For each institute that moves:
 *   - `status`: "awaited" → "released" when its shortlist / call letters are
 *     out → "interviews" while interviews run → "final" once final offers are out;
 *   - `notice`: the institute's own shortlist notice or login page, once out
 *     (never a news report);
 *   - `window`: only a date the institute itself has published, with its source;
 *   - `updatedOn`: the day you checked that row (YYYY-MM-DD).
 * Then set IIM_SHORTLISTS_UPDATED to today.
 *
 * The selection process column is not edited here: it comes from each IIM's
 * admission policy in the MBA snapshot (composite/), so it changes when the
 * snapshot is regenerated with a newer policy.
 */

export type ShortlistStatus = "awaited" | "released" | "interviews" | "final";

export const SHORTLIST_STATUS_LABEL: Record<ShortlistStatus, string> = {
  awaited: "Awaited",
  released: "Shortlist out",
  interviews: "Interviews under way",
  final: "Final offers out",
};

export interface ShortlistRow {
  /** Profile slug: /mba-colleges/<slug>. */
  slug: string;
  status: ShortlistStatus;
  /** The institute's own published timing for its shortlist or interviews, or null ("Not announced"). */
  window: { text: string; source: Source } | null;
  /** The institute's shortlist notice, once released. */
  notice: { url: string; label: string } | null;
  updatedOn: string;
}

/** Last full check of the table (YYYY-MM-DD). */
export const IIM_SHORTLISTS_UPDATED = "2026-12-07";
/** First publication of /iim-shortlists-2027. Do not change. */
export const IIM_SHORTLISTS_PUBLISHED = "2026-12-07";

const FMS_PORTAL: Source = {
  kind: "official",
  title: "FMS / University of Delhi Online Admissions 2027 portal: important dates",
  url: "https://fmsadmissions.co.in/",
  year: 2026,
  retrievedAt: "2026-12-07",
};
const MDI_ADMISSIONS: Source = {
  kind: "official",
  title: "MDI Gurgaon PGDM admissions page (PGP 2027-29)",
  url: "https://mdi.ac.in/admissions/post-graduate-diploma-in-management-pgdm",
  year: 2026,
  retrievedAt: "2026-12-07",
};

const awaited = (slug: string, window: ShortlistRow["window"] = null): ShortlistRow => ({
  slug,
  status: "awaited",
  window,
  notice: null,
  updatedOn: "2026-12-07",
});

/** The 21 IIMs, in the order the table shows them (alphabetical, as the snapshot). */
export const IIM_SHORTLIST_ROWS: ShortlistRow[] = [
  awaited("iim-ahmedabad", { text: "Shortlist tentatively by the second week of January 2027", source: IIMA_POLICY_2027 }),
  awaited("iim-amritsar"),
  awaited("iim-bangalore"),
  awaited("iim-bodh-gaya"),
  awaited("iim-calcutta"),
  awaited("iim-indore", { text: "Shortlisted candidates informed in January 2027", source: IIM_INDORE_POLICY_2027 }),
  awaited("iim-jammu"),
  awaited("iim-kashipur"),
  awaited("iim-kozhikode"),
  awaited("iim-lucknow"),
  awaited("iim-mumbai"),
  awaited("iim-nagpur"),
  awaited("iim-raipur"),
  awaited("iim-ranchi"),
  awaited("iim-rohtak"),
  awaited("iim-sambalpur"),
  awaited("iim-shillong"),
  awaited("iim-sirmaur"),
  awaited("iim-tiruchirappalli"),
  awaited("iim-udaipur"),
  awaited("iim-visakhapatnam"),
];

/**
 * Top non-IIM institutes that admit on CAT and have a verified profile on the
 * site. `process` is their 2027-29 selection process in brief, from the
 * official document the snapshot cites (selectionSource).
 */
export const OTHER_SHORTLIST_ROWS: (ShortlistRow & { process: string })[] = [
  {
    ...awaited("fms-delhi", { text: "Interviews in the 2nd/3rd week of April 2027", source: FMS_PORTAL }),
    process: "SOP discussion, extempore and personal interview",
  },
  {
    ...awaited("mdi-gurgaon", { text: "WAT, GD and PI between February and April 2027", source: MDI_ADMISSIONS }),
    process: "WAT, GD, behavioural assessment test and PI",
  },
  { ...awaited("spjimr-mumbai"), process: "Profile-based shortlist, then two rounds of group interviews" },
  { ...awaited("iift-delhi"), process: "Group discussion and personal interview" },
];

/** What the shortlist calls you to, from the stage the IIM's own policy names ("WAT + PI through CAP 2026"). */
export function shortlistFormat(c: CompositePolicy): string {
  const l = c.stageLabel;
  const parts: string[] = [];
  if (/\bAWT\b|Analytical Writing/i.test(l)) parts.push("AWT");
  else if (/\bWAT\b|Writ(ing|ten) Ability/i.test(l)) parts.push("WAT");
  if (/\bGD\b|Group Discussion/i.test(l)) parts.push("GD");
  parts.push("PI");
  const format = parts.join(" + ");
  return c.commonProcess ? `${format} through ${c.commonProcess}` : format;
}
