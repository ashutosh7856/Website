import type { Source } from "@/api/mba";
import { CAT_2026_KEY_DATES } from "@/lib/mbaPublic";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";

/**
 * CAT 2026 result tracker, for /cat-2026-result. THE ONE PLACE TO UPDATE.
 *
 * When something happens (objection window opens, final key, result, IIM
 * shortlists):
 *   1. change that milestone's `status` (and `when` once the date is official),
 *   2. when the result is declared, set RESULT_DECLARED_ON to the day it came
 *      out (YYYY-MM-DD) — the page's opening answer switches automatically,
 *   3. set CAT_2026_RESULT_UPDATED to today (YYYY-MM-DD).
 *
 * Rules: a date goes in `when` only once the CAT Centre (iimcat.ac.in) or the
 * institute has announced it. Until then say "Not announced" or quote the
 * bulletin's own words. Every milestone keeps its source.
 *
 * A milestone with a `window` and no `status` works out Open / Done from the
 * visitor's date after the page loads (useToday), so the objection window
 * flips without an edit; the prerendered page uses the build date.
 */

export type MilestoneStatus = "done" | "open" | "awaited";

export interface ResultMilestone {
  id: string;
  label: string;
  /** Shown as the date column: the official date, or why there is none. */
  when: string;
  detail: string;
  /** Set by hand. Leave out only when `window` should decide. */
  status?: MilestoneStatus;
  /** First and last day (YYYY-MM-DD) of a dated window, for automatic status. */
  window?: { from: string; to: string };
  /** False when the date is the CAT Centre's notice as reported, not a document we could check. */
  verified: boolean;
  source: Source;
  /** An internal page with more on this step. */
  link?: { to: string; label: string };
}

/** Last time anyone checked the timeline against iimcat.ac.in (YYYY-MM-DD). */
export const CAT_2026_RESULT_UPDATED = "2026-12-07";
/** First publication of /cat-2026-result. Do not change. */
export const CAT_2026_RESULT_PUBLISHED = "2026-12-07";
/** The day the CAT Centre declared the result (YYYY-MM-DD), or null while it is awaited. */
export const RESULT_DECLARED_ON: string | null = null;

const keyDate = (label: string) => CAT_2026_KEY_DATES.find((d) => d.label === label);
const BULLETIN = keyDate("Admit card download")!.source;
const PRESS = keyDate("Exam date")!.source;

export const CAT_WEBSITE: Source = {
  kind: "official",
  title: "CAT 2026 official website (iimcat.ac.in): candidate login, notices, response sheet and scorecard",
  url: "https://iimcat.ac.in/",
  year: 2026,
  retrievedAt: CAT_2026_RESULT_UPDATED,
};

/** The CAT Centre's own description of scaled scores and percentiles for CAT 2026. */
export const CAT_2026_SCALING: Source = {
  kind: "official",
  title: "CAT 2026 Scaled Score Calculation and Percentile Score Calculation (CAT Centre, IIM Indore)",
  url: "https://cdn.digialm.com/per/g06/pub/32842/EForms/image/CAT2026/Scaled_Score_Calculation.pdf",
  year: 2026,
  retrievedAt: "2026-12-07",
};

/** How the last checked result was released: scorecards in the CAT login, then IIM shortlists. */
export const CAT_2023_RESULT_RELEASE: Source = {
  kind: "official",
  title: "CAT 2023 Result Media Release, CAT Centre, IIM Lucknow (21 Dec 2023)",
  url: "https://cdn.digialm.com/per/g01/pub/756/ASM/WebPortal/12/PDF/Media_Release_CAT_2023_21st_Dec_2023.pdf",
  year: 2023,
  retrievedAt: "2026-12-07",
};

export const IIMA_POLICY_2027: Source = {
  kind: "official",
  title: "IIM Ahmedabad: Admission Policy for PGP 2027-29 Batch (Domestic)",
  url: "https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf",
  year: 2026,
  retrievedAt: "2026-12-07",
};

