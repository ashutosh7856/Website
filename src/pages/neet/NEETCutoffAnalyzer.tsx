import { useEffect, useMemo, useRef, useState } from "react";
import { IS_PRERENDER } from "@/lib/clientReady";
import { Link, useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  X,
  Stethoscope,
  MapPin,
  Building2,
  TableProperties,
  ArrowRight,
  Users,
  Info,
  Download,
} from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import SeoArticle from "@/components/SEO/SeoArticle";
import OtherPredictors from "@/components/predictors/OtherPredictors";
import CollegeAutocomplete from "@/components/predictors/CollegeAutocomplete";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import { neetCutoffContent } from "@/components/SEO/seoContent";
import {
  getRoundCutoffs,
  getNEETOptions,
  quotaLabel,
  NEET_COMMON_CATEGORIES,
  NEET_FALLBACK_OPTIONS,
  type NEETCutoffRow,
  type NEETOptions,
} from "@/api/neetV2";
import { getMccRoundCutoffs, MCC_YEAR } from "@/api/neetMcc";
import { MCC_COURSES, MCC_QUOTAS, mccQuotaLabel } from "@/lib/neetMcc";
import NeetMccTopCutoffs from "@/components/neet/NeetMccTopCutoffs";
import { getStateRoundCutoffs } from "@/api/neetStateCutoffs";
import {
  MH_ONLY_CATEGORIES,
  MH_STATE_QUOTA,
  MH_STATE_QUOTA_LABEL,
  isMhOnlyCategory,
} from "@/lib/neetStateCutoffs";
import { groupCutoffRows, type CutoffGroup } from "@/lib/neetCutoffGroups";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

const ACCENT = "#059669";
const GROUPS_PER_PAGE = 15;

// 2026 quotas: the MCC ones, with Maharashtra state quota right after AIQ.
const QUOTAS_2026: { value: string; label: string }[] = [
  MCC_QUOTAS[0],
  { value: MH_STATE_QUOTA, label: MH_STATE_QUOTA_LABEL },
  ...MCC_QUOTAS.slice(1),
];

function quota2026Label(value: string): string {
  return value === MH_STATE_QUOTA ? MH_STATE_QUOTA_LABEL : mccQuotaLabel(value);
}

