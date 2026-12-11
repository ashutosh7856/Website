import { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw } from "lucide-react";
import { MARKING, SECTION_QUESTIONS } from "@/content/jeeMain2027AnswerKey";
import { formatPercentileRange, formatRankRange, MAX_MARKS } from "@/lib/jeeMarksPercentile";
import {
  emptyScoreInput,
  scoreJeeMain,
  SUBJECT_MAX,
  totalBucket,
  type ScoreInput,
  type SectionInput,
  type SectionKey,
  type SectionScore,
  type Subject,
  type SubjectScore,
} from "@/lib/jeeScoreCalculator";
import { trackEvent } from "@/lib/analytics";

/**
 * Correct and wrong counts per subject and section → marks out of 300, then
 * the percentile and rank range those marks reached in past sessions.
 */

const SECTION_LABEL: Record<SectionKey, string> = {
  A: `Section A · ${SECTION_QUESTIONS.A} MCQs`,
  B: `Section B · ${SECTION_QUESTIONS.B} numerical`,
};

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
const minus = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));

function CountInput({
  id,
  label,
  srPrefix,
  value,
  max,
  invalid,
  describedBy,
  onChange,
}: {
  id: string;
  label: string;
  srPrefix: string;
  value: string;
  max: number;
  invalid: boolean;
  describedBy: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[14px] font-medium text-slate-600">
        <span className="sr-only">{srPrefix} </span>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        enterKeyHint="next"
        maxLength={2}
        placeholder={`0–${max}`}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[18px] tabular-nums text-slate-900 outline-none transition-colors placeholder:text-[15px] placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-200"
      />
    </div>
  );
}

function SectionFields({
  baseId,
  subject,
  section,
  input,
  score,
  onChange,
}: {
  baseId: string;
  subject: Subject;
  section: SectionKey;
  input: SectionInput;
  score: SectionScore;
  onChange: (field: keyof SectionInput, value: string) => void;
}) {
  const id = `${baseId}-${subject}-${section}`;
  const touched = input.correct !== "" || input.wrong !== "";
  const invalid = score.error !== null;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[14px] font-semibold text-slate-800">{SECTION_LABEL[section]}</p>
        {touched && !invalid && <p className="text-[14px] tabular-nums text-slate-500">{signed(score.marks)}</p>}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <CountInput
          id={`${id}-correct`}
          label="Correct"
          srPrefix={`${subject} Section ${section}`}
          value={input.correct}
          max={score.questions}
          invalid={invalid}
          describedBy={`${id}-note`}
          onChange={(v) => onChange("correct", v)}
        />
        <CountInput
          id={`${id}-wrong`}
          label="Wrong"
          srPrefix={`${subject} Section ${section}`}
          value={input.wrong}
          max={score.questions}
          invalid={invalid}
          describedBy={`${id}-note`}
          onChange={(v) => onChange("wrong", v)}
        />
      </div>
      <p id={`${id}-note`} className={`mt-1.5 min-h-5 text-[13.5px] ${invalid ? "text-rose-700" : "text-slate-500"}`}>
        {invalid ? score.error : touched ? `${score.unanswered} not answered` : ""}
      </p>
    </div>
  );
}

function SubjectCard({
  baseId,
  input,
  score,
  onChange,
}: {
  baseId: string;
  input: ScoreInput[Subject];
  score: SubjectScore;
  onChange: (section: SectionKey, field: keyof SectionInput, value: string) => void;
}) {
  return (
    <section
      aria-label={score.subject}
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(14,22,41,0.04)] sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-3">
        <h3 className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">{score.subject}</h3>
        <p className="tabular-nums text-slate-500">
          <span className="font-[Poppins] text-[18px] font-semibold text-[#0E1629]">
            {score.marks === null ? "–" : minus(score.marks)}
          </span>
          <span className="text-[14px]"> / {SUBJECT_MAX}</span>
        </p>
      </div>
      <div className="mt-4 space-y-3">
        {(["A", "B"] as const).map((k) => (
          <SectionFields
            key={k}
            baseId={baseId}
            subject={score.subject}
            section={k}
            input={input[k]}
            score={score.sections[k]}
            onChange={(field, value) => onChange(k, field, value)}
          />
        ))}
      </div>
    </section>
  );
}

