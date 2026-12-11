/**
 * XAT 2027 answer key, response sheet and score calculator, for
 * /xat-2027-answer-key.
 *
 * Facts and where they come from:
 * - Exam on Sunday 3 January 2027, 2:00 pm to 5:00 pm; result "last week of
 *   January, 2027"; score card downloadable 31 Jan to 30 Jun 2027: XAT 2027
 *   Bulletin (xatonline.in/assets/pdf/xat-bulletin-2027.pdf) and the timeline
 *   on xatonline.in (checked 11 Dec 2026).
 * - Pattern and marking: "XAT-2027: A Quick Overview"
 *   (xatonline.in/assets/pdf/xat-2027-overview.pdf). Part 1, one 170-minute
 *   block: Verbal Ability and Logical Reasoning about 26 questions, Decision
 *   Making about 21, Quantitative Aptitude and Data Interpretation about 28.
 *   Part 2, General Knowledge: about 20 questions in 10 minutes. Part 1: +1
 *   correct, −0.25 incorrect, −0.10 for each unattempted question after 12
 *   unattempted questions. GK: +1, no negative marking, and its score is used
 *   only by XLRI in its final selection. The xatonline.in notice says the
 *   penalty-free limit was raised from 8 to 12 questions for 2027.
 * - Past dates, reported by Careers360 news with a second outlet agreeing:
 *   XAT 2026 (exam 4 Jan 2026): response sheet 6 Jan (Careers360, Free Press
 *   Journal), provisional key 9 Jan (Careers360, Outlook India), result
 *   16 Jan (Careers360, CollegeDekho). XAT 2025 (exam 5 Jan 2025): response
 *   sheet 7 Jan (Careers360, Telangana Today), provisional key 10 Jan
 *   (Careers360, Free Press Journal, Physics Wallah), result 17 Jan
 *   (Careers360, Free Press Journal, Scroll).
 * - Objections: raised online at xatonline.in with supporting documents
 *   (Careers360, 2026 and 2025). No fee or window length is stated here
 *   because the sources do not agree on one.
 *
 * Left out because no year-labelled, sourced figures were found: XAT score vs
 * percentile (outlets publish only "expected" tables) and XLRI cut-offs
 * (XLRI does not publish them).
 *
 * On the day XLRI publishes something: set that step's `status` to "out", put
 * the date in `when` and, if there is a public link, `url`.
 */

export const UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const TITLE = "XAT 2027 Answer Key & Score Calculator";
export const H1 = "XAT 2027 Answer Key, Response Sheet and Score Calculator";
export const DESCRIPTION =
  "XAT 2027 answer key and response sheet status, past release dates, the marking scheme and a score calculator with the unanswered-question penalty.";

export const OFFICIAL_SITE = { label: "xatonline.in", url: "https://xatonline.in/" };
export const BULLETIN_URL = "https://xatonline.in/assets/pdf/xat-bulletin-2027.pdf";
export const OVERVIEW_URL = "https://xatonline.in/assets/pdf/xat-2027-overview.pdf";

export const EXAM = {
  iso: "2027-01-03",
  label: "Sunday, 3 January 2027",
  time: "2:00 pm to 5:00 pm",
  resultWindow: "last week of January 2027",
  scorecardWindow: "31 January to 30 June 2027",
};

export type StepStatus = "awaited" | "out";

export interface KeyStep {
  id: "response-sheet" | "provisional-key" | "final-key" | "result";
  label: string;
  status: StepStatus;
  /** When it came out, or what to expect while it is awaited. */
  when: string;
  /** XLRI's public link, once there is one; otherwise it is in the candidate login. */
  url?: string;
}

/** Where XAT 2027 stands. Flip a step to "out" on the day XLRI publishes it. */
export const KEY_STEPS: KeyStep[] = [
  {
    id: "response-sheet",
    label: "Response sheet",
    status: "awaited",
    when: "Expected around 5 January 2027. In 2025 and 2026 it came two days after the exam.",
  },
  {
    id: "provisional-key",
    label: "Provisional answer key",
    status: "awaited",
    when: "Expected around 8 January 2027, with a short window to raise objections. In 2025 and 2026 it came five days after the exam.",
  },
  {
    id: "final-key",
    label: "Final answer key",
    status: "awaited",
    when: "After XLRI reviews the objections.",
  },
  {
    id: "result",
    label: "Result and score card",
    status: "awaited",
    when: "XLRI's bulletin says the last week of January 2027. In 2025 and 2026 the result came earlier, on 17 and 16 January.",
  },
];

/** Past XAT timelines, to show when the 2027 key is likely. */
export const PAST_TIMELINE: { step: string; y2025: string; y2026: string }[] = [
  { step: "Exam", y2025: "5 Jan 2025", y2026: "4 Jan 2026" },
  { step: "Response sheet", y2025: "7 Jan 2025", y2026: "6 Jan 2026" },
  { step: "Provisional answer key", y2025: "10 Jan 2025", y2026: "9 Jan 2026" },
  { step: "Result", y2025: "17 Jan 2025", y2026: "16 Jan 2026" },
];

export interface XatSection {
  name: string;
  part: 1 | 2;
  questions: string;
  scored: boolean;
}

export const SECTIONS: XatSection[] = [
  { name: "Verbal Ability and Logical Reasoning", part: 1, questions: "About 26", scored: true },
  { name: "Decision Making", part: 1, questions: "About 21", scored: true },
  { name: "Quantitative Aptitude and Data Interpretation", part: 1, questions: "About 28", scored: true },
  { name: "General Knowledge", part: 2, questions: "About 20", scored: false },
];

export const SCORE_RULES: { answer: string; marks: string }[] = [
  { answer: "Correct answer (Part 1)", marks: "+1" },
  { answer: "Wrong answer (Part 1)", marks: "−0.25" },
  { answer: "Each unanswered question after the first 12 (Part 1)", marks: "−0.10" },
  { answer: "Unanswered, up to 12 questions (Part 1)", marks: "0" },
  { answer: "General Knowledge (Part 2)", marks: "+1, no negative marking" },
];

export const SOURCES: { title: string; url: string }[] = [
  { title: "XAT 2027 Bulletin, XLRI", url: BULLETIN_URL },
  { title: "XAT-2027: A Quick Overview (pattern and marking), XLRI", url: OVERVIEW_URL },
  { title: "XAT 2027 important dates, xatonline.in", url: OFFICIAL_SITE.url },
];
