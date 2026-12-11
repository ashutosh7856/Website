import { JEE_SUBJECTS, MARKING, SECTION_QUESTIONS } from "@/content/jeeMain2027AnswerKey";
import { estimateFromMarks, MAX_MARKS, type MarksEstimate } from "@/lib/jeeMarksPercentile";

/**
 * JEE Main Paper 1 score from correct and wrong counts, for
 * /jee-main-score-calculator. Pure functions: the marking (+4, −1, 0) and the
 * pattern (20 MCQ + 5 numerical per subject) come from
 * src/content/jeeMain2027AnswerKey.ts, the percentile and rank estimate from
 * src/lib/jeeMarksPercentile.ts.
 */

export type Subject = (typeof JEE_SUBJECTS)[number];
export type SectionKey = keyof typeof SECTION_QUESTIONS;

/** What the student typed: counts as text, "" meaning none. */
export interface SectionInput {
  correct: string;
  wrong: string;
}
export type SubjectInput = Record<SectionKey, SectionInput>;
export type ScoreInput = Record<Subject, SubjectInput>;

export interface SectionScore {
  questions: number;
  correct: number;
  wrong: number;
  unanswered: number;
  marks: number;
  /** Why the counts cannot be scored, or null. */
  error: string | null;
}

export interface SubjectScore {
  subject: Subject;
  sections: Record<SectionKey, SectionScore>;
  /** Out of 100; null while a section has an error. */
  marks: number | null;
}

export interface ScoreResult {
  subjects: SubjectScore[];
  /** Out of 300 (can be negative); null while any section has an error. */
  total: number | null;
  /** Percentile and rank ranges from past sessions, for totals from 0 to 300. */
  estimate: MarksEstimate | null;
  /** Nothing typed yet. */
  empty: boolean;
}

export const SUBJECT_MAX = (SECTION_QUESTIONS.A + SECTION_QUESTIONS.B) * MARKING.correct;
export const TOTAL_QUESTIONS = JEE_SUBJECTS.length * (SECTION_QUESTIONS.A + SECTION_QUESTIONS.B);

export function emptyScoreInput(): ScoreInput {
  const section = (): SectionInput => ({ correct: "", wrong: "" });
  return Object.fromEntries(JEE_SUBJECTS.map((s) => [s, { A: section(), B: section() }])) as ScoreInput;
}

/** A typed count: "" is 0, whole numbers only, otherwise null. */
export function parseCount(text: string): number | null {
  const t = text.trim();
  if (t === "") return 0;
  if (!/^\d{1,3}$/.test(t)) return null;
  return Number(t);
}

export function scoreSection(input: SectionInput, questions: number): SectionScore {
  const correct = parseCount(input.correct);
  const wrong = parseCount(input.wrong);
  const base = { questions, correct: correct ?? 0, wrong: wrong ?? 0 };
  let error: string | null = null;
  if (correct === null || wrong === null) error = "Enter whole numbers only.";
  else if (correct + wrong > questions) error = `Correct and wrong together can be at most ${questions}.`;
  if (error) return { ...base, unanswered: 0, marks: 0, error };
  return {
    ...base,
    unanswered: questions - base.correct - base.wrong,
    marks: base.correct * MARKING.correct + base.wrong * MARKING.wrong,
    error: null,
  };
}

export function scoreSubject(subject: Subject, input: SubjectInput): SubjectScore {
  const A = scoreSection(input.A, SECTION_QUESTIONS.A);
  const B = scoreSection(input.B, SECTION_QUESTIONS.B);
  return { subject, sections: { A, B }, marks: A.error || B.error ? null : A.marks + B.marks };
}

export function scoreJeeMain(input: ScoreInput): ScoreResult {
  const subjects = JEE_SUBJECTS.map((s) => scoreSubject(s, input[s]));
  const empty = JEE_SUBJECTS.every((s) => (["A", "B"] as const).every((k) => !input[s][k].correct.trim() && !input[s][k].wrong.trim()));
  const total = subjects.some((s) => s.marks === null) ? null : subjects.reduce((sum, s) => sum + (s.marks ?? 0), 0);
  const estimate = total !== null && total >= 0 && total <= MAX_MARKS ? estimateFromMarks(total) : null;
  return { subjects, total, estimate, empty };
}

/** Analytics bucket for a total: 20-mark bands, or "below 0". */
export function totalBucket(total: number): string {
  if (total < 0) return "below 0";
  const bucket = Math.floor(total / 20) * 20;
  return `${bucket}-${Math.min(bucket + 19, MAX_MARKS)}`;
}
