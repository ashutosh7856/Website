import { ADMISSION_YEAR } from "../lib/admissionYear";
import LoginGate from "@/components/leads/LoginGate";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { predictJEERank, type JEERankPredictionResponse } from "@/api/jee";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import PredictorPartnerStrip from "@/components/predictors/PredictorPartnerStrip";
import OtherPredictors from "@/components/predictors/OtherPredictors";
import CounsellingCTA from "@/components/predictors/CounsellingCTA";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import PredictorLeadPrompt from "@/components/predictors/PredictorLeadPrompt";
import WhatsAppShare from "@/components/predictors/WhatsAppShare";
import { formatShareNumber } from "@/lib/predictorShare";
import { persistPredictorSearch, type PredictorSearch } from "@/lib/predictorIntent";

export default function JEERankPredictor() {
  const navigate = useNavigate();
  const [marks, setMarks] = useState<string>("");
  const [shiftLevel, setShiftLevel] = useState<string>("moderate");
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<JEERankPredictionResponse | null>(null);
  const [search, setSearch] = useState<PredictorSearch | null>(null);
  // The prediction service was down for hours (Nov 2026); a failed prediction
  // still shows the call-back form, so the visitor isn't left at a dead end.
  const [predictionFailed, setPredictionFailed] = useState(false);

  // Helper function to fetch actual API data
  // Track last submitted values to avoid unnecessary API calls
  const lastParamsRef = useRef<{ marks: string; shiftLevel: string } | null>(null);

  // Clear prediction when shift level changes to force re-fetch
  useEffect(() => {
    setPrediction(null);
  }, [shiftLevel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

    try {
      // Open to everyone: the rank API needs no account.
      const response = await predictJEERank({
        marks: marksValue,
        shift_level: shiftLevel,
      });
      setPrediction(response);
      setPredictionFailed(false);
      lastParamsRef.current = currentParams;
      toast.success("Rank predicted successfully!");
    } catch (error) {
      // A raw "Network Error" told the student nothing (the service was down).
      console.error("[ProCounsel] JEE rank prediction failed:", error);
      setPredictionFailed(true);
      toast.error("Our prediction service isn't responding right now. Please try again in a minute, or call +91 70047 89484 for help.", { duration: 7000 });
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRank = (rank: number | null) => {
    if (rank === null || rank === undefined) return "N/A";
    return rank.toLocaleString("en-IN");
  };

  const formatPercentile = (percentile: number | null) => {
    if (percentile === null || percentile === undefined) return "N/A";
    return percentile.toFixed(4);
  };

  return (
    <>
      <PageSEO
        title={`JEE Rank Predictor ${ADMISSION_YEAR} – Predict Your JEE Main Rank`}
        description="Use ProCounsel's free JEE Rank Predictor to estimate your JEE Main rank from your percentile score. Get accurate rank predictions based on latest NTA data."
        canonical="/jee-rank-predictor"
        keywords={`JEE rank predictor, JEE Main rank calculator, JEE percentile to rank, NTA JEE rank, JEE ${ADMISSION_YEAR} rank prediction`}
      />
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="sm:hidden w-full bg-white border-b border-[#E3E8F4]">
        <div className="flex items-center gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-(--text-main) cursor-pointer text-[16px] font-semibold"
            aria-label="Go back"
          >
            {"<"}
          </button>
          <span className="text-[16px] font-semibold text-(--text-main) truncate">
            JEE Rank Predictor
          </span>
        </div>
      </div>

      <div className="hidden sm:block w-full border-b border-[#E3E8F4] bg-white">
        <div className="max-w-[1440px] mx-auto px-5 md:px-[60px] pt-3 pb-3 text-[0.875rem] text-(--text-muted) font-medium">
          <Link to="/" className="hover:underline cursor-pointer">Home</Link>
          <span className="mx-1">{">"}</span>
          <span className="text-(--text-main)">JEE Rank Predictor</span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-[60px] py-6 sm:py-8">

        {/* Header Section */}
        <div className="mb-6 md:mb-8 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
            JEE Main Rank Predictor
          </h1>
          <p className="text-gray-500 text-sm md:text-base max-w-3xl mx-auto">
            Get highly accurate rank estimates based on the latest NTA trends and historical data from over 10 lakh aspirants. Start your college journey with precision.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <PredictorPartnerStrip exam="jee" page="jee_rank_predictor" className="mb-5" />
          {/* Main Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8 md:p-10">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Marks Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Your JEE Marks
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
                placeholder="e.g. 300"
                className="w-full h-12 px-4 bg-white border border-[#13097D66] rounded-xl text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-blue-100 transition-all"
                required
              />
            </div>

            {/* Shift Level Dropdown */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shift Level
              </label>
              <Select value={shiftLevel} onValueChange={setShiftLevel}>
                <SelectTrigger className="w-full h-12 border border-[#13097D66] rounded-xl text-base text-gray-800 bg-white focus:ring-2 focus:ring-blue-100 focus:border-[#2F43F2] cursor-pointer">
                  <SelectValue placeholder="Select shift level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="difficult">Difficult</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Submit Button */}
            <div className="pt-4 mt-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-[#2F43F2] hover:bg-[#2F43F2]/90 text-white text-base font-semibold rounded-xl transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Predicting...
                  </>
                ) : (
                  "Predict My Rank"
                )}
              </Button>
            </div>
          </form>

          {/* Prediction Result */}
          {prediction && (
            <LoginGate tool="jee_rank_predictor">
            <div className="mt-8" aria-live="polite">
              {isLoading ? (
                <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="h-8 bg-gray-300 rounded w-1/3 mb-6 animate-pulse" />
                  <div className="space-y-4">
                    <div className="h-10 bg-gray-300 rounded w-1/2 animate-pulse" />
                    <div className="h-6 bg-gray-300 rounded w-2/3 animate-pulse" />
                    <div className="h-6 bg-gray-300 rounded w-2/3 animate-pulse" />
                    <div className="h-6 bg-gray-300 rounded w-2/3 animate-pulse" />
                  </div>
                </div>
              ) : (
              <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  Your Prediction Results
                </h3>
                {Number.isFinite(prediction.estimated_rank) && (
                  <WhatsAppShare
                    summary={`My JEE Main rank estimate: ~${formatShareNumber(prediction.estimated_rank)} (score ${prediction.marks}). Check your rank and NIT/IIIT chances:`}
                    path="/jee-rank-predictor"
                    predictor="jee_rank_predictor"
                    className="mb-4"
                  />
                )}
                <div className="space-y-4">
                  {/* Estimated Rank */}
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Estimated Rank</div>
                    <div className="text-3xl font-bold text-[#2F43F2]">
                      {formatRank(prediction.estimated_rank)}
                    </div>
                  </div>

                  {/* Rank Range */}
                  {prediction.rank_range && (prediction.rank_range[0] !== null || prediction.rank_range[1] !== null) && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Rank Range</div>
                      <div className="text-lg font-semibold text-gray-800">
                        {formatRank(prediction.rank_range[0])} - {formatRank(prediction.rank_range[1])}
                      </div>
                    </div>
                  )}

                  {/* Percentile Range */}
                  {prediction.percentile_range && (prediction.percentile_range[0] !== null || prediction.percentile_range[1] !== null) && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Percentile Range</div>
                      <div className="text-lg font-semibold text-gray-800">
                        {formatPercentile(prediction.percentile_range[0])} - {formatPercentile(prediction.percentile_range[1])}
                      </div>
                    </div>
                  )}

                  {/* Confidence */}
                  {prediction.confidence && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Confidence</div>
                      <div className="text-base font-medium text-gray-800 capitalize">
                        {prediction.confidence}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}

            </div>
            </LoginGate>
          )}
          </div>

          {(prediction || predictionFailed) && search && (
            <PredictorLeadPrompt
              search={search}
              course="Engineering (B.Tech)"
              formId="jee_rank_predictor"
              heading={
                prediction
                  ? "Want a counsellor to review your rank with you?"
                  : "Our predictor is busy. A counsellor can work out your rank with you."
              }
              className="mt-6"
            />
          )}
        </div>
      </div>

      <AdSenseUnit />
      <CounsellingCTA accent="#2F43F2" exam="JEE" />
      <OtherPredictors currentPath="/jee-rank-predictor" accent="#2F43F2" />
    </div>
    </>
  );
}

