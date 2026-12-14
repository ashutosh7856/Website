import { useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, TrendingUp } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import LoginGate from "@/components/leads/LoginGate";
import { useSignedIn } from "@/lib/loginGate";
import { trackEvent } from "@/lib/analytics";
import {
  Card,
  Container,
  FaqList,
  Hero,
  HowToSteps,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  RelatedMbaPages,
  Section,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  ELIGIBILITY_TOOL_PATH,
  IIM_CUTOFFS_PATH,
  SCORE_CALCULATOR_PATH,
  breadcrumbJsonLd,
  faqJsonLd,
  howToJsonLd,
  isPublished,
  mbaCrumbs,
  type Faq,
  type HowToStep,
} from "@/lib/mbaPublic";
import { MBA_PATHS, percentilePath } from "@/lib/mbaRoutes.mjs";
import { whatsappShareUrl } from "@/lib/catScore";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { ORGANIZATION_REF } from "@/lib/organizationSchema";
import {
  PERCENTILE_ANCHORS,
  PREDICTOR_SECTIONS,
  SCORE_SPREAD,
  SECTION_MAX,
  SECTION_QUESTIONS,
  TOTAL_MAX,
  cleanScore,
  describeRange,
  percentileBucket,
  percentileRange,
  type PercentileRange,
  type PredictorSection,
} from "@/lib/catPercentile";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import { BUILD_DATE } from "@/lib/clientReady";
import { catPageUpdated } from "@/lib/catSeason";
import { LAST_VERIFIED_ISO, formatDay } from "@/lib/mbaPublic";

/** The page's CAT-season wording follows the date; so does its updated date. */
const UPDATED_ISO = catPageUpdated(BUILD_DATE, LAST_VERIFIED_ISO);

const PATH = MBA_PATHS.percentilePredictor;
const CRUMBS = mbaCrumbs({ name: "Entrance exams", to: "/mba-entrance-exams" }, { name: "CAT percentile predictor" });

const STEPS: HowToStep[] = [
  {
    name: "Check your answers",
    text: "Match your answers against the CAT 2026 answer key (the official provisional key came out on 3 Dec 2026) and count right and wrong answers per section.",
  },
  {
    name: "Work out your raw score",
    text: "+3 for each correct answer, −1 for each wrong MCQ, 0 for a wrong type-in answer. The CAT score calculator does this for you.",
  },
  {
    name: "Enter your section scores",
    text: "Type your expected VARC, DILR and QA scores above. The total is added up for you.",
  },
  {
    name: "Read your range",
    text: "You get an estimated percentile range overall and for each section, based on how real scores mapped to percentiles in past CAT results.",
  },
];

/** The 99th-percentile row of the score-vs-percentile table, quoted in the FAQ. */
const P99 = PERCENTILE_ANCHORS.find((a) => a.percentile === 99)!;
const P95 = PERCENTILE_ANCHORS.find((a) => a.percentile === 95)!;
const P90 = PERCENTILE_ANCHORS.find((a) => a.percentile === 90)!;

const FAQS: Faq[] = [
  {
    q: "How accurate is the CAT percentile predictor?",
    a: `It gives a range, not a promise. It is built from score-versus-percentile data published from real CAT scorecards of past years, with a margin of a few marks (±${SCORE_SPREAD.overall} overall) for year-to-year change. Your real percentile depends on how every candidate did this year and on normalisation across the three slots, so it can fall outside the range.`,
  },
  {
    q: "Does my slot affect my percentile?",
    a: "The IIMs normalise scores across the three slots before converting them to percentiles, so a tougher slot does not by itself mean a lower percentile. A raw score from a harder slot usually maps to a slightly higher scaled score.",
  },
  {
    q: "What score do I need for 99 percentile in CAT?",
    a: `About ${P99.overall} marks out of ${TOTAL_MAX}. In CAT 2024 and 2025 results (averaged), roughly ${P99.overall} reached the 99th percentile overall, with about ${P99.VARC} in VARC, ${P99.DILR} in DILR and ${P99.QA} in QA for the 99th sectional percentile. It is an estimate from past scorecards: the IIMs publish percentiles only with the result, and their sectional cut-offs mean a high total with one weak section can still miss a call.`,
  },
  {
    q: "When will the CAT 2026 result come out?",
    a: "The CAT 2026 bulletin says the result is likely by the first week of January 2027. The official percentile on your scorecard replaces any estimate.",
  },
  {
    q: "Do I need to log in, and do you store my scores?",
    a: "Yes, a free login with your mobile number (a one-time code) shows the estimate, and lets an MBA counsellor follow up if you want help with colleges. The scores themselves are not stored: the estimate is worked out in your browser.",
  },
];

