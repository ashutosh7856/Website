import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, History, Sparkles, TriangleAlert } from 'lucide-react';
import SkyBanner from '@/components/school-student/SkyBanner';
import { Skeleton, StateBlock } from '@/components/mba/ui';
import { VoiceAnswer } from '@/components/mba/VoiceAnswer';
import { formatDate } from '@/components/mba/format';
import { mbaErrorMessage } from '@/api/mba';
import { trackEvent } from '@/lib/analytics';
import { gdpiErrorMessage } from '@/api/mbaGdpi';
import {
  ANSWER_MAX_CHARS,
  ANSWER_MIN_CHARS,
  ANSWER_NOTES_MAX,
  estimateLength,
  findPlaceholders,
  useDraftAnswer,
  useInterviewAnswers,
  useRehearseAnswer,
  useSaveAnswerVersion,
  type AnswerKind,
  type AnswerSet,
  type LengthGuide,
  type LengthStatus,
  type RehearsalResult,
} from '@/api/mbaInterviewAnswers';

const KINDS: { id: AnswerKind; label: string; hint: string; notesPlaceholder: string }[] = [
  {
    id: 'tmay',
    label: 'Tell me about yourself',
    hint: 'Almost every panel opens with it. Who you are now, the journey so far with one specific result, and where you are heading.',
    notesPlaceholder:
      'e.g. B.Com from Hansraj College, Delhi. 2 years as an audit associate at a Big Four firm; led the audit of a ₹400 crore client. State-level chess player. Want to move into corporate finance.',
  },
  {
    id: 'why_mba',
    label: 'Why MBA',
    hint: 'What made you consider an MBA, the gap you want to close, your goal right after it and why now.',
    notesPlaceholder:
      'e.g. Audit showed me how businesses are run but not how decisions are made. I want to move into corporate finance at a manufacturing company, and later run a business unit.',
  },
];
const isKind = (v: string | null): v is AnswerKind => v === 'tmay' || v === 'why_mba';

const STATUS: Record<LengthStatus, { label: string; tone: string; bg: string }> = {
  short: { label: 'A little short', tone: '#92400E', bg: 'var(--gold-50)' },
  ok: { label: 'Good length', tone: 'var(--green-600)', bg: '#ECFDF5' },
  long: { label: 'Too long', tone: '#B91C1C', bg: '#FEF2F2' },
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Spoken length on a 0–2 minute scale with the 60–90 s target band marked. */
function LengthMeter({ seconds, status, guide, label }: { seconds: number; status: LengthStatus; guide: LengthGuide; label: string }) {
  const scale = 120;
  const pct = (s: number) => `${Math.min(100, (s / scale) * 100)}%`;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-[Poppins] text-[12.5px] text-[var(--neutral-600)]">
          {label} <strong className="ss-data text-[15px] text-[var(--ink)]">{clock(seconds)}</strong>
        </p>
        <span
          className="rounded-full px-2.5 py-0.5 font-[Poppins] text-[11.5px] font-semibold"
          style={{ color: STATUS[status].tone, background: STATUS[status].bg }}
        >
          {STATUS[status].label} · aim for {guide.minSeconds}–{guide.maxSeconds} s
        </span>
      </div>
      <div
        className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-[#E4E7F2]"
        role="meter"
        aria-label={`${label} ${seconds} seconds; aim for ${guide.minSeconds} to ${guide.maxSeconds}`}
        aria-valuemin={0}
        aria-valuemax={scale}
        aria-valuenow={Math.min(seconds, scale)}
      >
        <span
          className="absolute inset-y-0 bg-[#C7F0DA]"
          style={{ left: pct(guide.minSeconds), width: `calc(${pct(guide.maxSeconds)} - ${pct(guide.minSeconds)})` }}
          aria-hidden
        />
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: pct(seconds), background: STATUS[status].tone }} aria-hidden />
      </div>
    </div>
  );
}

