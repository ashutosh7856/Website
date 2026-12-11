/**
 * XAT 2027 Part 1 score from the number of correct, wrong and unanswered
 * questions (XLRI, "XAT-2027: A Quick Overview"): +1 for a correct answer,
 * −0.25 for a wrong one, and −0.10 for each unanswered question after the
 * first 12. General Knowledge (Part 2) is scored separately and used only by
 * XLRI, so it is not part of this score.
 *
 * Worked in hundredths of a mark so the result never carries float noise.
 */

export const XAT_MARKING = Object.freeze({
  correct: 1,
  wrong: 0.25,
  unanswered: 0.1,
  /** Unanswered questions that cost nothing. */
  freeUnanswered: 12,
});

/** About 75 questions in Part 1 (26 + 21 + 28), per the overview; XLRI says "about". */
export const XAT_PART1_QUESTIONS = 75;

/** The most any one box accepts: well above the paper, to catch typos only. */
export const MAX_COUNT = 100;

export interface XatAttempt {
  correct: number;
  wrong: number;
  unanswered: number;
}

export interface XatScore extends XatAttempt {
  /** Unanswered questions beyond the first 12. */
  penalisedUnanswered: number;
  correctMarks: number;
  wrongMarks: number;
  unansweredMarks: number;
  total: number;
}

const isCount = (n: number) => Number.isInteger(n) && n >= 0 && n <= MAX_COUNT;

/** "" or whitespace is 0; anything else must be a whole number from 0 to 100. */
export function parseCount(raw: string): number | null {
  const s = raw.trim();
  if (s === "") return 0;
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return isCount(n) ? n : null;
}

export function xatScore({ correct, wrong, unanswered }: XatAttempt): XatScore | null {
  if (![correct, wrong, unanswered].every(isCount)) return null;
  const penalisedUnanswered = Math.max(0, unanswered - XAT_MARKING.freeUnanswered);
  const correctH = correct * 100;
  const wrongH = wrong * 25;
  const unansweredH = penalisedUnanswered * 10;
  return {
    correct,
    wrong,
    unanswered,
    penalisedUnanswered,
    correctMarks: correctH / 100,
    wrongMarks: wrongH / 100,
    unansweredMarks: unansweredH / 100,
    total: (correctH - wrongH - unansweredH) / 100,
  };
}

/** 41.5 → "41.50", −2.1 → "−2.10" (true minus sign). */
export function formatMarks(n: number): string {
  const s = Math.abs(n).toFixed(2);
  return n < 0 ? `−${s}` : s;
}
