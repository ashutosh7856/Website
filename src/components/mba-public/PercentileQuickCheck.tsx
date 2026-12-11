import { useEffect, useMemo, useState, type FormEvent } from "react";
import { readNumberParam } from "@/lib/predictorPrefill";
import { Link } from "react-router-dom";
import { MBA_CATEGORIES, type MbaCategory } from "@/api/mba";
import { institutePath } from "@/lib/mbaPublic";
import { MBA_PATHS, percentilePath } from "@/lib/mbaRoutes.mjs";
import { bandFor, minimumsFor, verdictFor, type Verdict } from "@/lib/percentileQuickCheck";
import { bucket, trackEvent } from "@/lib/analytics";

/**
 * Result-day check: one overall percentile and a category, against every IIM's
 * published minimum overall percentile (the same official figures as the IIM
 * cut-offs page, already public). Per IIM:
 *   clears  – at or above every overall minimum it publishes for the category
 *   depends – above some programmes' or one gender's minimum, not all
 *   below  – under every overall minimum
 * Sectional minimums, academics and work experience are not checked here; the
 * full CAT college predictor and the IIM call predictor do that.
 */

const GROUPS: { id: Verdict; title: string; tone: string }[] = [
  { id: "clears", title: "Minimum cleared", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  { id: "depends", title: "Depends on programme or gender", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  { id: "below", title: "Below the minimum", tone: "bg-slate-100 text-slate-600 ring-slate-200" },
];

export default function PercentileQuickCheck() {
  const [value, setValue] = useState("");
  const [category, setCategory] = useState<MbaCategory>("General");
  const [checked, setChecked] = useState<{ percentile: number; category: MbaCategory } | null>(null);
  const [error, setError] = useState("");

  const minimums = useMemo(() => (checked ? minimumsFor(checked.category) : []), [checked]);

  // A shared or home-page link (?percentile=91.4) opens with the check done.
  // After mount, so the prerendered page is always the empty form.
  useEffect(() => {
    const fromLink = readNumberParam("percentile", { min: 0, max: 100 });
    if (fromLink === null) return;
    setValue(fromLink);
    setChecked({ percentile: Number(fromLink), category: "General" });
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(value.trim());
    if (!value.trim() || !Number.isFinite(n) || n < 0 || n > 100) {
      setError("Enter your overall CAT percentile, between 0 and 100.");
      return;
    }
    setError("");
    setChecked({ percentile: n, category });
    const cleared = minimumsFor(category).filter((m) => verdictFor(m, n) === "clears").length;
    trackEvent("mba_college_predictor_used", { tool: "cat_result_quick_check", percentile_bucket: bucket(n), results: cleared });
  };

  const band = checked ? bandFor(checked.percentile) : null;
  const grouped = GROUPS.map((g) => ({
    ...g,
    items: checked ? minimums.filter((m) => verdictFor(m, checked.percentile) === g.id) : [],
  }));
  const cleared = grouped[0].items.length;

  return (
    <section
      id="check-percentile"
      aria-labelledby="check-percentile-title"
      className="rounded-3xl border border-[#2F43F2]/20 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(47,67,242,0.45)] sm:p-7"
    >
      <h2 id="check-percentile-title" className="font-[Poppins] text-[20px] font-semibold text-slate-900 sm:text-[22px]">
        Got your percentile? See which IIMs it clears
      </h2>
      <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-slate-600">
        Your overall CAT percentile against every IIM&rsquo;s published minimum for your category. Have only your raw score?{" "}
        <Link to={MBA_PATHS.percentilePredictor} className="font-semibold text-[#2F43F2] hover:underline">
          Estimate your percentile first
        </Link>
        .
      </p>

      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end" noValidate>
        <label className="block">
          <span className="text-[13px] font-semibold text-slate-700">Overall percentile</span>
          <input
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 91.42"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "check-percentile-error" : undefined}
            className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[16px] text-slate-900 outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20"
          />
        </label>
        <label className="block">
          <span className="text-[13px] font-semibold text-slate-700">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MbaCategory)}
            className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20"
          >
            {MBA_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="h-12 rounded-xl bg-[#2F43F2] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
        >
          Check
        </button>
      </form>
      {error && (
        <p id="check-percentile-error" className="mt-2 text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}

      {checked && (
        <div className="mt-6 border-t border-slate-100 pt-5" aria-live="polite">
          <p className="font-[Poppins] text-[17px] font-semibold text-slate-900">
            {checked.percentile} percentile ({checked.category}): minimum cleared at {cleared} of {minimums.length} IIMs
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {grouped.filter((g) => g.id === "clears" || g.items.length > 0).map((g) => (
              <div key={g.id}>
                <p className="text-[13px] font-semibold text-slate-700">
                  {g.title} · {g.items.length}
                </p>
                {g.items.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((m) => (
                      <li key={m.slug}>
                        <Link
                          to={institutePath(m.slug)}
                          title={m.low === m.high ? `Minimum ${m.high}` : `Minimums ${m.low} to ${m.high}`}
                          className={`inline-flex rounded-full px-2.5 py-1 text-[12.5px] font-semibold ring-1 hover:underline ${g.tone}`}
                        >
                          {m.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[13px] text-slate-500">None</p>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-[12.5px] leading-5 text-slate-500">
            A minimum is the lowest percentile an IIM will consider, not the score at which its calls close. Sectional
            minimums, academics and work experience also count; the two tools below check them. Each IIM&rsquo;s latest
            published policy is used: the 2027-29 minimums where out, otherwise last year&rsquo;s.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to={`${MBA_PATHS.predictor}?percentile=${encodeURIComponent(String(checked.percentile))}`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl py-2.5 text-center sm:w-auto bg-[#2F43F2] px-5 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
            >
              Check sectionals and every programme
            </Link>
            <Link
              to={MBA_PATHS.callPredictor}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl py-2.5 text-center sm:w-auto border border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
            >
              Estimate your IIM calls
            </Link>
            {band !== null && (
              <Link
                to={percentilePath(band)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl py-2.5 text-center sm:w-auto border border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
              >
                MBA colleges at {band} percentile
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
