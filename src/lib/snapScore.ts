/**
 * SNAP raw-score arithmetic for the calculator on /snap-2026-answer-key.
 *
 * Pure functions only. The marking comes from SIU's SNAP 2026 test structure
 * (snaptest.org/snap-exam-syllabus): 60 questions, 1 mark for a correct
 * answer, 25% of that (0.25) taken off for a wrong one, nothing for a question
 * left out. A raw score is not a percentile: SIU publishes percentiles with
 * the result, so nothing here estimates one.
 */

export interface SnapScheme {
  questions: number;
  correct: number;
  /** Marks taken off for a wrong answer (a positive number). */
  wrongPenalty: number;
}

export const SNAP_2026_SCHEME: SnapScheme = { questions: 60, correct: 1, wrongPenalty: 0.25 };

export interface SnapScore {
  correct: number;
  wrong: number;
  attempted: number;
  unattempted: number;
  /** Marks out of questions × correct; can be negative. */
  score: number;
  maxScore: number;
  /** Correct answers as a share of attempts, 0–100 (null when nothing was attempted). */
  accuracy: number | null;
}

export type SnapScoreResult = { ok: true; value: SnapScore } | { ok: false; error: string };

/** A whole number from 0 up, from what the student typed; "" counts as 0; anything else is null. */
export function parseCount(raw: string): number | null {
  const t = raw.trim();
  if (t === "") return 0;
  if (!/^\d+$/.test(t)) return null;
  return Number(t);
}

/** Round to two decimals without float noise (0.1 + 0.2 style). */
const round2 = (n: number) => Math.round(n * 100) / 100;

export function scoreSnap(correct: number, wrong: number, scheme: SnapScheme = SNAP_2026_SCHEME): SnapScoreResult {
  if (!Number.isInteger(correct) || !Number.isInteger(wrong) || correct < 0 || wrong < 0) {
    return { ok: false, error: "Enter whole numbers of correct and wrong answers." };
  }
  if (correct + wrong > scheme.questions) {
    return { ok: false, error: `Correct and wrong answers together can't be more than ${scheme.questions}.` };
  }
  const attempted = correct + wrong;
  return {
    ok: true,
    value: {
      correct,
      wrong,
      attempted,
      unattempted: scheme.questions - attempted,
      score: round2(correct * scheme.correct - wrong * scheme.wrongPenalty),
      maxScore: scheme.questions * scheme.correct,
      accuracy: attempted === 0 ? null : round2((correct / attempted) * 100),
    },
  };
}

/** From the two text fields; null while both are empty (nothing to show yet). */
export function scoreSnapFromInput(correctRaw: string, wrongRaw: string, scheme: SnapScheme = SNAP_2026_SCHEME): SnapScoreResult | null {
  if (correctRaw.trim() === "" && wrongRaw.trim() === "") return null;
  const correct = parseCount(correctRaw);
  const wrong = parseCount(wrongRaw);
  if (correct === null || wrong === null) return { ok: false, error: "Enter whole numbers of correct and wrong answers." };
  return scoreSnap(correct, wrong, scheme);
}

/** "42.75" / "40" / "−3.5", with a real minus sign. */
export function formatSnapScore(n: number): string {
  const s = Number.isInteger(n) ? String(Math.abs(n)) : Math.abs(n).toFixed(2).replace(/0$/, "");
  return n < 0 ? `−${s}` : s;
}
