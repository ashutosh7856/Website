import type { Source } from "@/api/mba";

/**
 * Where the CAT 2026 cycle stands on a given day, for copy that must not call a
 * past exam "upcoming". Pages decide with BUILD_DATE (the prerendered HTML and
 * the browser's first render then agree) and may refine with useToday() after
 * mount (see lib/clientReady).
 *
 * Kept free of the MBA snapshot on purpose: the home page imports this, and the
 * home page is in the entry chunk.
 *
 * Dates after the exam: the CAT Centre's announcements on iimcat.ac.in, which
 * blocks automated checks, so the copy asks readers to confirm exact times in
 * their candidate login. No result date is official: the CAT 2026 bulletin only
 * says it is "likely to be declared by the First week of January, 2027". Never
 * turn that into a fixed date, and never guess CAT 2027's date.
 */

export const CAT_2026_DATES = {
  exam: "2026-11-29",
  /** Candidate response sheets and the provisional answer key. */
  keyReleased: "2026-12-03",
  objectionsOpen: "2026-12-08",
  objectionsClose: "2026-12-10",
  /**
   * Last day we still say "result awaited" without knowing. After it the copy
   * turns neutral ("shortlists and WAT-PI season") instead of guessing whether
   * the result is out.
   */
  resultAwaitedUntil: "2027-01-07",
  /** The home strip stops talking about CAT 2026 after this. */
  seasonEnds: "2027-01-28",
} as const;

export const CAT_2026_WEBSITE: Source = {
  kind: "official",
  title: "CAT 2026 official website (iimcat.ac.in): response sheet, provisional answer key and objections",
  url: "https://iimcat.ac.in/",
  year: 2026,
  retrievedAt: "2026-12-07",
};

export type CatPhase =
  | "before"
  | "examDay"
  /** Held; response sheets not out yet. */
  | "held"
  /** Response sheets and the provisional key are out; objections not open yet. */
  | "keyOut"
  | "objections"
  | "resultAwaited"
  /** Past the bulletin's "first week of January": result may or may not be out. */
  | "selection";

export function catPhase(today: string): CatPhase {
  const d = CAT_2026_DATES;
  if (today < d.exam) return "before";
  if (today === d.exam) return "examDay";
  if (today < d.keyReleased) return "held";
  if (today < d.objectionsOpen) return "keyOut";
  if (today <= d.objectionsClose) return "objections";
  if (today <= d.resultAwaitedUntil) return "resultAwaited";
  return "selection";
}

const nextDay = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/**
 * The day the copy for the current phase first went live: the honest "last
 * updated" date for a page whose wording follows catPhase(). Null before the
 * exam, when nothing has changed yet.
 */
export function catPhaseSince(today: string): string | null {
  const d = CAT_2026_DATES;
  switch (catPhase(today)) {
    case "before":
      return null;
    case "examDay":
    case "held":
      return d.exam;
    case "keyOut":
      return d.keyReleased;
    case "objections":
      return d.objectionsOpen;
    case "resultAwaited":
      return nextDay(d.objectionsClose);
    case "selection":
      return nextDay(d.resultAwaitedUntil);
  }
}

/** The later of a page's data date and the day its CAT-phase copy last changed. */
export function catPageUpdated(today: string, dataIso: string | undefined): string | undefined {
  // The CAT dates a page shows were last verified on CAT_2026_WEBSITE.retrievedAt.
  const verified = CAT_2026_WEBSITE.retrievedAt;
  if (verified && (!dataIso || verified > dataIso)) dataIso = verified;
  const since = catPhaseSince(today);
  if (!since) return dataIso;
  if (!dataIso) return since;
  return since > dataIso ? since : dataIso;
}

/** True once the exam day is over. */
export const catHeld = (today: string): boolean => today > CAT_2026_DATES.exam;

/** Whole days from one ISO date to another (negative if `to` is earlier). Timezone-free. */
export function isoDaysBetween(from: string, to: string): number {
  const utc = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

export interface CatDateRow {
  label: string;
  value: string;
  tentative?: boolean;
  source: Source;
}

/** CAT 2026 after the exam, in order. Pair with CAT_2026_KEY_DATES (lib/mbaPublic), whose "Result" row is the bulletin's. */
export const CAT_2026_AFTER_EXAM: CatDateRow[] = [
  {
    label: "Response sheet and provisional answer key",
    value: "Released 3 Dec 2026 in the candidate login on iimcat.ac.in",
    source: CAT_2026_WEBSITE,
  },
  {
    label: "Objection window",
    value: "8 Dec 2026 (12 noon) to 10 Dec 2026 (11:55 PM), as announced on iimcat.ac.in; confirm the closing time in your login",
    source: CAT_2026_WEBSITE,
  },
  {
    label: "Final answer key",
    value: "Not announced yet; it follows the review of objections",
    tentative: true,
    source: CAT_2026_WEBSITE,
  },
];

/** "8–10 Dec 2026 (closes 11:55 PM on 10 Dec)" — one phrase for banners and FAQs. */
export const CAT_2026_OBJECTION_WINDOW = "8 Dec 2026 (12 noon) to 10 Dec 2026 (11:55 PM)";
