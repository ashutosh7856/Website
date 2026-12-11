import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { estimateFromMarks, formatPercentileRange, formatRankRange, MAX_MARKS } from "@/lib/jeeMarksPercentile";
import { trackEvent } from "@/lib/analytics";

/** Marks → estimated percentile and rank ranges, from the same rows as the table below it. */
export default function MarksPercentileCalculator() {
  const id = useId();
  const [value, setValue] = useState("");
  const text = value.trim();
  const estimate = text === "" ? null : estimateFromMarks(text);
  const invalid = text !== "" && !estimate;

  const onBlur = () => {
    if (!estimate) return;
    const bucket = Math.floor(estimate.marks / 20) * 20;
    trackEvent("jee_percentile_calculated", { marks_bucket: `${bucket}-${Math.min(bucket + 19, MAX_MARKS)}` });
  };

  return (
    <div className="rounded-2xl border border-[#2F43F2]/25 bg-white p-5 shadow-[0_1px_2px_rgba(14,22,41,0.04),0_8px_24px_-12px_rgba(47,67,242,0.25)] sm:p-7">
      <div className="grid gap-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-start">
        <div>
          <label htmlFor={`${id}-marks`} className="block text-[15px] font-semibold text-slate-800">
            Your marks out of {MAX_MARKS}
          </label>
          <input
            id={`${id}-marks`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={3}
            placeholder="e.g. 150"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ""))}
            onBlur={onBlur}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-help`}
            className="mt-2 block h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[18px] tabular-nums text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20"
          />
          <p id={`${id}-help`} className={`mt-2 text-[13.5px] ${invalid ? "text-rose-700" : "text-slate-500"}`}>
            {invalid ? `Enter whole marks from 0 to ${MAX_MARKS}.` : "Use your score from the answer key: +4 right, −1 wrong."}
          </p>
        </div>

        <div aria-live="polite" className="min-h-[120px] rounded-xl bg-[#F5F7FF] p-4 sm:p-5">
          {estimate ? (
            <>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[13px] font-medium text-slate-500">Estimated percentile</dt>
                <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                  {formatPercentileRange(estimate.percentile)}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] font-medium text-slate-500">Approximate rank</dt>
                <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                  {formatRankRange(estimate.rank)}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-[14px] leading-6 text-slate-600">
                The range {estimate.marks} marks reached in past sessions. In an easier shift the same marks give a lower percentile, in a harder one
                a higher one.{" "}
                <Link to="/jee-college-predictor" className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] hover:underline">
                  See colleges for this rank
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
            </p>
            </>
          ) : (
            <p className="text-[15px] leading-7 text-slate-600">
              Enter your marks to see the percentile range they reached in past sessions and the rank that range points to.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
