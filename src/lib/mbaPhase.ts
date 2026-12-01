import type { MbaDashboard, MbaPhase } from '@/api/mba';

/**
 * Where the student is in the admission season. The API derives it
 * (procounsel-neet-api api/mba/phase.py) and sends `phase`; an older API that
 * does not send it is handled here from the exam date, so the dashboard never
 * says "CAT is today" after the exam, whichever side deploys first.
 */

/** Today in India time, YYYY-MM-DD (the API's calendar). */
export const todayIst = (now = Date.now()) => new Date(now + 5.5 * 3_600_000).toISOString().slice(0, 10);

export interface PhaseView {
  phase: MbaPhase;
  /** The exam date the phase is measured from (profile date, else the official CAT date). */
  examDate: string | null;
  /** "CAT" or "your exam". */
  examLabel: string;
}

export function resolvePhase(
  d: Pick<MbaDashboard, 'phase' | 'examDate' | 'examLabel' | 'profile'>,
  today = todayIst(),
): PhaseView {
  const examDate = d.examDate ?? d.profile?.examDate ?? null;
  const examLabel = d.examLabel ?? 'CAT';
  if (d.phase) return { phase: d.phase, examDate, examLabel };
  if (!examDate || today < examDate) return { phase: 'preparing', examDate, examLabel };
  return { phase: today === examDate ? 'exam_day' : 'awaiting_result', examDate, examLabel };
}

/** The exam is behind the student (exam day itself not included). */
export const isPostExam = (phase: MbaPhase) => phase !== 'preparing' && phase !== 'exam_day';

/** What to do once the exam is written: the three links the post-exam hero offers. */
export const POST_EXAM_ACTIONS: { label: string; to: string }[] = [
  { label: 'Estimate my percentile', to: '/cat-percentile-predictor' },
  { label: 'Colleges for my percentile', to: '/mba/colleges' },
  { label: 'Interview prep (WAT, GD, PI)', to: '/mba/gdpi' },
];