export default function NEETCutoffAnalyzer() {
  const navigate = useNavigate();

  const [options, setOptions] = useState<NEETOptions>(NEET_FALLBACK_OPTIONS);
  const [college, setCollege] = useState("");
  const [state, setState] = useState("All");
  const [quota, setQuota] = useState("AIQ");
  const [category, setCategory] = useState("GN");
  const [course, setCourse] = useState<string>("MBBS");
  const [year, setYear] = useState<number>(MCC_YEAR);
  // MCC_YEAR comes from procounsel-neet-api (MCC All India Quota only: no state,
  // college type, closing score or seats); earlier years from the older source.
  const isMcc = year >= MCC_YEAR;
  // Maharashtra state quota (2026): Maharashtra CAP rounds from /state-cutoffs.
  const isMhState = isMcc && quota === MH_STATE_QUOTA;

  const [rows, setRows] = useState<NEETCutoffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const reqId = useRef(0);

  useEffect(() => {
    if (IS_PRERENDER) return;
    getNEETOptions().then(setOptions).catch(() => {});
  }, []);

  const years = useMemo(
    () => Array.from(new Set([MCC_YEAR, ...options.years])).sort((a, b) => b - a),
    [options.years],
  );

  // Switching between the MCC year and the older years: keep only the filters
  // the other source understands.
  // Categories such as SEBC or NT-B exist only in Maharashtra counselling.
  const changeQuota = (next: string) => {
    if (next !== MH_STATE_QUOTA && isMhOnlyCategory(category)) setCategory("GN");
    setQuota(next);
  };

  const changeYear = (next: number) => {
    const nextMcc = next >= MCC_YEAR;
    if (nextMcc !== isMcc) {
      const quotas = nextMcc ? QUOTAS_2026.map((q) => q.value) : options.quotas;
      if (!quotas.includes(quota)) changeQuota("AIQ");
      setState("All");
      setCollege("");
    }
    setYear(next);
  };

  // Run the query whenever a filter changes (college handled via its own effect debounce).
  useEffect(() => {
    // Not during the prerender: the API is blocked there, so the page was saved
    // as "0 colleges" (for Google too) while the browser's first render says
    // "Loading cutoffs…", and hydration failed. Both now start loading.
    if (IS_PRERENDER) return;
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    const request: Promise<NEETCutoffRow[]> = isMhState
      ? getStateRoundCutoffs({ year, category, course, college: college || undefined })
      : isMcc
      ? getMccRoundCutoffs({ year, category, quota, course, college: college || undefined })
      : getRoundCutoffs({
          college: college || undefined,
          state,
          type: "All",
          quota,
          category,
          year,
          limit: 3000,
        }).then((res) => res.cutoffs ?? []);
    request
      .then((cutoffs) => {
        if (id !== reqId.current) return;
        setRows(cutoffs);
        setPage(1);
      })
      .catch((e) => {
        if (id !== reqId.current) return;
        setError(e instanceof Error ? e.message : "Failed to load cutoffs");
        setRows([]);
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
  }, [college, state, quota, category, course, year, isMcc, isMhState]);

  // Pivot flat rows into round-wise groups (one row per college / quota / category).
  const groups = useMemo<CutoffGroup[]>(() => groupCutoffRows(rows), [rows]);

  // Union of rounds present, for the table columns, with their labels
  // ("Round 2", or a named MCC round such as "Stray").
  const roundColumns = useMemo(() => {
    const labels = new Map<number, string>();
    for (const g of groups) {
      for (const [r, row] of g.byRound) {
        if (!labels.has(r)) labels.set(r, row.round_label ?? `Round ${r}`);
      }
    }
    return Array.from(labels, ([round, label]) => ({ round, label })).sort((a, b) => a.round - b.round);
  }, [groups]);

  const quotaName = isMcc ? quota2026Label : quotaLabel;
  const categories = isMhState
    ? [...NEET_COMMON_CATEGORIES, ...MH_ONLY_CATEGORIES]
    : NEET_COMMON_CATEGORIES;
  const categoryName = (v: string) => categories.find((c) => c.value === v)?.label ?? v;

  const totalPages = Math.max(1, Math.ceil(groups.length / GROUPS_PER_PAGE));
  const pageGroups = groups.slice((page - 1) * GROUPS_PER_PAGE, page * GROUPS_PER_PAGE);

  const jsonLd = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "NEET Round-wise Cutoff Analyzer",
        applicationCategory: "EducationApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        description:
          "Free tool to look up round-wise NEET UG 2026 MCC All India Quota closing ranks for MBBS and BDS colleges, by category, with 2022–2025 AIQ and state quota cut-offs for comparison.",
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: neetCutoffContent.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "NEET Cutoff", item: absoluteUrl("/neet-cutoffs") },
        ],
      },
    ],
    [],
  );

  return (
    <>
      <PageSEO
        title="NEET Cutoff 2026: Round-wise MBBS Closing Ranks"
        description="NEET UG 2026 cut-offs from MCC All India Quota counselling: MBBS and BDS closing ranks for Round 1, 2, 3 and stray rounds, by category. 2022–2025 too."
        canonical="/neet-cutoffs"
        keywords="NEET 2026 cutoff, NEET cutoff 2026, MBBS cut off 2026 for government colleges, medical college cut off 2026, MCC cutoff 2026, NEET AIQ cutoff 2026, NEET round wise cutoff, NEET closing rank 2026, MBBS cutoff 2026, NEET college cutoff, NEET cutoff analyzer, AIQ cutoff, state quota MBBS cutoff, NEET closing rank government colleges, MBBS admission cutoff, NEET 2025 cutoff, medical college cutoff India"
        jsonLd={jsonLd}
      />

      <div className="min-h-screen bg-[#F4FBF8] pb-4">
        {/* Breadcrumb */}
        <div className="w-full border-b border-[#D6EFE4] bg-white">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-[60px] py-3 text-[0.875rem] text-gray-500 font-medium">
            <Link to="/" className="hover:underline cursor-pointer">Home</Link>
            <span className="mx-1">{">"}</span>
            <span className="text-gray-800">NEET Cutoffs</span>
          </div>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden">
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(120deg, #064E3B 0%, #047857 45%, #059669 100%)" }}
          />
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-emerald-300/20 blur-2xl" />
          <div className="relative max-w-[1240px] mx-auto px-4 sm:px-8 pt-10 pb-14 text-center lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:text-left">
            <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-4 py-1.5 text-xs font-semibold text-emerald-50 ring-1 ring-white/25">
              <TableProperties className="h-3.5 w-3.5" />
              NEET UG 2026 · MCC All India Quota cut-offs
            </span>
            <h1 className="mt-5 text-3xl md:text-[42px] font-bold text-white leading-tight">
              NEET Cutoff 2026: Round-wise MBBS Closing Ranks
            </h1>
            <p className="mt-3 text-emerald-50/90 text-sm md:text-base max-w-2xl mx-auto lg:mx-0">
              The last All India Rank that got a seat at each MBBS and BDS college in NEET UG 2026
              MCC counselling, round by round — Round 1, 2, 3 and the stray rounds — in every
              category, including PwD. Pick an earlier year to compare with 2022–2025.
            </p>
            <Link
              to="/neet-college-predictor"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm hover:opacity-95"
            >
              <Download className="h-4 w-4" />
              New: college-wise cutoffs, year by year — and a free PDF
              <ArrowRight className="h-4 w-4" />
            </Link>
            </div>
            <PredictorApplyCard exam="neet" page="neet_cutoffs" className="mx-auto mt-6 max-w-[560px] lg:mx-0 lg:mt-0 lg:max-w-none" />
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 -mt-8 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl ring-1 ring-emerald-900/5 p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-4">
                <Label>College</Label>
                {isMcc ? (
                  <CollegeSearch value={college} onChange={setCollege} />
                ) : (
                  <CollegeAutocomplete value={college} onChange={setCollege} state={state} />
                )}
              </div>

              {isMcc ? (
                <div className="md:col-span-2">
                  <Label>Course</Label>
                  <FilterSelect value={course} onChange={setCourse} items={[...MCC_COURSES]} />
                </div>
              ) : (
                <div className="md:col-span-2">
                  <Label>State</Label>
                  <FilterSelect value={state} onChange={setState} items={options.states} />
                </div>
              )}
              <div className="md:col-span-2">
                <Label>Quota</Label>
                <FilterSelect
                  value={quota}
                  onChange={changeQuota}
                  items={isMcc ? QUOTAS_2026.map((q) => q.value) : options.quotas}
                  labelFor={quotaName}
                />
              </div>
              <div className="md:col-span-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className={selectClass}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Year</Label>
                <Select value={String(year)} onValueChange={(v) => changeYear(Number(v))}>
                  <SelectTrigger className={selectClass}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 mt-6">
          {/* What is this / how to read it */}
          <div className="mb-5 rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Info className="h-5 w-5 shrink-0 mt-0.5" style={{ color: ACCENT }} />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-800">
                  What this shows &amp; how to use it
                </h2>
                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
                  NEET counselling happens in several rounds. In each round, the{" "}
                  <strong className="text-gray-800">closing rank</strong> is the last (highest)
                  All India Rank that got a seat in that college. Because more seats open up
                  later, the closing rank usually goes <em>up</em> each round — so a college can
                  still be within reach in Round 2 or 3 even if it closed at a better rank in
                  Round 1.
                </p>
                <div className="mt-3 grid sm:grid-cols-3 gap-2.5">
                  <Step
                    n={1}
                    text={`Search a college, or filter by ${isMcc ? "course" : "state"}, quota & category.`}
                  />
                  <Step n={2} text="Read across the rounds to see how the closing rank rises." />
                  <Step n={3} text="Compare it with your rank to judge your realistic chances." />
                </div>
                <p className="mt-3 text-xs text-gray-500 bg-emerald-50/70 rounded-lg px-3 py-2">
                  Example: if a college closes at <strong>12,352</strong> in Round 1 and{" "}
                  <strong>20,147</strong> by Round 3, a rank near 20,000 could still get a seat in
                  the later rounds.
                </p>
              </div>
            </div>
          </div>

          {/* Summary line */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="text-sm text-gray-600">
              {loading ? (
                "Loading cutoffs…"
              ) : (
                <>
                  <span className="font-bold text-gray-800">{groups.length.toLocaleString("en-IN")}</span>{" "}
                  {college ? "matching entries" : "colleges"} · {categoryName(category)} ·{" "}
                  {quotaName(quota)} · {isMcc ? `${course} · ` : ""}
                  {year}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => navigate("/neet-college-predictor")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:gap-2.5 transition-all cursor-pointer"
            >
              Predict my colleges from rank <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-white rounded-xl border border-emerald-100 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-rose-100 p-10 text-center text-rose-600">
              {error}
            </div>
          ) : groups.length === 0 ? (
            <div className="bg-white rounded-2xl border border-emerald-100 p-12 text-center">
              <Building2 className="h-12 w-12 text-emerald-300 mb-4 mx-auto" />
              <h3 className="text-lg font-bold text-gray-800 mb-1">No cutoffs for these filters</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Try a different quota, category or year — or clear the college search to
                browse all colleges.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop: round-wise table */}
              <div className="hidden md:block bg-white rounded-2xl border border-emerald-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-emerald-50/70 text-emerald-900">
                        <th className="text-left font-bold px-4 py-3 sticky left-0 bg-emerald-50/70 min-w-[240px]">
                          College
                        </th>
                        {!isMcc && (
                          <th className="text-center font-bold px-3 py-3 whitespace-nowrap">Seats</th>
                        )}
                        {roundColumns.map((c) => (
                          <th key={c.round} className="text-center font-bold px-3 py-3 whitespace-nowrap">
                            {c.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pageGroups.map((g) => {
                        const totalSeats = Array.from(g.byRound.values()).reduce(
                          (s, r) => s + (r.seats || 0),
                          0,
                        );
                        return (
                          <tr key={g.key} className="border-t border-gray-100 hover:bg-emerald-50/30">
                            <td className="px-4 py-3 sticky left-0 bg-white">
                              <p className="font-semibold text-gray-800 leading-snug">
                                {g.college}
                                {g.women && <WomenTag />}
                              </p>
                              {g.state && (
                                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {g.state}
                                  </span>
                                  {g.type && <span>· {g.type}</span>}
                                </p>
                              )}
                            </td>
                            {!isMcc && (
                              <td className="px-3 py-3 text-center text-gray-600 font-medium">
                                {totalSeats || "-"}
                              </td>
                            )}
                            {roundColumns.map((c) => {
                              const row = g.byRound.get(c.round);
                              return (
                                <td key={c.round} className="px-3 py-3 text-center">
                                  {row ? (
                                    <div>
                                      <p className="font-bold text-emerald-700 whitespace-nowrap">
                                        {row.closing_rank?.toLocaleString("en-IN")}
                                      </p>
                                      {row.closing_score != null && (
                                        <p className="text-[11px] text-gray-400">
                                          {row.closing_score} sc
                                        </p>
                                      )}
                                      {row.opening_rank != null && (
                                        <p className="text-[11px] text-gray-400 whitespace-nowrap">
                                          from {row.opening_rank.toLocaleString("en-IN")}
                                        </p>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-gray-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile: one card per college with round chips */}
              <div className="md:hidden space-y-3">
                {pageGroups.map((g) => {
                  const totalSeats = Array.from(g.byRound.values()).reduce(
                    (s, r) => s + (r.seats || 0),
                    0,
                  );
                  return (
                    <div key={g.key} className="bg-white rounded-xl border border-emerald-100 p-4">
                      <p className="font-bold text-gray-800 leading-snug">
                        {g.college}
                        {g.women && <WomenTag />}
                      </p>
                      {g.state && (
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {g.state}
                          </span>
                          {g.type && <span>· {g.type}</span>}
                          {totalSeats > 0 && <span>· {totalSeats} seats</span>}
                        </p>
                      )}
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {roundColumns.map((c) => {
                          const row = g.byRound.get(c.round);
                          if (!row) return null;
                          return (
                            <div
                              key={c.round}
                              className="rounded-lg border border-emerald-100 bg-emerald-50/40 px-2.5 py-2 text-center"
                            >
                              <p className="text-[11px] font-semibold leading-tight text-emerald-700">
                                {c.label}
                              </p>
                              <p className="mt-0.5 text-sm font-extrabold text-gray-800">
                                {row.closing_rank?.toLocaleString("en-IN")}
                              </p>
                              {row.closing_score != null && (
                                <p className="text-[10px] text-gray-400">{row.closing_score} score</p>
                              )}
                              {row.opening_rank != null && (
                                <p className="text-[10px] text-gray-400">
                                  from {row.opening_rank.toLocaleString("en-IN")}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                {isMhState
                  ? "Numbers are the closing rank (last allotted NEET All India Rank) in each Maharashtra state quota round; “from” is the first rank allotted there in that round. Lines marked “women’s seats” are seats reserved for female candidates."
                  : isMcc
                  ? "Numbers are the closing rank (last allotted All India Rank) in each MCC round; “from” is the first rank allotted there in that round."
                  : "Numbers are the closing rank (last allotted All India Rank) for each round; “sc” / “score” is the closing NEET score."}{" "}
                A missing round means no seat was allotted in that round for this college / quota /
                category.
              </p>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 h-10 rounded-lg border border-emerald-200 text-sm font-medium hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600 px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 h-10 rounded-lg border border-emerald-200 text-sm font-medium hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

          <NeetMccTopCutoffs />

          {/* Counselling CTA band */}
          <div className="mt-8 rounded-2xl overflow-hidden">
            <div
              className="relative px-6 py-8 sm:px-10 sm:py-9 text-white"
              style={{ background: "linear-gradient(120deg, #047857 0%, #059669 60%, #10B981 100%)" }}
            >
              <div className="relative max-w-3xl">
                <h2 className="text-xl sm:text-2xl font-bold">
                  Numbers tell you where you can get in. People tell you where you’ll thrive.
                </h2>
                <p className="mt-2 text-emerald-50/90 text-sm sm:text-base">
                  Cutoffs are only half the decision. Talk to verified MBBS seniors from these
                  colleges and to counsellors who guide your MCC & state choice-filling — so
                  you fill your preference list in the right order and don’t lose a seat you deserved.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate("/counsellor-listing")}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 hover:opacity-95 cursor-pointer"
                  >
                    <Users className="h-4 w-4" />
                    Talk to a counsellor
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/pro-buddies")}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-900/30 ring-1 ring-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900/40 cursor-pointer"
                  >
                    <Stethoscope className="h-4 w-4" />
                    Connect with a senior
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cross-link to the college predictor. This page answers "what closed
            at what rank"; that one answers "which of those can I get" — and it
            is the only place with the year-wise, source-labelled cutoffs and the
            downloadable list, so it is worth saying so plainly. */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 mt-8">
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
              New
            </span>
            <h2 className="mt-3 text-xl sm:text-2xl font-bold text-gray-900">
              College-wise NEET cutoffs — every year, every round, in one card
            </h2>
            <p className="mt-2 max-w-3xl text-sm sm:text-[15px] leading-relaxed text-gray-600">
              Our NEET College Predictor now shows each college&rsquo;s closing rank broken
              out year by year and round by round — R1, R2, R3 and onwards — with every
              figure labelled <span className="font-semibold text-emerald-700">Official</span>{" "}
              when it is parsed from the counselling authority&rsquo;s own document, or{" "}
              <span className="font-semibold text-gray-700">Reference</span> when it comes from
              public directories. You can see exactly which round a seat closed in instead of
              guessing from a single number.
            </p>

            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: TableProperties,
                  title: "Year-wise round cutoffs",
                  body: "R1 to R3 closing ranks for every year we hold data for, per college.",
                },
                {
                  icon: Info,
                  title: "Source on every rank",
                  body: "Official state PDFs are marked apart from scraped directory figures.",
                },
                {
                  icon: Download,
                  title: "Download the full list",
                  body: "A branded PDF of every MBBS/BDS college with seats, fees and cutoffs.",
                },
              ].map((f) => (
                <li key={f.title} className="rounded-xl bg-[#F4FBF8] p-4">
                  <f.icon className="h-5 w-5 text-emerald-600" />
                  <p className="mt-2 text-sm font-semibold text-gray-900">{f.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-gray-600">{f.body}</p>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/neet-college-predictor"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Building2 className="h-4 w-4" />
                Open the College Predictor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/mbbs-colleges"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50"
              >
                Browse all MBBS colleges
              </Link>
            </div>
          </div>
        </div>

        {/* Long-form SEO content */}
        <SeoArticle
          eyebrow="NEET Counselling Guide"
          title={neetCutoffContent.title}
          intro={neetCutoffContent.intro}
          sections={neetCutoffContent.sections}
          faqs={neetCutoffContent.faqs}
          accent={ACCENT}
          className="mt-4"
        />

        <AdSenseUnit />
        <OtherPredictors currentPath="/neet-cutoffs" accent={ACCENT} />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

const selectClass =
  "w-full h-12 border border-emerald-200 rounded-xl text-base text-gray-800 bg-white focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 cursor-pointer";

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-gray-700 mb-1.5">{children}</label>;
}

function WomenTag() {
  return <span className="ml-1.5 text-xs font-medium text-gray-500">(women&rsquo;s seats)</span>;
}

function Step({ n, text }: { n: number; text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
        {n}
      </span>
      <span className="text-xs text-gray-600 leading-snug">{text}</span>
    </div>
  );
}

/** Free-text college search for MCC years (matches part of the college name). */
function CollegeSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    const q = text.trim();
    if (q === value || (q.length > 0 && q.length < 3)) return;
    const t = setTimeout(() => onChange(q), 350);
    return () => clearTimeout(t);
  }, [text, value, onChange]);

  return (
    <div className="relative">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search a medical college…"
        aria-label="Search a medical college"
        className="w-full h-12 pl-10 pr-10 bg-white border border-emerald-200 rounded-xl text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all"
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            setText("");
            onChange("");
          }}
          aria-label="Clear college"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  items,
  labelFor,
}: {
  value: string;
  onChange: (v: string) => void;
  items: string[];
  labelFor?: (v: string) => string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={selectClass}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {items.map((it) => (
          <SelectItem key={it} value={it}>
            {labelFor ? labelFor(it) : it}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
