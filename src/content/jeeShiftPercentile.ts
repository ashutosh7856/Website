/**
 * JEE Main 2026 shift-wise marks vs percentile, for
 * /jee-main-shift-wise-percentile-predictor (helpers in
 * src/lib/jeeShiftPercentile.ts).
 *
 * NTA publishes percentiles only, never marks against percentile. Each point
 * below says: in this shift, about this many marks (out of 300) reached this
 * percentile. Copied as published by education sites, read 13 Dec 2026:
 *
 * - Session 1 (January, 10 shifts): Careers360, "JEE Mains 2026 Marks vs
 *   Percentile", tables "Shift Wise Marks vs Percentile Vs Rank ... (99.9 to
 *   99 Percentile)" and "(90-99 Percentile)"
 *   (engineering.careers360.com/articles/jee-mains-2026-marks-vs-percentile).
 *   Cross-checked: Collegedunia, "Marks vs Percentile vs Rank in JEE Main
 *   2026" (collegedunia.com/articles/e-301-marks-vs-percentile-vs-rank-in-jee-main-2026)
 *   prints the same 99–97 percentile marks for all 10 shifts, and Careers360's
 *   "January attempt" article repeats the 99/95/90 columns. Vedantu's and
 *   CollegeDekho's shift tables are pre-result expectations (Vedantu's 24 and
 *   28 Jan rows are wide guesses up to 300) and are not used.
 * - Session 2 (April, 9 shifts): Careers360, "JEE Main 2026 Session 2 Marks
 *   vs Percentile: Shift-wise Analysis"
 *   (engineering.careers360.com/articles/jee-main-2026-session-2-marks-vs-percentile-shift-wise-analysis),
 *   published as 5-mark ranges for 99, 98, 95 and 90 percentile. Collegedunia
 *   (same article as above, and its "Marks vs Percentile in JEE Main 2026
 *   Session 2" article) prints different April figures; across all shifts
 *   they sit 8–16 marks above the overall 2026 table in
 *   src/content/jeeMarksVsPercentile.ts at 95–97 percentile, while the
 *   Careers360 ranges stay within about 8 marks of it, so Careers360 is kept.
 *
 * No 2025 shift-wise table with enough points was found, so only 2026 is
 * listed. Paper level is not taken from any site's "easy/tough" label (they
 * contradict each other and the result data); the page derives it from the
 * marks each shift needed for 99 percentile (fewer marks = tougher paper).
 *
 * Every figure is approximate and never shown as exact on the page.
 */

export interface ShiftPoint {
  /** The percentile reached. */
  percentile: number;
  /** Marks (out of 300) that reached it: one number, or a published range. */
  minMarks: number;
  maxMarks: number;
}

export interface JeeShift {
  /** Stable key, e.g. "2026-01-21-1". */
  id: string;
  session: 1 | 2;
  /** ISO date of the exam day. */
  date: string;
  /** "21 Jan" style label. */
  day: string;
  /** "Wed" style weekday. */
  weekday: string;
  shift: 1 | 2;
  /** Highest percentile first. */
  points: ShiftPoint[];
}

export interface JeeSession {
  session: 1 | 2;
  label: string;
  month: string;
  shifts: JeeShift[];
}

const S1_PERCENTILES = [99.9, 99.8, 99.7, 99.6, 99.5, 99.4, 99.3, 99.2, 99.1, 99, 98.5, 98, 97.5, 97, 96.5, 96, 95.5, 95, 94, 93, 92, 91, 90];

