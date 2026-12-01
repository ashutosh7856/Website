import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CalendarClock, Check, Headset, Pencil, Trophy } from 'lucide-react';
import {
  mbaErrorMessage,
  useUpdateMbaProfileDetails,
  type MbaDashboard,
  type MbaPhase,
  type MbaProfile,
  type ResultInfo,
} from '@/api/mba';
import { useCounsellorRequests, type CounsellorTopic } from '@/api/mbaApplications';
import { CatResultFields } from '@/components/mba/ProfileDetailsFields';
import { formatDate } from '@/components/mba/format';
import { catResultFrom, catSeasonYear, detailsDraftFrom, isEarlierCat, type DetailsErrors } from '@/lib/mbaProfileDetails';
import { trackEvent } from '@/lib/analytics';

/**
 * The dashboard after the exam: the season as four steps, and per step the
 * counsellor help that fits it. Which step is current comes from the API's
 * `phase` (exam date, entered CAT result, shortlist outcomes) — never a toggle.
 */

const STEPS: { phase: MbaPhase; label: string }[] = [
  { phase: 'awaiting_result', label: 'Waiting for results' },
  { phase: 'calls', label: 'Calls' },
  { phase: 'interviews', label: 'Interviews' },
  { phase: 'decisions', label: 'Decisions' },
];

