/**
 * SNAP 2026 answer key, score calculator and result date, for /snap-2026-answer-key.
 *
 * Facts and where they come from (checked 11 Dec 2026):
 * - Test dates (SNAP 01: 13 Dec, SNAP 02: 19 Dec, SNAP 03: 26 Dec 2026), admit
 *   cards (7, 11 and 18 Dec, after 3:00 PM), result on 12 Jan 2027, test
 *   timings only on the admit card: snaptest.org home page and
 *   snaptest.org/snap-important-dates. Result available until 12 Feb 2027,
 *   scores not open to appeal or revaluation, GE-PI shortlists on the overall
 *   SNAP percentile with each programme's own cut-off, merit list out of 100
 *   (SNAP scaled to 50, GE 10, PI 40): SNAP 2026 Bulletin
 *   (snaptest.org/documents/SNAP-2026-Bulletin.pdf, via the MBA snapshot).
 * - Pattern: snaptest.org/snap-exam-syllabus (Test Structure): General English
 *   10, Analytical & Logical Reasoning 20, Quantitative, DI & DS 20, Ethics,
 *   Morality and Values 10 (new for 2026); 60 questions, 1 mark each, 25%
 *   negative marking, 60 minutes, sections in any order, 20 minutes an hour
 *   extra for PwD candidates, up to three tests with the higher score used for
 *   the final percentile. The new section is also reported by Careers360
 *   (news.careers360.com, "SNAP 2026: ... new ethics, value section").
 * - No official answer key or response sheet: Careers360
 *   (careers360.com/mba/articles/snap-answer-key, "not released since 2020")
 *   and CollegeDekho (collegedekho.com/exam/snap/exam-dates) agree that SIU
 *   does not publish one and that only unofficial, memory-based keys appear.
 *   snaptest.org's own pages do not mention an answer key.
 * - SNAP 2025: tests on 6, 14 and 20 Dec 2025 (CollegeDekho, Careers360);
 *   result on 9 Jan 2026 (CollegeDekho, Latestly, Free Press Journal,
 *   Careers360 news).
 *
 * Left out on purpose: shift timings (sites print different "sample" times;
 * SIU puts them only on the admit card) and institute cut-offs (only expected
 * figures, or past figures that disagree between sites).
 *
 * When a test's key or our memory-based analysis goes up: set that test's
 * status to "released" in SNAP_TESTS (with its link if there is one).
 */

export const UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const TITLE = "SNAP 2026 Answer Key Test-wise: 13, 19, 26 Dec";
export const DESCRIPTION =
  "SNAP 2026 answer key status for Test 1, 2 and 3 (13, 19 and 26 Dec), a score calculator (+1, −0.25), the pattern and the result date: 12 Jan 2027.";
export const H1 = "SNAP 2026 Answer Key: Test-wise (13, 19 & 26 Dec)";

export const OFFICIAL_SITE = { label: "snaptest.org", url: "https://www.snaptest.org/" };
export const TEST_STRUCTURE_URL = "https://www.snaptest.org/snap-exam-syllabus";
export const IMPORTANT_DATES_URL = "https://www.snaptest.org/snap-important-dates";

export const RESULT = { iso: "2027-01-12", label: "12 January 2027", short: "12 Jan 2027", availableUntil: "12 February 2027" };

export type KeyStatus = "awaited" | "released";

export interface SnapTest {
  id: "snap-01" | "snap-02" | "snap-03";
  name: string;
  /** ISO date of the test. */
  date: string;
  /** ISO date the admit card went live. */
  admitCard: string;
  status: KeyStatus;
  /** Where the key for this test is, once there is one. */
  url?: string;
}

/** One row per test. Flip `status` (and add `url`) on the day a key is out. */
export const SNAP_TESTS: SnapTest[] = [
  { id: "snap-01", name: "Test 1 (SNAP 01)", date: "2026-12-13", admitCard: "2026-12-07", status: "awaited" },
  { id: "snap-02", name: "Test 2 (SNAP 02)", date: "2026-12-19", admitCard: "2026-12-11", status: "awaited" },
  { id: "snap-03", name: "Test 3 (SNAP 03)", date: "2026-12-26", admitCard: "2026-12-18", status: "awaited" },
];

/** "Sun, 13 Dec" for the test table. */
export function testDayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export const PATTERN: { section: string; questions: number; marks: number; isNew?: boolean }[] = [
  { section: "General English", questions: 10, marks: 10 },
  { section: "Analytical & Logical Reasoning", questions: 20, marks: 20 },
  { section: "Quantitative, Data Interpretation & Data Sufficiency", questions: 20, marks: 20 },
  { section: "Ethics, Morality and Values", questions: 10, marks: 10, isNew: true },
];

export const SCORE_RULES: { answer: string; marks: string }[] = [
  { answer: "Correct answer", marks: "+1" },
  { answer: "Wrong answer", marks: "−0.25" },
  { answer: "Not answered", marks: "0" },
];

/** SNAP 2025, to show how long the result takes after the last test. */
export const PAST_CYCLE: { step: string; value: string }[] = [
  { step: "SNAP 2025 tests", value: "6, 14 and 20 Dec 2025" },
  { step: "SNAP 2025 result", value: "9 Jan 2026" },
  { step: "SNAP 2026 tests", value: "13, 19 and 26 Dec 2026" },
  { step: "SNAP 2026 result (announced)", value: "12 Jan 2027" },
];