export const IIM_INDORE_POLICY_2027: Source = {
  kind: "official",
  title: "IIM Indore: Two-Year PGP 2027-29 Batch Admission Procedure for CAT 2026 Applicants",
  url: "https://iimidr.ac.in/wp-content/uploads/2026/11/Admissions-Procedure-PGP-2027-29-Batch.pdf",
  year: 2026,
  retrievedAt: "2026-12-07",
};

export const CAT_2026_SCORE_VALID_UNTIL = keyDate("Score valid until")?.value ?? "31 Dec 2027";

export const CAT_2026_TIMELINE: ResultMilestone[] = [
  {
    id: "exam",
    label: "CAT 2026 exam",
    when: "29 Nov 2026, three sessions",
    detail: "Conducted by IIM Indore in three sessions on one day.",
    status: "done",
    verified: true,
    source: PRESS,
  },
  {
    id: "response-sheet",
    label: "Response sheets and provisional answer key",
    when: "3 Dec 2026",
    detail: "Each candidate's own questions, marked answers and the provisional key, in the iimcat.ac.in login.",
    status: "done",
    verified: false,
    source: CAT_WEBSITE,
    link: { to: "/mba-resources/cat-response-sheet", label: "How to download the response sheet" },
  },
  {
    id: "objections",
    label: "Objections to the provisional key",
    when: "8 Dec 2026 (12 noon) to 10 Dec 2026 (11:55 PM)",
    detail: "Challenge a question by its Question ID in the iimcat.ac.in login, with the fee per question shown on the form.",
    window: { from: "2026-12-08", to: "2026-12-10" },
    verified: false,
    source: CAT_WEBSITE,
    link: { to: MBA_PATHS.answerKey, label: "CAT 2026 answer key with solutions" },
  },
  {
    id: "final-key",
    label: "Final answer key",
    when: "Not announced",
    detail: "Published after the objections are reviewed. Your raw score is worked out on this key.",
    status: "awaited",
    verified: true,
    source: CAT_WEBSITE,
  },
  {
    id: "result",
    label: "CAT 2026 result",
    when: "“Likely to be declared by the First week of January, 2027” (bulletin); no exact date announced",
    detail: "Scaled scores and percentiles, section-wise and overall. Candidates may also be told by SMS.",
    status: "awaited",
    verified: true,
    source: BULLETIN,
  },
  {
    id: "scorecard",
    label: "Scorecard download",
    when: `From the result until ${CAT_2026_SCORE_VALID_UNTIL}`,
    detail: "Scorecards are made accessible on the CAT website, in your login, for as long as the score is valid.",
    status: "awaited",
    verified: true,
    source: BULLETIN,
  },
  {
    id: "shortlists",
    label: "IIM interview shortlists",
    when: "After the result. IIM Ahmedabad: tentatively by the second week of January 2027; IIM Indore: January 2027",
    detail: "Each IIM releases its own list on its website and by email. Other IIMs have not announced dates.",
    status: "awaited",
    verified: true,
    source: IIMA_POLICY_2027,
    link: { to: MBA_PATHS.shortlists2027, label: "IIM shortlist tracker 2027" },
  },
];

/** A milestone's status on `today` (YYYY-MM-DD): the hand-set status, else from its window. */
export function milestoneStatus(m: ResultMilestone, today: string): MilestoneStatus {
  if (m.status) return m.status;
  if (!m.window) return "awaited";
  if (today < m.window.from) return "awaited";
  if (today > m.window.to) return "done";
  return "open";
}

export const STATUS_LABEL: Record<MilestoneStatus, string> = {
  done: "Done",
  open: "Open now",
  awaited: "Awaited",
};

/** Every official document the page relies on. */
export const CAT_2026_RESULT_SOURCES: Source[] = [
  BULLETIN,
  PRESS,
  CAT_2026_SCALING,
  CAT_2023_RESULT_RELEASE,
  IIMA_POLICY_2027,
  IIM_INDORE_POLICY_2027,
  CAT_WEBSITE,
];