/** Session 1: marks per percentile in S1_PERCENTILES order, as published. */
const S1_MARKS: Record<string, number[]> = {
  "2026-01-21-1": [227, 210, 201, 192, 188, 181, 177, 174, 171, 167, 154, 144, 137, 130, 124, 120, 115, 110, 105, 99, 94, 90, 85],
  "2026-01-21-2": [234, 220, 209, 200, 193, 187, 182, 178, 174, 171, 157, 147, 139, 132, 127, 122, 117, 113, 106, 100, 93, 89, 84],
  "2026-01-22-1": [224, 207, 196, 187, 180, 174, 169, 165, 161, 158, 144, 134, 126, 120, 115, 110, 106, 101, 93, 88, 84, 79, 74],
  "2026-01-22-2": [223, 203, 191, 182, 176, 170, 166, 162, 158, 155, 143, 131, 126, 120, 115, 111, 107, 104, 97, 92, 88, 84, 81],
  "2026-01-23-1": [221, 204, 194, 186, 180, 174, 169, 165, 161, 158, 145, 135, 127, 121, 116, 111, 107, 103, 96, 89, 86, 81, 77],
  "2026-01-23-2": [228, 209, 199, 191, 184, 179, 175, 171, 167, 163, 150, 139, 132, 126, 120, 115, 111, 106, 100, 94, 88, 83, 79],
  "2026-01-24-1": [219, 204, 194, 187, 180, 175, 171, 168, 165, 162, 150, 141, 134, 127, 123, 118, 113, 109, 102, 96, 92, 86, 80],
  "2026-01-24-2": [231, 213, 200, 190, 183, 177, 172, 168, 164, 160, 146, 137, 128, 121, 115, 110, 104, 101, 93, 88, 81, 77, 73],
  "2026-01-28-1": [228, 209, 198, 188, 181, 177, 172, 168, 165, 161, 149, 138, 132, 126, 121, 114, 112, 109, 102, 96, 91, 86, 82],
  "2026-01-28-2": [226, 209, 196, 189, 182, 177, 173, 169, 165, 162, 150, 140, 133, 126, 123, 116, 112, 108, 103, 95, 91, 86, 85],
};

const S2_PERCENTILES = [99, 98, 95, 90];

/** Session 2: [min, max] marks per percentile in S2_PERCENTILES order, as published. */
const S2_MARKS: Record<string, [number, number][]> = {
  "2026-04-02-1": [[176, 180], [156, 160], [121, 125], [86, 90]],
  "2026-04-02-2": [[181, 185], [161, 165], [126, 130], [91, 95]],
  "2026-04-04-1": [[186, 190], [166, 170], [131, 135], [96, 100]],
  "2026-04-04-2": [[191, 195], [171, 175], [136, 140], [101, 105]],
  "2026-04-05-1": [[171, 175], [151, 155], [116, 120], [81, 85]],
  "2026-04-05-2": [[166, 170], [146, 150], [111, 115], [76, 80]],
  "2026-04-06-1": [[151, 155], [131, 135], [96, 100], [61, 65]],
  "2026-04-06-2": [[161, 165], [141, 145], [106, 110], [71, 75]],
  "2026-04-08-2": [[156, 160], [136, 140], [101, 105], [66, 70]],
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shiftFromKey(id: string, session: 1 | 2, points: ShiftPoint[]): JeeShift {
  const [y, m, d, s] = id.split("-").map(Number);
  // Dates as plain numbers: no time zone can move the day (prerender and browser agree).
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const date = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { id, session, date, day: `${d} ${MONTHS[m - 1]}`, weekday, shift: s as 1 | 2, points };
}

export const JEE_SHIFT_SESSIONS: JeeSession[] = [
  {
    session: 1,
    label: "Session 1 (January 2026)",
    month: "January",
    shifts: Object.entries(S1_MARKS).map(([id, marks]) =>
      shiftFromKey(
        id,
        1,
        marks.map((m, i) => ({ percentile: S1_PERCENTILES[i], minMarks: m, maxMarks: m })),
      ),
    ),
  },
  {
    session: 2,
    label: "Session 2 (April 2026)",
    month: "April",
    shifts: Object.entries(S2_MARKS).map(([id, ranges]) =>
      shiftFromKey(
        id,
        2,
        ranges.map(([min, max], i) => ({ percentile: S2_PERCENTILES[i], minMarks: min, maxMarks: max })),
      ),
    ),
  },
];

export const ALL_SHIFTS: JeeShift[] = JEE_SHIFT_SESSIONS.flatMap((s) => s.shifts);

/** The percentiles every shift has, for the all-shifts comparison table. */
export const COMPARE_PERCENTILES = [99, 98, 95, 90];

export const UPDATED = { iso: "2026-12-13", label: "13 Dec 2026" };

export const TITLE = "JEE Main 2027 Shift-wise Percentile Predictor";
export const DESCRIPTION =
  "Pick your JEE Main shift and enter your marks to see the percentile and rank range those marks reached in the same shift of the 2026 sessions.";
export const H1 = "JEE Main shift-wise marks vs percentile predictor";