type Drafts = Record<PredictorSection, string>;
const EMPTY: Drafts = { VARC: "", DILR: "", QA: "" };

interface Result {
  scores: Record<PredictorSection, number>;
  total: number;
  overall: PercentileRange;
  sections: Record<PredictorSection, PercentileRange>;
}

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15";

/** The highest published "colleges at N percentile" page the low end of the range clears. */
function collegesPageFor(r: PercentileRange): { to: string; band: number } | null {
  if (r.low === null) return null;
  for (const band of [99, 95, 90, 85, 80, 70, 60]) {
    if (r.low >= band && isPublished(percentilePath(band))) return { to: percentilePath(band), band };
  }
  return null;
}

export default function CatPercentilePredictor() {
  const uid = useId();
  const signedIn = useSignedIn();
  const [drafts, setDrafts] = useState<Drafts>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<PredictorSection, string>>>({});
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Partial<Record<PredictorSection, string>> = {};
    const scores = {} as Record<PredictorSection, number>;
    for (const s of PREDICTOR_SECTIONS) {
      const n = cleanScore(drafts[s], SECTION_MAX[s]);
      if (n === null) found[s] = `Enter a score from 0 to ${SECTION_MAX[s]}`;
      else scores[s] = n;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setResult(null);
      return;
    }
    const total = PREDICTOR_SECTIONS.reduce((sum, s) => sum + scores[s], 0);
    const overall = percentileRange(total, "overall");
    const sections = Object.fromEntries(PREDICTOR_SECTIONS.map((s) => [s, percentileRange(scores[s], s)])) as Result["sections"];
    setResult({ scores, total, overall, sections });
    trackEvent("mba_college_predictor_used", { tool: "cat_percentile_predictor", percentile_bucket: percentileBucket(overall.low) });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  };

  const colleges = result ? collegesPageFor(result.overall) : null;
  const rangeText = result ? describeRange(result.overall) : "";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "CAT 2026 Percentile Predictor",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: absoluteUrl(PATH),
      description: "Estimates a CAT percentile range, overall and by section, from expected raw scores using past CAT score-percentile data.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      ...(UPDATED_ISO ? { dateModified: UPDATED_ISO } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: "CAT score vs percentile (CAT 2024 and 2025, averaged)",
      description: "Approximate overall and sectional CAT raw scores that reached each percentile in CAT 2024 and 2025 results, combined from published analyses of real scorecards.",
      url: `${absoluteUrl(PATH)}#score-vs-percentile`,
      temporalCoverage: "2024/2025",
      creator: ORGANIZATION_REF,
      license: absoluteUrl("/terms"),
      isAccessibleForFree: true,
      inLanguage: "en-IN",
      measurementTechnique: "Average of the raw scores that reached each percentile in CAT 2024 and CAT 2025 scorecards, as reported after each result",
      variableMeasured: ["CAT percentile", "Overall raw score", "VARC raw score", "DILR raw score", "QA raw score"],
      ...(UPDATED_ISO ? { dateModified: UPDATED_ISO } : {}),
    },
    faqJsonLd(FAQS),
    howToJsonLd("How to predict your CAT 2026 percentile", PATH, STEPS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];

  return (
    <>
      <PageSEO
        title="CAT 2026 Percentile Predictor & Calculator"
        description="Free CAT 2026 percentile predictor: enter expected VARC, DILR and QA scores to estimate your overall and sectional percentile range."
        canonical={PATH}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          lead={false}
          updated={UPDATED_ISO ? formatDay(UPDATED_ISO) : undefined}
          aside={<PredictorApplyCard exam="mba" page="percentile_predictor" />}
          asideOnPhones={false}
          officialData={false}
          crumbs={CRUMBS}
          eyebrow="Free tool · estimate"
          title="CAT 2026 Percentile Predictor: Estimate Your Percentile"
          answer={
            <p>
              In recent CAT results, about {P99.overall} marks out of {TOTAL_MAX} reached the 99th percentile, about{" "}
              {P95.overall} the 95th and about {P90.overall} the 90th. Enter your expected raw score in VARC, DILR and QA and
              the predictor estimates your overall and sectional CAT 2026 percentile as a range. Not sure of your score?
              Check the{" "}
              <Link to={MBA_PATHS.answerKey} className="font-medium text-[#2F43F2] underline">
                CAT 2026 answer key
              </Link>{" "}
              first.
            </p>
          }
        >
          <p className="mt-3 max-w-3xl text-[11.5px] leading-5 text-slate-500">
            An estimate, not an official figure. The IIMs publish percentiles only with the result.
          </p>
        </Hero>

        <Container className="mt-6 space-y-12">
          <Card>
            <h2 className="font-[Poppins] text-[18px] font-semibold">Enter your expected score by section</h2>
            <form onSubmit={submit} noValidate className="mt-4 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                {PREDICTOR_SECTIONS.map((s) => {
                  const id = `${uid}-${s}`;
                  return (
                    <div key={s}>
                      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-medium text-slate-600">
                        {s} score{" "}
                        <span className="font-normal text-slate-400">
                          (max {SECTION_MAX[s]}, {SECTION_QUESTIONS[s]} questions)
                        </span>
                      </label>
                      <input
                        id={id}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="e.g. 30"
                        value={drafts[s]}
                        onChange={(e) => setDrafts((d) => ({ ...d, [s]: e.target.value.replace(/[^\d.-]/g, "").slice(0, 5) }))}
                        aria-invalid={errors[s] ? true : undefined}
                        aria-describedby={errors[s] ? `${id}-err` : undefined}
                        className={fieldClass}
                      />
                      {errors[s] && (
                        <p id={`${id}-err`} className="mt-1 text-[12px] text-red-600">
                          {errors[s]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
                >
                  <TrendingUp className="h-4 w-4" aria-hidden />
                  Predict my percentile
                </button>
                <span className="text-[12.5px] text-slate-500">
                  Raw score = 3 × correct − wrong MCQs.{" "}
                  <Link to={SCORE_CALCULATOR_PATH} className="text-[#2F43F2] underline">
                    Calculate it
                  </Link>
                </span>
              </div>
            </form>
          </Card>

          {result && (
            <div ref={resultRef} className="scroll-mt-24 space-y-6">
              <LoginGate
                tool="cat_percentile_predictor"
                search={{
                  exam: "CAT",
                  tool: "Percentile Predictor",
                  summary: `score ${result.total} (VARC ${result.scores.VARC}, DILR ${result.scores.DILR}, QA ${result.scores.QA}), est. ${rangeText} percentile`,
                }}
                title="Your percentile estimate is ready"
                message="Log in free with your mobile number to see your overall and sectional percentile. It takes 20 seconds and your result opens right here."
                button="Log in to see my percentile"
              >
              <Section id="result" title="Your estimated CAT 2026 percentile">
                <div className="rounded-2xl border border-[#2F43F2]/25 bg-[#F5F7FF] p-5">
                  <p className="text-[13px] font-medium text-slate-600">
                    Overall, for a total of {result.total} / {TOTAL_MAX}
                  </p>
                  <p className="mt-1 font-[Poppins] text-[30px] font-semibold leading-tight text-[#2F43F2]">{rangeText} percentile</p>
                  <p className="mt-2 text-[12.5px] text-slate-500">
                    Estimated from past CAT results with a margin of ±{SCORE_SPREAD.overall} marks overall. Your official percentile can differ.
                  </p>
                </div>
                <h3 className="mt-5 font-[Poppins] text-[15px] font-semibold">Estimated sectional percentile</h3>
                <ul className="mt-2 grid gap-3 sm:grid-cols-3">
                  {PREDICTOR_SECTIONS.map((s) => (
                    <li key={s} className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="text-[12.5px] text-slate-500">
                        <span className="font-semibold text-slate-800">{s}</span> · score {result.scores[s]} / {SECTION_MAX[s]}
                      </p>
                      <p className="mt-1 font-[Poppins] text-[18px] font-semibold tabular-nums text-slate-900">
                        {describeRange(result.sections[s])}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-3">
                  {colleges && (
                    <Link
                      to={colleges.to}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
                    >
                      MBA colleges at {colleges.band} percentile
                    </Link>
                  )}
                  <Link
                    to={ELIGIBILITY_TOOL_PATH}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
                  >
                    Check IIM minimums for this percentile
                  </Link>
                  <a
                    href={whatsappShareUrl(`My CAT 2026 percentile estimate: ${rangeText} (score ${result.total}).`, absoluteUrl(PATH))}
                    onClick={() => trackEvent("share", { method: "whatsapp", content_type: "tool_result", item_id: "cat_percentile_predictor" })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden />
                    Share on WhatsApp
                  </a>
                </div>
              </Section>
              </LoginGate>
              {signedIn && (
                <QuickLeadForm
                  intent={`CAT percentile predictor: score ${result.total} (VARC ${result.scores.VARC}, DILR ${result.scores.DILR}, QA ${result.scores.QA}), est. ${rangeText}`}
                  course="MBA"
                  exam="CAT"
                  formId="cat_percentile_predictor_result"
                  heading={`Get your IIM call list for ${rangeText} percentile`}
                  subheading="An MBA counsellor will call you with the IIMs and top B-schools likely to shortlist you at this percentile, given your academics and work experience, and how to prepare for WAT-PI. Free call."
                />
              )}
            </div>
          )}

          {/* Phones: the partner card comes after the tool instead of above it. */}
          <div className="mt-8 lg:hidden">
            <PredictorApplyCard exam="mba" page="percentile_predictor" />
          </div>

          <HowToSteps title="How do you predict your CAT percentile?" steps={STEPS} />

          <Section
            id="score-vs-percentile"
            title="CAT score vs percentile: what scores reached each percentile"
            lead={
              <p>
                Scores that reached each percentile in CAT 2024 and 2025 (averaged), combined from published analyses of real
                scorecards. Sectional percentiles use the sectional scores. Treat each figure as approximate; the 70 percentile row rests on one year of data.
              </p>
            }
          >
            <TableWrap caption="CAT score vs percentile (past results, approximate)">
              <thead>
                <tr>
                  <Th>Percentile</Th>
                  <Th className="text-right">Overall (of {TOTAL_MAX})</Th>
                  <Th className="text-right">VARC (of {SECTION_MAX.VARC})</Th>
                  <Th className="text-right">DILR (of {SECTION_MAX.DILR})</Th>
                  <Th className="text-right">QA (of {SECTION_MAX.QA})</Th>
                </tr>
              </thead>
              <tbody>
                {PERCENTILE_ANCHORS.map((a) => (
                  <tr key={a.percentile}>
                    <Td className="font-semibold">{a.percentile}</Td>
                    <Td className="text-right tabular-nums">{a.overall}</Td>
                    <Td className="text-right tabular-nums">{a.VARC}</Td>
                    <Td className="text-right tabular-nums">{a.DILR}</Td>
                    <Td className="text-right tabular-nums">{a.QA}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
              A percentile also has to clear each IIM&rsquo;s sectional and overall minimums before a shortlist; see the{" "}
              <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
                IIM cut-offs
              </Link>
              .
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <MbaToolsNav current={PATH} />

          <RelatedMbaPages current={PATH} />

          <MbaConversion
            intent="CAT percentile predictor enquiry"
            formId="cat_percentile_predictor_page"
            heading="Not sure where to apply with your percentile?"
          />

          <Section id="sources" title="How the estimate is made">
            <Card>
              <p className="text-[13.5px] leading-6 text-slate-600">
                The estimates come from published score-versus-percentile analyses of real CAT 2024 and CAT 2025
                scorecards, averaged by the ProCounsel team into one table. They are a guide, not official figures: the
                IIMs publish percentiles only with the result, after normalising scores across slots.
              </p>
            </Card>
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