export function SeasonStepper({ phase }: { phase: MbaPhase }) {
  const at = STEPS.findIndex((s) => s.phase === phase);
  return (
    <nav aria-label="Your admission season" className="ss-panel p-3 sm:p-4">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((s, i) => {
          const done = i < at;
          const current = i === at;
          return (
            <li
              key={s.phase}
              aria-current={current ? 'step' : undefined}
              className="flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-2"
              style={{ background: current ? 'var(--brand-purple-50)' : 'transparent' }}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-[Poppins] text-[11px] font-bold"
                style={{
                  background: current ? 'var(--brand-purple-500)' : done ? 'var(--green-600)' : '#E4E7F2',
                  color: current || done ? '#fff' : 'var(--neutral-500)',
                }}
                aria-hidden
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span
                className="min-w-0 font-[Poppins] text-[12.5px] leading-tight"
                style={{ fontWeight: current ? 700 : 500, color: current ? 'var(--ink)' : 'var(--neutral-500)' }}
              >
                {s.label}
                {done && <span className="sr-only"> (done)</span>}
                {current && <span className="sr-only"> (you are here)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const COUNSELLOR: Record<string, { topic: CounsellorTopic; title: string; detail: string; cta: string }> = {
  awaiting_result: {
    topic: 'shortlisting',
    title: 'Talk to a counsellor',
    detail: 'Not sure where to apply? A ProCounsel counsellor can help you shortlist colleges for your likely percentile.',
    cta: 'Request a call',
  },
  calls: {
    topic: 'applications',
    title: 'Talk to a counsellor',
    detail: 'Forms, documents and deadlines across colleges: get a counsellor to check them with you.',
    cta: 'Request a call',
  },
  interviews: {
    topic: 'mock_interview',
    title: 'Mock interview with a counsellor',
    detail: 'Pick up to three slots and a ProCounsel counsellor will call to confirm a 30–45 minute mock interview.',
    cta: 'Book a mock interview',
  },
  decisions: {
    topic: 'other',
    title: 'Talk to a counsellor',
    detail: 'Weighing an admit against a waitlist or another offer? Talk it through with a counsellor.',
    cta: 'Request a call',
  },
};

/** "Talk to a counsellor", worded for the phase; opens the existing request form on My Shortlist. */
export function CounsellorCard({ phase }: { phase: MbaPhase }) {
  const copy = COUNSELLOR[phase] ?? COUNSELLOR.awaiting_result;
  const requests = useCounsellorRequests();
  const active = (requests.data?.requests ?? []).find((r) => r.status !== 'converted' && r.status !== 'closed');
  return (
    <section aria-labelledby="counsellor-card-heading" className="ss-panel space-y-3 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDEFF6] text-[var(--brand-purple-500)]">
          <Headset className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id="counsellor-card-heading" className="ss-display text-[16px] text-[var(--ink)]">
            {copy.title}
          </h2>
          <p className="mt-0.5 font-[Poppins] text-[12.5px] leading-relaxed text-[var(--neutral-500)]">{copy.detail}</p>
        </div>
      </div>
      {active ? (
        <p role="status" className="rounded-xl bg-[var(--neutral-50)] p-3 font-[Poppins] text-[12.5px] text-[var(--neutral-700)]">
          {active.counsellorName
            ? `${active.counsellorName} is your counsellor.`
            : 'Your request is with us; a counsellor will call you on your registered number.'}{' '}
          <Link to="/mba/shortlist#counsellor" className="font-semibold text-[var(--brand-purple-600)] underline">
            See your requests
          </Link>
        </p>
      ) : (
        <Link
          to={`/mba/shortlist?request=${copy.topic}#counsellor`}
          onClick={() => trackEvent('mba_counsellor_card_open', { phase, topic: copy.topic })}
          className="btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 font-[Poppins] text-[12.5px] font-semibold"
        >
          {copy.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      )}
    </section>
  );
}

/** Upcoming WAT / GD / PI dates from the shortlist (the call's interview date). */
export function UpcomingInterviews({ interviews }: { interviews: NonNullable<MbaDashboard['interviews']> }) {
  return (
    <section aria-labelledby="upcoming-interviews-heading" className="ss-panel p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="upcoming-interviews-heading" className="ss-display flex items-center gap-2 text-[17px] text-[var(--ink)]">
          <CalendarClock className="h-4 w-4 text-[var(--brand-purple-500)]" aria-hidden />
          Upcoming interviews
        </h2>
        <Link to="/mba/shortlist" className="shrink-0 font-[Poppins] text-[12px] font-semibold text-[var(--brand-purple-700)]">
          Add or change dates
        </Link>
      </div>
      {interviews.length === 0 ? (
        <p className="mt-2 font-[Poppins] text-[13px] text-[var(--neutral-500)]">
          No dates yet. Add the interview date to each call under Admission progress on your shortlist.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--borders-default)]">
          {interviews.map((iv) => (
            <li key={`${iv.slug}-${iv.date}`} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-[Poppins] text-[14px] font-semibold text-[var(--ink)]">{iv.name}</span>
                <span className="block font-[Poppins] text-[12px] text-[var(--neutral-500)]">{formatDate(iv.date)}</span>
              </span>
              <span className="ss-data shrink-0 rounded-full bg-[var(--brand-purple-50)] px-2.5 py-1 text-[12px] text-[var(--brand-purple-700)]">
                {iv.daysLeft === 0 ? 'Today' : iv.daysLeft === 1 ? 'Tomorrow' : `${iv.daysLeft} days`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Result day: the student types the scorecard's percentiles once (PATCH
 * /me/profile catResult); colleges, interview prep and the counsellor read
 * them from then on. Linked as /mba/dashboard#cat-result.
 */
export function CatResultCard({
  profile,
  result,
  examDate,
}: {
  profile: MbaProfile | null;
  result: ResultInfo | null | undefined;
  examDate: string | null;
}) {
  const save = useUpdateMbaProfileDetails();
  // What was just saved shows at once, before the dashboard refetch brings the new profile.
  const stored = (save.data ? save.data.catResult : profile?.catResult) ?? null;
  // A result from an earlier CAT (a retake) is not this season's: ask for the new one, starting blank.
  const earlier = isEarlierCat(stored, examDate) ? stored : null;
  const saved = earlier ? null : stored;
  const [editing, setEditing] = useState(!saved);
  const [draft, setDraft] = useState(() => detailsDraftFrom(earlier ? null : profile));
  const [errors, setErrors] = useState<DetailsErrors>({});
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { hash } = useLocation();
  // The CAT of this season (from the exam date: XAT in January means the CAT of the November before).
  const seasonYear = catSeasonYear(examDate);
  const year = saved?.year ?? seasonYear;

  useEffect(() => {
    if (hash === '#cat-result') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(false);
    const { catResult, errors: found } = catResultFrom(draft, seasonYear ?? stored?.year ?? null);
    if (!found.overall && !draft.overall.trim()) found.overall = 'Enter your overall percentile.';
    setErrors(found);
    if (Object.keys(found).length || !catResult) return;
    save.mutate(
      { catResult },
      {
        onSuccess: () => {
          setDone(true);
          setEditing(false);
          trackEvent('mba_cat_result_entered', { sections: [catResult.varc, catResult.dilr, catResult.qa].filter((v) => v != null).length });
        },
      },
    );
  };

  const declared = !!result?.declared;
  const title = saved
    ? year
      ? `Your CAT ${year} result`
      : 'Your CAT result'
    : declared
      ? 'CAT results are out: add yours'
      : 'Got your scorecard? Add your CAT result';

  return (
    <section
      ref={ref}
      id="cat-result"
      aria-labelledby="cat-result-heading"
      className="ss-panel scroll-mt-20 space-y-3 p-5"
      style={declared && !saved ? { border: '2px solid var(--gold-400)' } : undefined}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-50)] text-[var(--gold-600)]">
          <Trophy className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="cat-result-heading" className="ss-display text-[16px] text-[var(--ink)]">
            {title}
          </h2>
          {!saved && (
            <p className="mt-0.5 font-[Poppins] text-[12.5px] leading-relaxed text-[var(--neutral-500)]">
              {declared
                ? 'Type the percentiles from your scorecard once.'
                : result
                  ? `Results: ${result.expectedText.charAt(0).toLowerCase()}${result.expectedText.slice(1)}${result.tentative ? ' (tentative)' : ''}. When your scorecard is out, add it here once.`
                  : 'When your scorecard is out, add it here once.'}{' '}
              College checks, interview prep and your counsellor use it from then on.
              {earlier && ` Your saved result is for CAT ${earlier.year}.`}
            </p>
          )}
        </div>
        {saved && !editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setDone(false);
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-[Poppins] text-[12px] font-semibold text-[var(--brand-purple-600)] hover:bg-[var(--brand-purple-50)]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
          </button>
        )}
      </div>

      {saved && !editing ? (
        <>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['Overall', saved.overall],
                ['VARC', saved.varc],
                ['DILR', saved.dilr],
                ['QA', saved.qa],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[var(--neutral-50)] p-2.5">
                <dt className="font-[Poppins] text-[11px] text-[var(--neutral-500)]">{label}</dt>
                <dd className="ss-data text-[17px] text-[var(--ink)]">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
          {done && (
            <p role="status" className="font-[Poppins] text-[12.5px] text-[var(--green-600)]">
              Saved. College checks and interview prep use it now.
            </p>
          )}
          <Link to="/mba/colleges" className="inline-flex items-center gap-1 font-[Poppins] text-[12.5px] font-semibold text-[var(--brand-purple-700)]">
            Check IIM minimums for these percentiles <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-3">
          <CatResultFields draft={draft} errors={errors} onChange={setDraft} />
          {save.isError && (
            <p role="alert" className="font-[Poppins] text-[12.5px] text-[var(--red-500)]">
              {mbaErrorMessage(save.error, 'Could not save. Please try again.')}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={save.isPending}
              className="btn-primary cursor-pointer px-5 py-2.5 font-[Poppins] text-[13px] font-semibold disabled:opacity-60"
            >
              {save.isPending ? 'Saving…' : 'Save my result'}
            </button>
            {saved && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-secondary cursor-pointer px-4 py-2 font-[Poppins] text-[13px] font-semibold"
              >
                Cancel
              </button>
            )}
            <Link to="/mba/profile#background" className="font-[Poppins] text-[12px] font-semibold text-[var(--brand-purple-700)]">
              Add academics and work experience
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}
