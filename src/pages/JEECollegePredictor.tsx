import { ADMISSION_YEAR } from "../lib/admissionYear";
import LoginGate from "@/components/leads/LoginGate";
import { useState, useMemo, useEffect, useRef, useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  JEE_COLLEGE_TOP_N,
  JEE_HOME_STATES,
  predictJEEColleges,
  type JEECollegePredictionResponse,
  type College,
} from "@/api/jee";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import { readNumberParam } from "@/lib/predictorPrefill";
import PageSEO from "@/components/SEO/PageSEO";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import OtherPredictors from "@/components/predictors/OtherPredictors";
import CounsellingCTA from "@/components/predictors/CounsellingCTA";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import PredictorLeadPrompt from "@/components/predictors/PredictorLeadPrompt";
import WhatsAppShare from "@/components/predictors/WhatsAppShare";
import { formatShareNumber } from "@/lib/predictorShare";
import { persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";
import { JEE_COLLEGE_PREDICTOR as COPY } from "@/content/jeePredictors";
import {
  ChanceBadge,
  ChanceLegend,
  JEE_INPUT_CLASS,
  JEE_PRIMARY_CLASS,
  JEE_SELECT_CLASS,
  JeeField,
  JeeSubmitCell,
  JEE_CONTAINER_CLASS,
  JeeHero,
  JeeToolContent,
  PredictionError,
  QuotaBadge,
  SkeletonBlock,
} from "@/components/jee/JeeUi";
import { jeeCrumbs, jeeToolJsonLd, josaaSourceLabel } from "@/lib/jeeTools";
import { estimateJeeRank, type JeeRankEstimate } from "@/lib/jeeRankEstimate";
import { trackEvent } from "@/lib/analytics";

type PredictionMode = "marks" | "percentile";

/** JEE Main Paper 1 is marked out of 300 (src/content/examGuides.ts). */
const MAX_MARKS = 300;

const INSTITUTE_FILTERS = ["All Institutes", "NITs", "IIITs", "GFTIs"] as const;
const FILTER_LABEL: Record<string, string> = { "All Institutes": "All", NITs: "NITs", IIITs: "IIITs", GFTIs: "GFTIs" };

const TYPE_FOR_FILTER: Record<string, string> = { NITs: "NIT", IIITs: "IIIT", GFTIs: "GFTI" };

/** Categories with their own seats, where a category rank can be compared. */
const CATEGORIES_WITH_RANK = new Set(["OBC", "EWS", "SC", "ST"]);

/** "" in the form = no home state chosen. Radix Select items can't use "" as a value. */
const NO_STATE = "__none";

/**
 * The institute-type filter: by the answer's institute type, or for an answer
 * without one (the backup service) by the short name, as the page always did.
 */
function matchesInstitute(college: College, filter: string): boolean {
  if (filter === "All Institutes") return true;
  if (college.institute_type) return college.institute_type === TYPE_FOR_FILTER[filter];
  const name = college.institute_short.toUpperCase();
  if (filter === "NITs") {
    return name.includes("NIT");
  } else if (filter === "IIITs") {
    return name.includes("IIIT");
  } else if (filter === "GFTIs") {
    return (
      !name.includes("NIT") &&
      !name.includes("IIIT") &&
      !name.includes("IIT")
    );
  }
  return true;
}

export default function JEECollegePredictor() {
  const uid = useId();
  const [mode, setMode] = useState<PredictionMode>("marks");
  const [marks, setMarks] = useState<string>("");
  const [percentile, setPercentile] = useState<string>("");
  const [scoreTouched, setScoreTouched] = useState(false);
  const [shiftLevel, setShiftLevel] = useState<string>("moderate");
  const [category, setCategory] = useState<string>("General");
  // Optional: with it, home-state seats at NITs in that state are counted (JoSAA's rule).
  const [homeState, setHomeState] = useState<string>("");
  // Optional, only for categories with their own seats.
  const [categoryRank, setCategoryRank] = useState<string>("");
  const [pool, setPool] = useState<string>("Gender-Neutral");
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] =
    useState<JEECollegePredictionResponse | null>(null);
  const [search, setSearch] = useState<PredictorSearch | null>(null);
  // A failed prediction still offers the call-back form (see the rank predictor).
  const [predictionFailed, setPredictionFailed] = useState(false);
  // When the list can't load, the rank worked out in the browser from the same score.
  const [rankEstimate, setRankEstimate] = useState<JeeRankEstimate | null>(null);
  const [failedMarks, setFailedMarks] = useState<number | null>(null);

  // Filter and sort states
  const [instituteFilter, setInstituteFilter] =
    useState<string>("All Institutes");
  const [sortBy, setSortBy] = useState<string>("Ascending");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const collegesPerPage = 10;
  const [expandedPrograms, setExpandedPrograms] = useState<Set<number>>(
    new Set(),
  );

  // Track last submitted values to avoid unnecessary API calls
  const lastParamsRef = useRef<{
    mode: string;
    marks: string;
    percentile: string;
    shiftLevel: string;
    category: string;
    homeState: string;
    categoryRank: number | null;
    pool: string;
  } | null>(null);

  const showCategoryRank = CATEGORIES_WITH_RANK.has(category);
  const categoryRankValue = Number(categoryRank);
  const categoryRankError =
    showCategoryRank && categoryRank.trim() !== "" && !(Number.isInteger(categoryRankValue) && categoryRankValue >= 1)
      ? "Enter a whole number, or leave it blank"
      : null;
  /** The category rank to send: only for a category with its own seats, and only a valid one. */
  const sentCategoryRank = showCategoryRank && categoryRank.trim() !== "" && !categoryRankError ? categoryRankValue : null;

  const runPrediction = async () => {
    // Validation based on mode
    if (mode === "marks") {
      if (!marks) {
        toast.error("Please enter your JEE marks");
        return;
      }
      const marksValue = parseFloat(marks);
      if (isNaN(marksValue) || marksValue < 0) {
        toast.error("Please enter a valid marks value");
        return;
      }
    } else {
      if (!percentile) {
        toast.error("Please enter your JEE percentile");
        return;
      }
      const percentileValue = parseFloat(percentile);
      if (
        isNaN(percentileValue) ||
        percentileValue < 0 ||
        percentileValue > 100
      ) {
        toast.error("Please enter a valid percentile (0-100)");
        return;
      }
    }

    // Recorded so a lead created later (quick form or login) carries the search.
    const searchInfo: PredictorSearch = {
      exam: "JEE Main",
      tool: "College Predictor",
      summary: [
        mode === "marks" ? `${marks} marks` : `${percentile} percentile`,
        `${shiftLevel} shift`,
        sentCategoryRank !== null ? `${category} (category rank ${sentCategoryRank})` : category,
        ...(homeState ? [`home state ${homeState}`] : []),
        pool,
      ].join(" · "),
    };
    persistPredictorSearch(searchInfo);
    setSearch(searchInfo);

    // Check if params actually changed
    const currentParams = { mode, marks, percentile, shiftLevel, category, homeState, categoryRank: sentCategoryRank, pool };
    const paramsChanged = !lastParamsRef.current ||
      JSON.stringify(lastParamsRef.current) !== JSON.stringify(currentParams);
    if (!paramsChanged && prediction) return;

    setIsLoading(true);
    setPrediction(null);
    trackEvent("jee_predictor_submitted", { tool: "college", input: mode });

    try {
      // Open to everyone: the college API needs no account.
      // Other-state seats unless a home state is given (the backup service only knows the quota).
      const requestData: Parameters<typeof predictJEEColleges>[0] = {
        shift_level: shiftLevel,
        category,
        quota: "Other State",
        pool,
        top_n: JEE_COLLEGE_TOP_N,
      };
      if (homeState) requestData.home_state = homeState;
      if (sentCategoryRank !== null) requestData.category_rank = sentCategoryRank;

      // Add only marks OR percentile, not both
      if (mode === "marks") {
        requestData.marks = parseFloat(marks);
      } else {
        requestData.percentile = parseFloat(percentile);
      }

      const response = await predictJEEColleges(requestData);
      setPrediction(response);
      setPredictionFailed(false);
      setRankEstimate(null);
      setCurrentPage(1);
      lastParamsRef.current = currentParams;
      trackEvent("jee_predictor_result", { tool: "college", path: "server", results: response.colleges?.length ?? 0 });
    } catch (error) {
      console.error("[ProCounsel] JEE college prediction failed:", error);
      trackEvent("jee_predictor_error", { tool: "college", path: "server" });
      // No college list without the closing-rank data, but the rank itself can
      // still be worked out here, so the student leaves with something.
      const estimate = estimateJeeRank(
        mode === "marks" ? { marks: parseFloat(marks) } : { percentile: parseFloat(percentile) },
      );
      setRankEstimate(estimate);
      setFailedMarks(mode === "marks" ? parseFloat(marks) : null);
      if (estimate) trackEvent("jee_predictor_result", { tool: "college", path: "estimate", results: 0 });
      else trackEvent("jee_predictor_error", { tool: "college", path: "estimate" });
      setPredictionFailed(true);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScoreTouched(true);
    void runPrediction();
  };

  const formatRank = (rank: number | null) => {
    if (rank === null || rank === undefined) return "N/A";
    return rank.toLocaleString("en-IN");
  };

  const togglePrograms = (index: number) => {
    setExpandedPrograms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  /** Colleges per institute type, shown in the filter buttons. */
  const filterCounts = useMemo(() => {
    const colleges = prediction?.colleges ?? [];
    return Object.fromEntries(
      INSTITUTE_FILTERS.map((f) => [f, colleges.filter((c) => matchesInstitute(c, f)).length]),
    ) as Record<string, number>;
  }, [prediction?.colleges]);

  // Only types with results get a tab, and the tabs only show when there are two types to choose
  // between: an empty tab, or a single tab equal to "All", would do nothing.
  const typeFilters = INSTITUTE_FILTERS.filter((f) => f !== "All Institutes" && (filterCounts[f] ?? 0) > 0);
  const showTypeFilters = typeFilters.length > 1;
  const visibleFilters: string[] = showTypeFilters ? ["All Institutes", ...typeFilters] : ["All Institutes"];
  const activeFilter = visibleFilters.includes(instituteFilter) ? instituteFilter : "All Institutes";

  // Filter and sort colleges
  const filteredAndSortedColleges = useMemo(() => {
    if (!prediction?.colleges) return [];

    const filtered = prediction.colleges.filter((college) => matchesInstitute(college, activeFilter));

    // Sort by closing rank
    filtered.sort((a, b) => {
      if (sortBy === "Ascending") {
        return a.closing_rank - b.closing_rank;
      } else {
        return b.closing_rank - a.closing_rank;
      }
    });

    return filtered;
  }, [prediction?.colleges, activeFilter, sortBy]);

  // Pagination
  const totalPages = Math.ceil(
    filteredAndSortedColleges.length / collegesPerPage,
  );
  const startIndex = (currentPage - 1) * collegesPerPage;
  const endIndex = startIndex + collegesPerPage;
  const paginatedColleges = filteredAndSortedColleges.slice(
    startIndex,
    endIndex,
  );

  // Opened from the home page hero with a percentile: start in percentile mode, filled in.
  useEffect(() => {
    const value = readNumberParam("percentile", { min: 0, max: 100 });
    if (value === null) return;
    setMode("percentile");
    setPercentile(value);
  }, []);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [instituteFilter, sortBy]);

  // Clear prediction when category, home state, category rank, pool, or shift level changes to force re-fetch
  useEffect(() => {
    setPrediction(null);
  }, [category, homeState, sentCategoryRank, pool, shiftLevel]);

  const switchMode = (next: PredictionMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === "marks") setPercentile("");
    else setMarks("");
    setScoreTouched(false);
    setPrediction(null);
  };

  const score = mode === "marks" ? marks : percentile;
  const scoreValue = parseFloat(score);
  const scoreMax = mode === "marks" ? MAX_MARKS : 100;
  const scoreError =
    score.trim() === ""
      ? "Enter your score"
      : isNaN(scoreValue) || scoreValue < 0 || scoreValue > scoreMax
        ? mode === "marks"
          ? `Enter marks between 0 and ${MAX_MARKS}`
          : "Enter a percentile between 0 and 100"
        : null;
  const showScoreError = scoreTouched && score.trim() !== "" && !!scoreError;

  const ids = {
    score: `${uid}-score`,
    shift: `${uid}-shift`,
    category: `${uid}-category`,
    categoryRank: `${uid}-category-rank`,
    homeState: `${uid}-home-state`,
    pool: `${uid}-pool`,
  };

  // The service's rank first; the one worked out here from the same score only if it sent none.
  const displayRank = useMemo(() => {
    if (!prediction) return null;
    if (Number.isFinite(prediction.estimated_rank)) return prediction.estimated_rank;
    const local = estimateJeeRank(mode === "marks" ? { marks: parseFloat(marks) } : { percentile: parseFloat(percentile) });
    return local?.estimatedRank ?? null;
    // Recomputed only when a new answer arrives (the score in the form may have moved on since).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prediction]);

  // Page numbers around the current page (at most 5), as before.
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (currentPage <= 3) return i + 1;
    if (currentPage >= totalPages - 2) return totalPages - 4 + i;
    return currentPage - 2 + i;
  });

  return (
    <>
      <PageSEO
        title={COPY.title}
        description={COPY.description}
        canonical={COPY.path}
        keywords={`JEE Main college predictor, JEE college predictor by rank, JEE college predictor by percentile, NIT predictor, IIIT predictor, JoSAA college predictor ${ADMISSION_YEAR}`}
        jsonLd={jeeToolJsonLd(COPY)}
      />
      <main className="min-h-screen bg-[#F4F6FC] pb-8 text-[#0E1629]">
        <JeeHero
          crumbs={jeeCrumbs(COPY.name)}
          title={COPY.h1}
          lead={COPY.lead}
          aside={<PredictorApplyCard exam="jee" page="jee_college_predictor" />}
          asideOnPhones={false}
        />

        <div className={`${JEE_CONTAINER_CLASS} pt-6 sm:pt-8`}>
          <>
            {/* Input card */}
            <section aria-labelledby={`${uid}-form`} className="rounded-2xl border border-[#E3E7F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
              <h2 id={`${uid}-form`} className="font-[Poppins] text-[18px] font-semibold text-[#0E1629] sm:text-[20px]">
                Your details
              </h2>

              <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <fieldset className="min-w-0">
                  <legend className="mb-2 block text-[14px] font-medium text-slate-800">Predict with</legend>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F3F9] p-1">
                    {(
                      [
                        ["marks", "Marks"],
                        ["percentile", "Percentile"],
                      ] as const
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={mode === m}
                        onClick={() => switchMode(m)}
                        className={`min-h-10 cursor-pointer rounded-lg px-5 font-[Poppins] text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/30 ${
                          mode === m ? "bg-white text-[#0E1629] shadow-[0_1px_2px_rgba(15,23,42,0.08)]" : "text-slate-600 hover:text-[#0E1629]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="lg:col-span-2">
                  <JeeField
                    id={ids.score}
                    label={mode === "marks" ? "Paper 1 marks" : "NTA percentile"}
                    hint={mode === "marks" ? `Out of ${MAX_MARKS}` : "As shown on your scorecard"}
                    error={showScoreError ? scoreError : null}
                  >
                    <input
                      id={ids.score}
                      type="number"
                      inputMode="decimal"
                      step={mode === "marks" ? "1" : "0.0000001"}
                      min="0"
                      max={mode === "marks" ? MAX_MARKS : 100}
                      value={score}
                      onChange={(e) => {
                        if (mode === "marks") {
                          setMarks(e.target.value);
                        } else {
                          setPercentile(e.target.value);
                        }
                      }}
                      onBlur={() => setScoreTouched(true)}
                      placeholder={mode === "marks" ? "e.g. 180" : "e.g. 97.45"}
                      aria-invalid={showScoreError || undefined}
                      aria-describedby={showScoreError ? `${ids.score}-error` : `${ids.score}-hint`}
                      className={JEE_INPUT_CLASS}
                      required
                    />
                  </JeeField>
                </div>

                <JeeField id={ids.shift} label="How hard was your shift?">
                  <Select value={shiftLevel} onValueChange={setShiftLevel}>
                    <SelectTrigger id={ids.shift} className={JEE_SELECT_CLASS}>
                      <SelectValue placeholder="Select shift level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="difficult">Difficult</SelectItem>
                    </SelectContent>
                  </Select>
                </JeeField>

                <JeeField id={ids.category} label="Category">
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id={ids.category} className={JEE_SELECT_CLASS}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="OBC">OBC</SelectItem>
                      <SelectItem value="SC">SC</SelectItem>
                      <SelectItem value="ST">ST</SelectItem>
                      <SelectItem value="EWS">EWS</SelectItem>
                    </SelectContent>
                  </Select>
                </JeeField>

                {showCategoryRank && (
                  <JeeField
                    id={ids.categoryRank}
                    label="Category rank"
                    hint="Optional. Leave blank if you don't have it yet"
                    error={categoryRankError}
                  >
                    <input
                      id={ids.categoryRank}
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="1"
                      value={categoryRank}
                      onChange={(e) => setCategoryRank(e.target.value)}
                      placeholder="e.g. 4500"
                      aria-invalid={!!categoryRankError || undefined}
                      aria-describedby={categoryRankError ? `${ids.categoryRank}-error` : `${ids.categoryRank}-hint`}
                      className={JEE_INPUT_CLASS}
                    />
                  </JeeField>
                )}

                <JeeField id={ids.homeState} label="Your home state" hint="Optional. Adds home-state seats at NITs">
                  <Select value={homeState} onValueChange={(value) => setHomeState(value === NO_STATE ? "" : value)}>
                    <SelectTrigger id={ids.homeState} aria-describedby={`${ids.homeState}-hint`} className={JEE_SELECT_CLASS}>
                      <SelectValue placeholder="Choose your state" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      <SelectItem value={NO_STATE}>Don't use a home state</SelectItem>
                      {JEE_HOME_STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </JeeField>

                <JeeField id={ids.pool} label="Seat pool">
                  <Select value={pool} onValueChange={setPool}>
                    <SelectTrigger id={ids.pool} className={JEE_SELECT_CLASS}>
                      <SelectValue placeholder="Select pool" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Gender-Neutral">Gender-Neutral</SelectItem>
                      <SelectItem value="Female-Only">Female-Only</SelectItem>
                    </SelectContent>
                  </Select>
                </JeeField>

                <JeeSubmitCell>
                  <button type="submit" disabled={isLoading || !!scoreError || !!categoryRankError} className={JEE_PRIMARY_CLASS}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
                        Finding colleges
                      </>
                    ) : (
                      "Predict colleges"
                    )}
                  </button>
                </JeeSubmitCell>
              </form>
            </section>

            {/* Loading */}
            {isLoading && (
              <div aria-busy="true" aria-live="polite" className="mt-6 overflow-hidden rounded-2xl border border-[#E3E7F0] bg-white">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <p className="text-[14px] font-medium text-slate-600">Finding colleges for your rank…</p>
                  <SkeletonBlock className="mt-3 h-6 w-52" />
                  <SkeletonBlock className="mt-3 h-4 w-72 max-w-full" />
                </div>
                <ul className="divide-y divide-slate-100">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <li key={i} className="flex items-start justify-between gap-4 p-5 sm:px-6">
                      <div className="min-w-0 flex-1">
                        <SkeletonBlock className="h-5 w-1/2" />
                        <SkeletonBlock className="mt-2 h-4 w-3/4" />
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <SkeletonBlock className="h-6 w-20 rounded-full" />
                        <SkeletonBlock className="h-4 w-16" />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Error */}
            {predictionFailed && !isLoading && !prediction && (
              <PredictionError
                onRetry={() => void runPrediction()}
                busy={isLoading}
                title="We couldn't load your college list just now"
              >
                <p className="mt-1.5 max-w-xl text-[14px] leading-6 text-amber-900">
                  Your details are still here, so try again in a minute.
                  {rankEstimate ? " Meanwhile, here is where your score puts you." : ""}
                </p>
                {rankEstimate && (
                  <LoginGate tool="jee_college_predictor" className="mt-4">
                    <div className="rounded-xl border border-amber-200/80 bg-white p-4 sm:p-5">
                      <p className="text-[13px] text-slate-500">Estimated JEE Main rank</p>
                      <p className="mt-1 font-[Poppins] text-[26px] font-semibold leading-tight tabular-nums text-[#182452]">
                        {formatRank(rankEstimate.rank.best)} – {formatRank(rankEstimate.rank.worst)}
                      </p>
                      <p className="mt-1 text-[13px] leading-5 text-slate-500">
                        Worked out from {failedMarks !== null ? "past years' marks vs percentile" : "the number of candidates who sat the exam"}. Your official rank comes with the result.
                      </p>
                      <Link
                        to={failedMarks !== null ? `/jee-rank-predictor?marks=${encodeURIComponent(String(failedMarks))}` : "/jee-rank-predictor"}
                        className="group mt-3 inline-flex min-h-11 items-center gap-1.5 font-[Poppins] text-[14px] font-semibold text-[#2F43F2] hover:underline"
                      >
                        See your rank in detail
                        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                      </Link>
                    </div>
                  </LoginGate>
                )}
                <p className="mt-4 max-w-xl text-[14px] leading-6 text-amber-900">
                  Want a shortlist today?{" "}
                  <a href="#jee-college-callback" className="font-medium underline underline-offset-2">
                    Ask a counsellor
                  </a>{" "}
                  or call{" "}
                  <a href="tel:+917004789484" className="font-medium underline underline-offset-2">
                    +91 70047 89484
                  </a>
                  .
                </p>
              </PredictionError>
            )}

            {/* Results */}
            {prediction && (
              <LoginGate tool="jee_college_predictor" className="mt-6">
                <section aria-labelledby={`${uid}-results`} className="overflow-hidden rounded-2xl border border-[#E3E7F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                    <div className="min-w-0">
                      <h2 id={`${uid}-results`} className="font-[Poppins] text-[20px] font-semibold text-[#0E1629] sm:text-[22px]">
                        Colleges for your rank
                      </h2>
                      <p className="mt-1.5 text-[14px] text-slate-600">
                        {displayRank !== null && (
                          <>
                            Estimated rank{" "}
                            <span className="font-semibold tabular-nums text-[#182452]">{formatRank(displayRank)}</span>
                            {" · "}
                          </>
                        )}
                        {category}
                        {prediction.home_state || homeState ? ` · ${prediction.home_state || homeState}` : ""} · {pool}
                      </p>
                      <p className="mt-1 text-[13px] text-slate-500">
                        {josaaSourceLabel(prediction.year, prediction.round)}, as a guide. Cut-offs change every year.
                      </p>
                    </div>
                    <WhatsAppShare
                      summary={`My JEE Main college prediction: ${prediction.colleges.length} college options${displayRank !== null ? ` at an estimated rank of ~${formatShareNumber(displayRank)}` : ""}. Check which colleges fit your rank:`}
                      path="/jee-college-predictor"
                      predictor="jee_college_predictor"
                    />
                  </div>

                  {/* Toolbar: institute type and sort */}
                  <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    {showTypeFilters && (
                      <div role="group" aria-label="Institute type" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {visibleFilters.map((filter) => (
                          <button
                            key={filter}
                            type="button"
                            aria-pressed={activeFilter === filter}
                            onClick={() => {
                              setInstituteFilter(filter);
                              setCurrentPage(1);
                            }}
                            className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/30 ${
                              activeFilter === filter ? "bg-[#EEF0FE] text-[#2F43F2]" : "text-slate-600 hover:bg-slate-50 hover:text-[#0E1629]"
                            }`}
                          >
                            {FILTER_LABEL[filter]}
                            <span className="tabular-nums text-[13px] text-slate-400">{filterCounts[filter] ?? 0}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 sm:ml-auto">
                      <span id={`${uid}-sort`} className="text-[13px] text-slate-500">
                        Closing rank
                      </span>
                      <Select
                        value={sortBy}
                        onValueChange={(value) => {
                          setSortBy(value);
                          setCurrentPage(1);
                        }}
                      >
                        <SelectTrigger aria-labelledby={`${uid}-sort`} className="h-10 w-auto cursor-pointer gap-2 rounded-lg border-slate-200 px-3 text-[14px] font-medium text-[#0E1629]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ascending">Low to high</SelectItem>
                          <SelectItem value="Descending">High to low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {paginatedColleges.length > 0 ? (
                    <>
                      <div className="px-5 pt-4 sm:px-6">
                        <ChanceLegend />
                      </div>
                      <ul className="mt-2 divide-y divide-slate-100">
                        {paginatedColleges.map((college, index) => {
                          const actualIndex = startIndex + index;
                          const isExpanded = expandedPrograms.has(actualIndex);
                          const programs = college.program_name ?? [];
                          const hasMultiplePrograms = programs.length > 1;
                          const femaleOnly = /female/i.test(college.gender ?? "");

                          return (
                            <li key={actualIndex} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6 sm:px-6">
                              <div className="min-w-0">
                                <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">
                                  {college.institute || college.institute_short}
                                </h3>
                                {(college.state || college.quota || femaleOnly) && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] text-slate-500">
                                    {college.state && <span>{college.state}</span>}
                                    <QuotaBadge quota={college.quota} />
                                    {femaleOnly && (
                                      <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[12px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                                        Female-only seat
                                      </span>
                                    )}
                                  </div>
                                )}
                                {programs.length > 0 && (
                                  <div className="mt-2">
                                    {!isExpanded && <p className="text-[14px] leading-6 text-slate-600">{programs[0]}</p>}
                                    {isExpanded && (
                                      <ul className="space-y-1 text-[14px] leading-6 text-slate-600">
                                        {programs.map((program, idx) => (
                                          <li key={idx}>{program}</li>
                                        ))}
                                      </ul>
                                    )}
                                    {hasMultiplePrograms && (
                                      <button
                                        type="button"
                                        aria-expanded={isExpanded}
                                        onClick={() => togglePrograms(actualIndex)}
                                        className="mt-1 inline-flex min-h-9 cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#2F43F2] hover:underline"
                                      >
                                        {isExpanded ? (
                                          <>
                                            <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                                            Show fewer programmes
                                          </>
                                        ) : (
                                          <>
                                            <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                                            {programs.length - 1} more {programs.length - 1 === 1 ? "programme" : "programmes"}
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-start sm:gap-2">
                                <ChanceBadge chance={college.chance} />
                                <p className="text-right text-[13px] text-slate-500">
                                  Closing rank{" "}
                                  <span className="block font-[Poppins] text-[16px] font-semibold tabular-nums text-[#182452] max-sm:inline">
                                    {formatRank(college.closing_rank)}
                                  </span>
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  ) : (
                    <div className="px-5 py-10 text-center sm:px-6">
                      {/* Only types with results get a tab, so an empty list means no college at all. */}
                      <p className="font-[Poppins] text-[16px] font-semibold text-[#0E1629]">No colleges matched these details</p>
                      <p className="mx-auto mt-1.5 max-w-md text-[14px] leading-6 text-slate-600">
                        Try another home state or seat pool, or ask a counsellor to look at your options with you.
                      </p>
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav aria-label="Result pages" className="flex flex-col items-center gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-between sm:px-6">
                      <p className="text-[13px] tabular-nums text-slate-500">
                        Showing {startIndex + 1}–{Math.min(endIndex, filteredAndSortedColleges.length)} of {filteredAndSortedColleges.length}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Previous page"
                          onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft className="h-5 w-5" aria-hidden />
                        </button>
                        {pageNumbers.map((pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            aria-current={currentPage === pageNum ? "page" : undefined}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg px-2 text-[14px] font-medium tabular-nums transition-colors ${
                              currentPage === pageNum ? "bg-[#EEF0FE] text-[#2F43F2]" : "text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {pageNum}
                          </button>
                        ))}
                        {totalPages > 5 && currentPage < totalPages - 2 && (
                          <span aria-hidden className="px-1 text-slate-400">
                            …
                          </span>
                        )}
                        {totalPages > 5 && !pageNumbers.includes(totalPages) && (
                          <button
                            type="button"
                            onClick={() => setCurrentPage(totalPages)}
                            className="flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg px-2 text-[14px] font-medium tabular-nums text-slate-600 transition-colors hover:bg-slate-100"
                          >
                            {totalPages}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Next page"
                          onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight className="h-5 w-5" aria-hidden />
                        </button>
                      </div>
                    </nav>
                  )}
                </section>
              </LoginGate>
            )}

            {prediction && search && (
              <PredictorLeadPrompt
                search={search}
                course="Engineering (B.Tech)"
                formId="jee_college_predictor"
                className="mt-6"
              />
            )}
            {predictionFailed && !prediction && search && (
              <div id="jee-college-callback" className="scroll-mt-28">
                <PredictorLeadPrompt
                  search={search}
                  course="Engineering (B.Tech)"
                  formId="jee_college_predictor"
                  heading="A counsellor can shortlist colleges for your rank with you."
                  className="mt-6"
                />
              </div>
            )}
            {/* Phones: the tool first, the partner card after it (the hero copy is desktop-only). */}
            <div className="mt-8 lg:hidden">
              <PredictorApplyCard exam="jee" page="jee_college_predictor" />
            </div>
            <JeeToolContent copy={COPY} />
          </>
        </div>

        <AdSenseUnit />
        <CounsellingCTA accent="#2F43F2" exam="JEE" />
        <OtherPredictors currentPath="/jee-college-predictor" accent="#2F43F2" />
      </main>
    </>
  );
}
