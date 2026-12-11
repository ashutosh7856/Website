import { JEE_SESSION1 } from "@/data/homeExams";

/**
 * JEE Main 2027 Session 1 answer key, for /jee-main-2027-answer-key.
 *
 * Facts and where they come from:
 * - Challenge fee (₹200 per question, non-refundable, online), the key and
 *   response sheets shown for two to three days, and the marking (+4, −1 in
 *   both Section A and Section B, 0 unanswered; a dropped question gives +4
 *   to everyone in that shift): NTA, JEE (Main) 2026 Information Bulletin,
 *   sections 2.4 and 5.6 (cdnbbsr.s3waas.gov.in, NTA's document host). The
 *   2027 bulletin's rules should be checked when quoting it.
 * - Past dates (Session 1, Paper 1): 2025 provisional key 4 Feb, objections
 *   to 6 Feb, final key 10 Feb; 2026 provisional key 4 Feb, objections to
 *   6 Feb, final key 16 Feb (with the result). Reported from NTA's notices by
 *   Careers360, India TV, Free Press Journal and Physics Wallah, which agree.
 * - 2027 exam days: JEE_SESSION1 (NTA notice of 24 Oct 2026).
 *
 * When NTA publishes the key: set OFFICIAL_KEY.keyOut and its three lines
 * (every shift then shows the key as out), and add NTA's per-shift links to
 * SHIFT_KEY_LINKS if it publishes them.
 */

export const UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const TITLE = "JEE Main 2027 Answer Key Session 1: Shift-wise";
export const DESCRIPTION =
  "JEE Main 2027 Session 1 answer key: when NTA releases it (expected early Feb 2027), shift-wise status, how to object (₹200 a question) and calculate your score.";
export const H1 = "JEE Main 2027 Answer Key (Session 1): Shift-wise";

export const OFFICIAL_SITE = { label: "jeemain.nta.nic.in", url: "https://jeemain.nta.nic.in/" };
export const BULLETIN_2026_URL =
  "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/11/202511021649722475.pdf";

export const CHALLENGE_FEE = "₹200";

/** Where the official key stands. Flip these on the day NTA publishes. */
export const OFFICIAL_KEY: {
  keyOut: boolean;
  provisional: string;
  objections: string;
  final: string;
} = {
  keyOut: false,
  provisional: "Not out yet. Expected in early February 2027",
  objections: "Opens with the provisional key, usually for 2 to 3 days",
  final: "After objections are reviewed, before or with the result",
};

export type ShiftStatus = "awaited" | "released";

export interface ShiftKey {
  /** ISO date of the exam day. */
  date: string;
  shift: 1 | 2;
  status: ShiftStatus;
  /** NTA's link for this shift's key, once there is one. */
  url?: string;
}

/** Paper 1 exam days of Session 1 (must match JEE_SESSION1). */
export const EXAM_DAYS = ["2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-24", "2027-01-28"];

/** NTA's link per shift, keyed "2027-01-20#1", if it publishes one; otherwise the key is in the candidate login. */
export const SHIFT_KEY_LINKS: Record<string, string> = {};

/** Every shift shows "released" once OFFICIAL_KEY.keyOut is set (NTA publishes all shifts together). */
export const SHIFT_KEYS: ShiftKey[] = EXAM_DAYS.flatMap((date) =>
  ([1, 2] as const).map((shift) => {
    const url = SHIFT_KEY_LINKS[`${date}#${shift}`];
    const status: ShiftStatus = url || OFFICIAL_KEY.keyOut ? "released" : "awaited";
    return url ? { date, shift, status, url } : { date, shift, status };
  }),
);

export const SESSION_LABEL = JEE_SESSION1.long;

/** "Wed, 20 Jan" for the shift table. */
export function examDayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

/** Past Session 1 timelines (Paper 1), to show when the 2027 key is likely. */
export const PAST_TIMELINE: { step: string; y2025: string; y2026: string }[] = [
  { step: "Provisional key and response sheets", y2025: "4 Feb 2025", y2026: "4 Feb 2026" },
  { step: "Last day to raise objections", y2025: "6 Feb 2025", y2026: "6 Feb 2026" },
  { step: "Final answer key", y2025: "10 Feb 2025", y2026: "16 Feb 2026" },
];

/** Paper 1 marking (NTA 2026 bulletin): the same in Section A (MCQ) and Section B (numerical). */
export const MARKING = { correct: 4, wrong: -1, unanswered: 0, dropped: 4 } as const;

/** Paper 1 pattern: Physics, Chemistry and Mathematics, each 20 MCQs + 5 numerical, all compulsory. */
export const JEE_SUBJECTS = ["Physics", "Chemistry", "Mathematics"] as const;
export const SECTION_QUESTIONS = { A: 20, B: 5 } as const;

export const SCORE_RULES: { answer: string; marks: string }[] = [
  { answer: "Correct answer (MCQ or numerical)", marks: "+4" },
  { answer: "Wrong answer (MCQ or numerical)", marks: "−1" },
  { answer: "Not answered, or marked for review without an answer", marks: "0" },
  { answer: "Question dropped by NTA", marks: "+4 to everyone in that shift" },
];
