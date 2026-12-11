import { useId, useState } from "react";
import { MAX_COUNT, XAT_MARKING, XAT_PART1_QUESTIONS, formatMarks, parseCount, xatScore } from "@/lib/xatScore";

/**
 * XAT Part 1 score from correct, wrong and unanswered counts, worked out as the
 * student types (src/lib/xatScore.ts has the marking).
 */

type Field = "correct" | "wrong" | "unanswered";

const FIELDS: { id: Field; label: string; hint: string }[] = [
  { id: "correct", label: "Correct", hint: "+1 each" },
  { id: "wrong", label: "Wrong", hint: "−0.25 each" },
  { id: "unanswered", label: "Unanswered", hint: "−0.10 each after 12" },
];

const fieldClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[16px] tabular-nums text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15 aria-[invalid=true]:border-red-400";

export default function XatScoreCalculator() {
  const uid = useId();
  const [drafts, setDrafts] = useState<Record<Field, string>>({ correct: "", wrong: "", unanswered: "" });

  const parsed = {
    correct: parseCount(drafts.correct),
    wrong: parseCount(drafts.wrong),
    unanswered: parseCount(drafts.unanswered),
  };
  const valid = parsed.correct !== null && parsed.wrong !== null && parsed.unanswered !== null;
  const score = valid ? xatScore({ correct: parsed.correct!, wrong: parsed.wrong!, unanswered: parsed.unanswered! }) : null;
  const touched = Object.values(drafts).some((v) => v.trim() !== "");
  const counted = score ? score.correct + score.wrong + score.unanswered : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <p className="text-[16px] leading-7 text-slate-700">
        Count your Part 1 answers from the response sheet against the key: Verbal Ability and Logical Reasoning, Decision
        Making, and Quantitative Aptitude and Data Interpretation together. Leave General Knowledge out.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {FIELDS.map((f) => {
          const id = `${uid}-${f.id}`;
          const bad = parsed[f.id] === null;
          return (
            <div key={f.id} className="min-w-0">
              <label htmlFor={id} className="block text-[14px] font-semibold text-slate-800">
                {f.label}
              </label>
              <span id={`${id}-hint`} className="mb-1.5 block text-[12.5px] leading-5 text-slate-500">
                {f.hint}
              </span>
              <input
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={drafts[f.id]}
                onChange={(e) => setDrafts((d) => ({ ...d, [f.id]: e.target.value }))}
                aria-invalid={bad}
                aria-describedby={`${id}-hint`}
                className={fieldClass}
              />
            </div>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-5">
        {!valid ? (
          <p className="text-[14px] text-red-600">Enter whole numbers from 0 to {MAX_COUNT} in each box.</p>
        ) : score && touched ? (
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-[Poppins] text-[15px] text-slate-700">
              Your XAT 2027 score (Part 1):{" "}
              <span className="text-[26px] font-semibold tabular-nums text-[#0E1629]">{formatMarks(score.total)}</span>
            </p>
            <dl className="mt-3 space-y-1.5 text-[15px] leading-6 text-slate-700">
              <div className="flex justify-between gap-4">
                <dt>{score.correct} correct × 1</dt>
                <dd className="tabular-nums">+{formatMarks(score.correctMarks)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>{score.wrong} wrong × 0.25</dt>
                <dd className="tabular-nums">{formatMarks(-score.wrongMarks)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>
                  {score.penalisedUnanswered} unanswered beyond the first {XAT_MARKING.freeUnanswered} × 0.10
                </dt>
                <dd className="tabular-nums">{formatMarks(-score.unansweredMarks)}</dd>
              </div>
            </dl>
            {counted !== XAT_PART1_QUESTIONS && (
              <p className="mt-3 text-[13.5px] leading-6 text-slate-500">
                Your numbers add up to {counted} questions. Part 1 has about {XAT_PART1_QUESTIONS}, so check that every
                question is counted once.
              </p>
            )}
          </div>
        ) : (
          <p className="text-[14px] text-slate-500">Your score appears here as you type.</p>
        )}
      </div>
    </div>
  );
}
