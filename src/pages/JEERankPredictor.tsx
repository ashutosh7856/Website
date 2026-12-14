import { ADMISSION_YEAR } from "@/lib/admissionYear";
import LoginGate from "@/components/leads/LoginGate";
import { useState, useEffect, useRef, useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { predictJEERank, type JEERankPredictionResponse } from "@/api/jee";
import { ArrowRight, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import OtherPredictors from "@/components/predictors/OtherPredictors";
import CounsellingCTA from "@/components/predictors/CounsellingCTA";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import PredictorLeadPrompt from "@/components/predictors/PredictorLeadPrompt";
import WhatsAppShare from "@/components/predictors/WhatsAppShare";
import { formatShareNumber } from "@/lib/predictorShare";
import { persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";
import { JEE_RANK_PREDICTOR as COPY } from "@/content/jeePredictors";
import {
  JEE_INPUT_CLASS,
  JEE_PRIMARY_CLASS,
  JEE_SELECT_CLASS,
  JeeField,
  JeeHero,
  JeeSubmitCell,
  JeeToolContent,
  JEE_CONTAINER_CLASS,
  PredictionError,
  SkeletonBlock,
} from "@/components/jee/JeeUi";
import { jeeCrumbs, jeeToolJsonLd } from "@/lib/jeeTools";
import { estimateAsRankPrediction } from "@/lib/jeeRankEstimate";
import { trackEvent } from "@/lib/analytics";
import { readNumberParam } from "@/lib/predictorPrefill";

/** JEE Main Paper 1 is marked out of 300 (src/content/examGuides.ts). */
const MAX_MARKS = 300;

const SHIFT_LABEL: Record<string, string> = { easy: "Easy", moderate: "Moderate", difficult: "Difficult" };

export default function JEERankPredictor() {
  const uid = useId();
  const [marks, setMarks] = useState<string>("");
  const [marksTouched, setMarksTouched] = useState(false);
  const [shiftLevel, setShiftLevel] = useState<string>("moderate");
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<JEERankPredictionResponse | null>(null);
  const [search, setSearch] = useState<PredictorSearch | null>(null);
  // The prediction service was down for hours (Nov 2026); a failed prediction
  // still shows the call-back form, so the visitor isn't left at a dead end.
  const [predictionFailed, setPredictionFailed] = useState(false);

  // Track last submitted values to avoid unnecessary API calls
  const lastParamsRef = useRef<{ marks: string; shiftLevel: string } | null>(null);

  // Clear prediction when shift level changes to force re-fetch
  useEffect(() => {
    setPrediction(null);
  }, [shiftLevel]);

  // Opened from the college predictor with marks (?marks=180): start filled in.
  useEffect(() => {
    const value = readNumberParam("marks", { min: 0, max: MAX_MARKS });
    if (value !== null) setMarks(value);
  }, []);

  const marksValue = parseFloat(marks);
  const marksError =
    marks.trim() === ""
      ? "Enter your marks"
      : isNaN(marksValue) || marksValue < 0 || marksValue > MAX_MARKS
        ? `Enter marks between 0 and ${MAX_MARKS}`
        : null;
  const showMarksError = marksTouched && marks.trim() !== "" && !!marksError;

  const runPrediction = async () => {
    // Validation
    if (!marks) {
      toast.error("Please enter your JEE marks");
      return;
    }

    const marksValue = parseFloat(marks);
    if (isNaN(marksValue) || marksValue < 0) {
      toast.error("Please enter a valid marks value");
      return;
    }

    // Recorded so a lead created later (quick form or login) carries the search.
    const searchInfo: PredictorSearch = {
      exam: "JEE Main",
      tool: "Rank Predictor",
      summary: `${marksValue} marks · ${shiftLevel} shift`,
    };
    persistPredictorSearch(searchInfo);
    setSearch(searchInfo);

    // Check if params actually changed
    const currentParams = { marks, shiftLevel };
    const paramsChanged = !lastParamsRef.current ||
      JSON.stringify(lastParamsRef.current) !== JSON.stringify(currentParams);
    if (!paramsChanged && prediction) return;

    setIsLoading(true);
    setPrediction(null);
    trackEvent("jee_predictor_submitted", { tool: "rank", input: "marks" });

    try {
      // Open to everyone: the rank API needs no account.
      const response = await predictJEERank({
        marks: marksValue,
        shift_level: shiftLevel,
      });
      setPrediction(response);
      setPredictionFailed(false);
      lastParamsRef.current = currentParams;
      trackEvent("jee_predictor_result", { tool: "rank", path: "server" });
    } catch (error) {
      console.error("[ProCounsel] JEE rank prediction failed:", error);
      trackEvent("jee_predictor_error", { tool: "rank", path: "server" });
      // The service is down on the day it matters most (result day): work the
      // rank out here from the published marks → percentile rows instead. It
      // renders exactly like a server answer.
      const estimate = estimateAsRankPrediction(marksValue, shiftLevel);
      if (estimate) {
        setPrediction(estimate);
        setPredictionFailed(false);
        lastParamsRef.current = currentParams;
        trackEvent("jee_predictor_result", { tool: "rank", path: "estimate" });
      } else {
        setPredictionFailed(true);
        setPrediction(null);
        trackEvent("jee_predictor_error", { tool: "rank", path: "estimate" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMarksTouched(true);
    void runPrediction();
  };

  const formatRank = (rank: number | null) => {
    if (rank === null || rank === undefined) return "N/A";
    return rank.toLocaleString("en-IN");
  };

  const formatPercentile = (percentile: number | null) => {
    if (percentile === null || percentile === undefined) return "N/A";
    return percentile.toFixed(4);
  };

  const marksId = `${uid}-marks`;
  const shiftId = `${uid}-shift`;

  return (
    <>
      <PageSEO
        title={COPY.title}
        description={COPY.description}
        canonical={COPY.path}
        keywords={`JEE Main rank predictor, JEE Main marks vs rank, JEE rank calculator, JEE percentile to rank, JEE Main ${ADMISSION_YEAR} rank prediction`}
        jsonLd={jeeToolJsonLd(COPY)}
      />
      <main className="min-h-screen bg-[#F4F6FC] pb-8 text-[#0E1629]">
        <JeeHero
          crumbs={jeeCrumbs(COPY.name)}
          title={COPY.h1}
          lead={COPY.lead}
          aside={<PredictorApplyCard exam="jee" page="jee_rank_predictor" />}
          asideOnPhones={false}
        />

        <div className={`${JEE_CONTAINER_CLASS} pt-6 sm:pt-8`}>
          <>
            {/* Input card */}
            <section aria-labelledby={`${uid}-form`} className="rounded-2xl border border-[#E3E7F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
              <h2 id={`${uid}-form`} className="font-[Poppins] text-[18px] font-semibold text-[#0E1629] sm:text-[20px]">
                Your JEE Main score
              </h2>
              <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="lg:col-span-2">
                  <JeeField
                    id={marksId}
                    label="Paper 1 marks"
                    hint={`Out of ${MAX_MARKS}`}
                    error={showMarksError ? marksError : null}
                  >
                    <input
                      id={marksId}
                      type="number"
                      inputMode="decimal"
                      step="1"
                      min="0"
                      max={MAX_MARKS}
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      onBlur={() => setMarksTouched(true)}
                      placeholder="e.g. 180"
                      aria-invalid={showMarksError || undefined}
                      aria-describedby={showMarksError ? `${marksId}-error` : `${marksId}-hint`}
                      className={JEE_INPUT_CLASS}
                      required
                    />
                  </JeeField>
                </div>

                <JeeField id={shiftId} label="How hard was your shift?">
                  <Select value={shiftLevel} onValueChange={setShiftLevel}>
                    <SelectTrigger id={shiftId} className={JEE_SELECT_CLASS}>
                      <SelectValue placeholder="Select shift level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="difficult">Difficult</SelectItem>
                    </SelectContent>
                  </Select>
                </JeeField>

                <JeeSubmitCell className="sm:col-span-2 lg:col-span-1">
                  <button type="submit" disabled={isLoading || !!marksError} className={JEE_PRIMARY_CLASS}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
                        Working it out
                      </>
                    ) : (
                      "Predict my rank"
                    )}
                  </button>
                </JeeSubmitCell>
              </form>
            </section>

            {/* Loading */}
            {isLoading && (
              <div aria-busy="true" aria-live="polite" className="mt-6 rounded-2xl border border-[#E3E7F0] bg-white p-5 sm:p-7">
                <p className="text-[14px] font-medium text-slate-600">Working out your rank…</p>
                <SkeletonBlock className="mt-3 h-4 w-40" />
                <SkeletonBlock className="mt-3 h-10 w-56" />
                <SkeletonBlock className="mt-3 h-4 w-48" />
                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <SkeletonBlock className="h-12" />
                  <SkeletonBlock className="h-12" />
                </div>
              </div>
            )}

            {/* Error */}
            {predictionFailed && !isLoading && !prediction && (
              <PredictionError onRetry={() => void runPrediction()} busy={isLoading} />
            )}

            {/* Result */}
            {prediction && (
              <LoginGate tool="jee_rank_predictor" className="mt-6">
                <section aria-live="polite" aria-labelledby={`${uid}-result`} className="rounded-2xl border border-[#E3E7F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-7">
                  <h2 id={`${uid}-result`} className="text-[14px] font-medium text-slate-500">
                    Estimated JEE Main rank
                  </h2>
                  <p className="mt-1 font-[Poppins] text-[40px] font-semibold leading-none tracking-[-0.01em] tabular-nums text-[#182452] sm:text-[48px]">
                    {formatRank(prediction.estimated_rank)}
                  </p>
                  <p className="mt-3 text-[14px] text-slate-500">
                    For {prediction.marks} marks in a {(SHIFT_LABEL[prediction.shift_level] ?? prediction.shift_level).toLowerCase()} shift
                    {prediction.confidence && (
                      <>
                        {" · "}
                        <span className="capitalize">{prediction.confidence}</span> confidence
                      </>
                    )}
                  </p>

                  <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    {prediction.rank_range && (prediction.rank_range[0] !== null || prediction.rank_range[1] !== null) && (
                      <div>
                        <dt className="text-[13px] text-slate-500">Likely rank range</dt>
                        <dd className="mt-1 font-[Poppins] text-[20px] font-semibold tabular-nums text-[#0E1629]">
                          {formatRank(prediction.rank_range[0])} – {formatRank(prediction.rank_range[1])}
                        </dd>
                      </div>
                    )}
                    {prediction.percentile_range && (prediction.percentile_range[0] !== null || prediction.percentile_range[1] !== null) && (
                      <div>
                        <dt className="text-[13px] text-slate-500">Percentile range</dt>
                        <dd className="mt-1 font-[Poppins] text-[20px] font-semibold tabular-nums text-[#0E1629]">
                          {formatPercentile(prediction.percentile_range[0])} – {formatPercentile(prediction.percentile_range[1])}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      to="/jee-college-predictor"
                      className="group inline-flex min-h-11 items-center gap-1.5 font-[Poppins] text-[15px] font-semibold text-[#2F43F2] hover:underline"
                    >
                      See colleges for this rank
                      <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                    </Link>
                    {Number.isFinite(prediction.estimated_rank) && (
                      <WhatsAppShare
                        summary={`My JEE Main rank estimate: ~${formatShareNumber(prediction.estimated_rank)} (score ${prediction.marks}). Check your rank and college chances:`}
                        path="/jee-rank-predictor"
                        predictor="jee_rank_predictor"
                      />
                    )}
                  </div>
                </section>
              </LoginGate>
            )}

            {(prediction || predictionFailed) && search && (
              <PredictorLeadPrompt
                search={search}
                course="Engineering (B.Tech)"
                formId="jee_rank_predictor"
                heading={
                  prediction
                    ? "Want a counsellor to review your rank with you?"
                    : "A counsellor can work out your rank with you."
                }
                className="mt-6"
              />
            )}
            {/* Phones: the tool first, the partner card after it (the hero copy is desktop-only). */}
            <div className="mt-8 lg:hidden">
              <PredictorApplyCard exam="jee" page="jee_rank_predictor" />
            </div>
            <JeeToolContent copy={COPY} />
          </>
        </div>

        <AdSenseUnit />
        <CounsellingCTA accent="#2F43F2" exam="JEE" />
        <OtherPredictors currentPath="/jee-rank-predictor" accent="#2F43F2" />
      </main>
    </>
  );
}