function RehearsalCard({ result, guide }: { result: RehearsalResult; guide: LengthGuide }) {
  return (
    <section className="space-y-3 rounded-2xl border border-[var(--borders-default)] bg-white p-4" aria-labelledby="rehearsal-heading">
      <h3 id="rehearsal-heading" className="font-[Poppins] text-[13px] font-bold text-[var(--ink)]">
        How that run went
      </h3>
      <LengthMeter seconds={result.durationSeconds} status={result.lengthStatus} guide={guide} label="You spoke for" />
      <dl className="grid grid-cols-3 gap-2">
        {[
          ['Pace', `${result.wordsPerMinute} wpm`],
          ['Filler words', String(result.fillerCount)],
          ['Script covered', result.coverage === null ? '—' : `${result.coverage}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[var(--neutral-50)] p-2.5">
            <dt className="font-[Poppins] text-[11px] text-[var(--neutral-500)]">{label}</dt>
            <dd className="ss-data text-[16px] text-[var(--ink)]">{value}</dd>
          </div>
        ))}
      </dl>
      {result.notes.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 font-[Poppins] text-[12.5px] text-[var(--neutral-700)]">
          {result.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <details className="font-[Poppins] text-[12.5px] text-[var(--neutral-600)]">
        <summary className="cursor-pointer font-semibold text-[var(--brand-purple-600)]">What we heard</summary>
        <p className="mt-2 leading-relaxed whitespace-pre-wrap">{result.transcript}</p>
      </details>
    </section>
  );
}

function Builder({ set, guide, remaining, profileReady }: { set: AnswerSet; guide: LengthGuide; remaining: number; profileReady: boolean }) {
  const meta = KINDS.find((k) => k.id === set.kind)!;
  const latest = set.versions[0] ?? null;
  const [notes, setNotes] = useState(set.notes ?? '');
  const [text, setText] = useState(latest?.text ?? '');
  const [basedOn, setBasedOn] = useState<string | null>(latest?.id ?? null);
  const [message, setMessage] = useState<string | null>(null);
  const [rehearsal, setRehearsal] = useState<RehearsalResult | null>(null);
  const draft = useDraftAnswer();
  const save = useSaveAnswerVersion();
  const rehearse = useRehearseAnswer();

  const loaded = set.versions.find((v) => v.id === basedOn) ?? null;
  const dirty = text.trim() !== (loaded?.text ?? '').trim();
  const length = estimateLength(text, guide);
  const gaps = findPlaceholders(text);
  const tooShort = text.trim().length < ANSWER_MIN_CHARS;

  const runDraft = () => {
    setMessage(null);
    draft.mutate(
      { kind: set.kind, notes: notes.trim() || null },
      {
        onSuccess: (res) => {
          trackEvent('mba_tmay_drafted', { kind: set.kind });
          setText(res.version.text);
          setBasedOn(res.version.id);
          setMessage('New draft saved as a version. Fill in the [brackets] and make it sound like you.');
        },
      },
    );
  };
  const runSave = () => {
    setMessage(null);
    save.mutate(
      { kind: set.kind, text, basedOn },
      {
        onSuccess: (fresh) => {
          // The server tidies spacing; show exactly what was stored so the editor is not "unsaved" again.
          if (fresh.versions[0]) setText(fresh.versions[0].text);
          setBasedOn(fresh.versions[0]?.id ?? null);
          setMessage('Saved as a new version.');
        },
      },
    );
  };

  const label = 'block font-[Poppins] text-[13px] font-semibold text-[var(--ink)]';
  const field =
    'mt-1.5 block w-full rounded-xl border border-[var(--borders-default)] bg-white px-3.5 py-2.5 font-[Poppins] text-[14px] leading-relaxed text-[var(--ink)] outline-none focus:border-[var(--brand-purple-400)]';

  return (
    <div className="space-y-5">
      <p className="font-[Poppins] text-[13px] leading-relaxed text-[var(--neutral-600)]">{meta.hint}</p>

      <section className="ss-panel space-y-3 p-4 md:p-5" aria-labelledby={`${set.kind}-facts`}>
        <h2 id={`${set.kind}-facts`} className="ss-display text-[16px] text-[var(--ink)]">
          1. Your facts
        </h2>
        {!profileReady && (
          <p className="rounded-xl bg-[var(--gold-50)] p-3 font-[Poppins] text-[12.5px] text-[#92400E]">
            Add your degree and work experience in{' '}
            <Link to="/mba/profile#background" className="font-semibold underline">
              Profile
            </Link>{' '}
            so drafts start from them.
          </p>
        )}
        <label className={label}>
          A few lines in your own words (optional, saved for next time)
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, ANSWER_NOTES_MAX))}
            rows={4}
            maxLength={ANSWER_NOTES_MAX}
            placeholder={meta.notesPlaceholder}
            className={field}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runDraft}
            disabled={draft.isPending || remaining <= 0}
            className="btn-primary inline-flex cursor-pointer items-center gap-1.5 px-5 py-2.5 font-[Poppins] text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            {draft.isPending ? 'Drafting…' : latest ? 'Draft again with AI' : 'Draft with AI'}
          </button>
          <span className="font-[Poppins] text-[11.5px] text-[var(--neutral-500)]">
            Uses 1 of your {remaining} AI credit{remaining === 1 ? '' : 's'} left today.
            {dirty && latest ? ' Unsaved edits in the editor will be replaced.' : ''}
          </span>
        </div>
        {draft.isError && (
          <p role="alert" className="font-[Poppins] text-[12.5px] text-[var(--red-500)]">
            {gdpiErrorMessage(draft.error, "Couldn't write a draft. Please try again.")}
          </p>
        )}
        <p className="font-[Poppins] text-[11.5px] leading-relaxed text-[var(--neutral-500)]">
          The AI uses only your profile and these notes. Anything it doesn&rsquo;t know becomes a [placeholder] for you
          to fill in. It never sees your CAT scores, category or gender.
        </p>
      </section>

      <section className="ss-panel space-y-3 p-4 md:p-5" aria-labelledby={`${set.kind}-edit`}>
        <h2 id={`${set.kind}-edit`} className="ss-display text-[16px] text-[var(--ink)]">
          2. Make it yours
        </h2>
        <label className="sr-only" htmlFor={`${set.kind}-text`}>
          Your answer
        </label>
        <textarea
          id={`${set.kind}-text`}
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, ANSWER_MAX_CHARS));
            setMessage(null);
          }}
          rows={9}
          maxLength={ANSWER_MAX_CHARS}
          placeholder="Draft with AI above, or write your answer here."
          className={field}
        />
        <LengthMeter seconds={length.seconds} status={length.status} guide={guide} label={`${length.words} words, about`} />
        <p className="font-[Poppins] text-[11px] text-[var(--neutral-500)]">
          Estimated at a steady {guide.wordsPerMinute} words a minute. Record yourself below for the real length.
        </p>
        {gaps.length > 0 && (
          <div className="flex flex-wrap items-start gap-2 rounded-xl bg-[var(--gold-50)] p-3">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E]" aria-hidden />
            <p className="min-w-0 flex-1 font-[Poppins] text-[12.5px] text-[#92400E]">
              Fill in {gaps.length === 1 ? 'this gap' : `these ${gaps.length} gaps`} with your own details:{' '}
              <span className="font-semibold break-words">{gaps.join(', ')}</span>
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runSave}
            disabled={!dirty || tooShort || save.isPending}
            className="btn-primary cursor-pointer px-5 py-2.5 font-[Poppins] text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {save.isPending ? 'Saving…' : 'Save as a version'}
          </button>
          {message && (
            <span role="status" className="font-[Poppins] text-[12.5px] text-[var(--green-600)]">
              {message}
            </span>
          )}
        </div>
        {save.isError && (
          <p role="alert" className="font-[Poppins] text-[12.5px] text-[var(--red-500)]">
            {mbaErrorMessage(save.error, 'Could not save. Please try again.')}
          </p>
        )}
      </section>

      <section className="ss-panel space-y-3 p-4 md:p-5" aria-labelledby={`${set.kind}-rehearse`}>
        <h2 id={`${set.kind}-rehearse`} className="ss-display text-[16px] text-[var(--ink)]">
          3. Say it aloud
        </h2>
        <p className="font-[Poppins] text-[12.5px] text-[var(--neutral-600)]">
          Look away from the script and say it as you would to the panel. You&rsquo;ll see how long it really took,
          your pace, filler words and how much of your saved version you covered.
        </p>
        {loaded === null ? (
          <p className="font-[Poppins] text-[12.5px] text-[var(--neutral-500)]">Save a version first, then rehearse it.</p>
        ) : (
          <VoiceAnswer
            pending={rehearse.isPending}
            disabled={remaining <= 0}
            sendLabel="Check my delivery"
            pendingLabel="Listening back…"
            note="Up to 3 minutes. Your recording is turned into text once and deleted; we keep only the numbers (length, pace, filler words, coverage). It uses one of your daily AI credits."
            onSend={(audio, seconds) =>
              rehearse.mutate(
                { kind: set.kind, audio, seconds, versionId: loaded.id },
                { onSuccess: (res) => setRehearsal(res.rehearsal) },
              )
            }
          />
        )}
        {rehearse.isError && (
          <p role="alert" className="font-[Poppins] text-[12.5px] text-[var(--red-500)]">
            {gdpiErrorMessage(rehearse.error, "Couldn't check that recording. Please try again.")}
          </p>
        )}
        {rehearsal && <RehearsalCard result={rehearsal} guide={guide} />}
      </section>

      {(set.versions.length > 0 || set.rehearsals.length > 0) && (
        <section className="ss-panel space-y-3 p-4 md:p-5" aria-labelledby={`${set.kind}-history`}>
          <h2 id={`${set.kind}-history`} className="ss-display flex items-center gap-2 text-[16px] text-[var(--ink)]">
            <History className="h-4 w-4" aria-hidden /> Your versions
          </h2>
          <ul className="divide-y divide-[var(--borders-default)]">
            {set.versions.map((v, i) => (
              <li key={v.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block font-[Poppins] text-[13px] font-semibold text-[var(--ink)]">
                    {i === 0 ? 'Latest' : `Version ${set.versions.length - i}`} ·{' '}
                    {v.source === 'ai' ? 'AI draft' : 'Your edit'}
                  </span>
                  <span className="block font-[Poppins] text-[11.5px] text-[var(--neutral-500)]">
                    {formatDate(v.createdAt)} · {v.length.words} words, about {clock(v.length.estimatedSeconds)} ·{' '}
                    {STATUS[v.length.status].label.toLowerCase()}
                    {v.placeholders.length ? ` · ${v.placeholders.length} to fill in` : ''}
                  </span>
                </span>
                {v.id === basedOn && !dirty ? (
                  <span className="font-[Poppins] text-[12px] font-semibold text-[var(--neutral-500)]">In the editor</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setText(v.text);
                      setBasedOn(v.id);
                      setMessage(null);
                    }}
                    className="btn-secondary cursor-pointer px-3.5 py-1.5 font-[Poppins] text-[12px] font-semibold"
                  >
                    Load
                  </button>
                )}
              </li>
            ))}
          </ul>
          {set.rehearsals.length > 0 && (
            <div>
              <p className="font-[Poppins] text-[11.5px] font-semibold tracking-wide text-[var(--neutral-400)] uppercase">
                Recent run-throughs
              </p>
              <ul className="mt-1 space-y-1">
                {set.rehearsals.slice(0, 5).map((r) => (
                  <li key={r.at} className="font-[Poppins] text-[12.5px] text-[var(--neutral-700)]">
                    {formatDate(r.at)}: {clock(r.durationSeconds)} ({STATUS[r.lengthStatus].label.toLowerCase()}),{' '}
                    {r.wordsPerMinute} wpm, {r.fillerCount} filler{r.fillerCount === 1 ? '' : 's'}
                    {r.coverage !== null ? `, ${r.coverage}% of the script` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/** /mba/gdpi/tmay — draft, edit, time and rehearse the two answers every panel asks for. */
export default function MbaGdpiTmay() {
  const [params, setParams] = useSearchParams();
  const kindParam = params.get('kind');
  const kind: AnswerKind = isKind(kindParam) ? kindParam : 'tmay';
  const { data, isPending, isError, error, refetch } = useInterviewAnswers();
  const set = data?.items.find((s) => s.kind === kind);

  return (
    <div className="mx-auto max-w-[820px] space-y-5">
      <Link
        to="/mba/gdpi"
        className="inline-flex items-center gap-1 font-[Poppins] text-[13px] font-semibold text-[var(--brand-purple-600)]"
      >
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <SkyBanner
        eyebrow="Interview prep"
        title="Tell me about yourself & Why MBA"
        lead="Start from an AI draft built on your profile, make it yours, keep it to 60–90 seconds and rehearse it aloud."
      />

      <div role="tablist" aria-label="Which answer" className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="tab"
            aria-selected={kind === k.id}
            onClick={() => setParams(k.id === 'tmay' ? {} : { kind: k.id }, { replace: true })}
            className="cursor-pointer rounded-full border px-4 py-2 font-[Poppins] text-[13px] font-semibold"
            style={{
              borderColor: kind === k.id ? 'var(--brand-purple-500)' : 'var(--borders-default)',
              background: kind === k.id ? 'var(--brand-purple-500)' : '#fff',
              color: kind === k.id ? '#fff' : 'var(--neutral-600)',
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      {isPending ? (
        <Skeleton rows={3} />
      ) : isError || !data || !set ? (
        <StateBlock
          tone="error"
          title="We couldn't load your answers"
          detail={mbaErrorMessage(error)}
          action={{ label: 'Try again', onClick: () => void refetch() }}
        />
      ) : (
        <Builder
          key={set.kind}
          set={set}
          guide={data.lengthGuide}
          remaining={data.remainingToday}
          profileReady={data.profileFieldsUsed.length > 0}
        />
      )}
    </div>
  );
}