export default function JeeScoreCalculator() {
  const baseId = useId();
  const [input, setInput] = useState<ScoreInput>(emptyScoreInput);
  const lastTracked = useRef<string | null>(null);
  const result = scoreJeeMain(input);

  const update = (subject: Subject, section: SectionKey, field: keyof SectionInput, value: string) =>
    setInput((prev) => ({
      ...prev,
      [subject]: { ...prev[subject], [section]: { ...prev[subject][section], [field]: value } },
    }));

  const onBlur = () => {
    if (result.empty || result.total === null) return;
    const bucket = totalBucket(result.total);
    if (bucket === lastTracked.current) return;
    lastTracked.current = bucket;
    trackEvent("jee_score_calculated", { total_bucket: bucket });
  };

  const reset = () => {
    setInput(emptyScoreInput());
    lastTracked.current = null;
  };

  return (
    <div
      onBlur={onBlur}
      className="rounded-2xl border border-[#2F43F2]/25 bg-[#FAFBFF] p-3 shadow-[0_1px_2px_rgba(14,22,41,0.04),0_8px_24px_-12px_rgba(47,67,242,0.25)] sm:p-5"
    >
      <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
        {result.subjects.map((s) => (
          <SubjectCard
            key={s.subject}
            baseId={baseId}
            input={input[s.subject]}
            score={s}
            onChange={(section, field, value) => update(s.subject, section, field, value)}
          />
        ))}
      </div>

      <div aria-live="polite" className="mt-3 rounded-2xl bg-[#EEF1FF] p-4 sm:mt-4 sm:p-6">
        {result.empty ? (
          <p className="text-[16px] leading-7 text-slate-700">
            Enter how many you got right and wrong in each section. Leave a box empty for 0. Your marks out of{" "}
            {MAX_MARKS}, and the percentile and rank they point to, show here.
          </p>
        ) : result.total === null ? (
          <p className="text-[16px] leading-7 text-rose-700">Fix the highlighted counts to see your total.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-start md:gap-8">
            <div>
              <p className="text-[14px] font-medium text-slate-600">Your JEE Main score</p>
              <p className="mt-1 tabular-nums text-slate-600">
                <span className="font-[Poppins] text-[34px] font-semibold leading-none text-[#0E1629]">
                  {minus(result.total)}
                </span>
                <span className="text-[16px]"> / {MAX_MARKS}</span>
              </p>
              <p className="mt-2 text-[14px] leading-6 text-slate-600">
                {result.subjects.map((s) => `${s.subject} ${minus(s.marks ?? 0)}`).join(" · ")}
              </p>
            </div>

            {result.estimate ? (
              <div>
                <dl className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
                  <div>
                    <dt className="text-[14px] font-medium text-slate-600">Estimated percentile</dt>
                    <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                      {formatPercentileRange(result.estimate.percentile)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[14px] font-medium text-slate-600">Approximate rank</dt>
                    <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                      {formatRankRange(result.estimate.rank)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[14px] leading-6 text-slate-600">
                  The range {result.total} marks reached in past sessions. In an easier shift the same marks give a lower
                  percentile, in a harder one a higher one.{" "}
                  <Link to="/jee-college-predictor" className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] hover:underline">
                    See colleges for this rank
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </p>
              </div>
            ) : (
              <p className="text-[15px] leading-7 text-slate-700">
                A total below 0 is possible with {signed(MARKING.wrong)} for each wrong answer, but past-session
                percentiles start at 0 marks. Leaving doubtful questions blank costs nothing.
              </p>
            )}
          </div>
        )}
      </div>

      {!result.empty && (
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-[14px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
