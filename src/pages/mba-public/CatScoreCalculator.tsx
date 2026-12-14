import { useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import LoginGate from "@/components/leads/LoginGate";
import { useSignedIn } from "@/lib/loginGate";
import { bucket, trackEvent } from "@/lib/analytics";
import {
  Card,
  Cite,
  Container,
  FaqList,
  Hero,
  HowToSteps,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  RelatedMbaPages,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  CAT_2025_MEDIA_RELEASE,
  CAT_2026_KEY_DATES,
  CAT_EXAM,
  CAT_LATEST,
  CAT_MARKING_SOURCE,
  CAT_PATTERN_PATH,
  ELIGIBILITY_TOOL_PATH,
  FREE_MOCKS_PATH,
  LAST_VERIFIED_ISO,
  SCORE_CALCULATOR_PATH,
  formatDay,
  breadcrumbJsonLd,
  faqJsonLd,
  howToJsonLd,
  mbaCrumbs,
  type Faq,
  type HowToStep,
} from "@/lib/mbaPublic";
import {
  ATTEMPT_FIELDS,
  EMPTY_SECTION_DRAFT,
  UNKNOWN_COUNT_MAX,
  cleanCount,
  schemeFromMarking,
  scoreCat,
  scoreSection,
  scoreSummary,
  sectionLimit,
  validateSection,
  whatsappShareUrl,
  type AttemptField,
  type CatScore,
  type CatSectionId,
  type SectionDraft,
  type SectionErrors,
} from "@/lib/catScore";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import ResponseSheetScorer from "@/components/mba-public/ResponseSheetScorer";
import { BUILD_DATE } from "@/lib/clientReady";
import { CAT_2026_DATES, catPageUpdated } from "@/lib/catSeason";

/** Response sheets and the provisional key are out (the copy below says so once they are). */
const KEY_OUT = BUILD_DATE >= CAT_2026_DATES.keyReleased;
const OBJECTIONS_CLOSED = BUILD_DATE > CAT_2026_DATES.objectionsClose;
const UPDATED_ISO = catPageUpdated(BUILD_DATE, LAST_VERIFIED_ISO);

const YEAR = CAT_LATEST.year;
const SECTIONS = CAT_LATEST.sections;
const SCHEME = schemeFromMarking(CAT_LATEST.marking);
const COUNTS_KNOWN = SECTIONS.every((s) => s.questionCount !== null);
/** Most recent year whose question counts are published (CAT 2025 today). */
const COUNTED = CAT_EXAM.versions.find((v) => v.sections.every((s) => s.questionCount !== null));
const countedText = COUNTED ? COUNTED.sections.map((s) => `${s.id} ${s.questionCount}`).join(", ") : "";
const resultDate = CAT_2026_KEY_DATES.find((d) => d.label === "Result");
const examDate = CAT_2026_KEY_DATES.find((d) => d.label === "Exam date");
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

const CRUMBS = mbaCrumbs({ name: "Entrance exams", to: "/mba-entrance-exams" }, { name: "CAT score calculator" });

const STEPS: HowToStep[] = [
  {
    name: "Open your response sheet",
    text: "Log in at iimcat.ac.in with your CAT user ID and password and open your response sheet.",
  },
  {
    name: "Copy its link",
    text: "Copy the link of the response sheet page from the browser's address bar. It starts with https://cdn.digialm.com/.",
  },
  {
    name: "Paste and calculate",
    text: "Paste the link into the CAT score calculator and press Get my score. Every answer is checked against the official answer key in the sheet.",
  },
  {
    name: "Read your result",
    text: "See your section-wise and total raw score, each question marked right or wrong, and an estimated percentile range, then check which IIMs could call you.",
  },
];

const FIELD_LABEL: Record<AttemptField, string> = {
  mcqCorrect: "MCQ correct",
  mcqWrong: "MCQ wrong",
  titaCorrect: "TITA correct",
};

const FAQS: Faq[] = [
  {
    q: `How is the CAT ${YEAR} score calculated?`,
    a: SCHEME
      ? `Each correct answer earns ${SCHEME.mcqCorrect} marks. A wrong multiple-choice (MCQ) answer costs ${Math.abs(SCHEME.mcqWrong)} mark, a wrong type-in (TITA) answer costs ${Math.abs(SCHEME.titaWrong)}, and an unanswered question scores 0. A section's raw score is the sum of these, and your total is the sum of the three sections. This is the scheme in the latest official statement of it (the CAT 2023 result release); later CAT documents do not restate it.`
      : "The latest official CAT documents do not state the marking scheme.",
  },
  {
    q: "What is a good CAT raw score?",
    a: "There is no fixed answer, because the IIMs shortlist on percentiles, not raw scores, and the same raw score maps to different percentiles in different years and slots. What matters is the percentile you end up with compared with the minimums of the colleges you want, overall and in every section. A raw score that is balanced across sections is safer than a high total with one weak section.",
  },
  {
    q: `Where do I find my CAT ${YEAR} response sheet link?`,
    a: "Log in at iimcat.ac.in with your CAT user ID and password and open the response sheet. It opens as a web page on cdn.digialm.com; copy that page's address from the browser's address bar and paste it into the calculator.",
  },
  {
    q: "Can this calculator predict my CAT percentile?",
    a: `Only as an estimate. With the response sheet link, the result shows an estimated percentile range based on CAT 2024 and 2025 scorecard data, the same method as our percentile predictor. The IIMs do not publish a score-to-percentile table, and your real percentile depends on every candidate's performance after normalisation across slots. The official percentiles come with the result, which the CAT ${YEAR} bulletin says is likely in the first week of January 2027.`,
  },
  {
    q: "Why does the calculator not ask for wrong TITA answers?",
    a: SCHEME && SCHEME.titaWrong === 0
      ? "Because they do not change your score. A wrong type-in answer carries no negative mark, so only correct TITA answers count."
      : "Wrong TITA answers are scored as the official scheme states.",
  },
  {
    q: `How many questions are there in each CAT ${YEAR} section?`,
    a: COUNTS_KNOWN
      ? `CAT ${YEAR} has ${SECTIONS.map((s) => `${s.questionCount} questions in ${s.id}`).join(", ")}.`
      : `The CAT Centre announces question counts only after the exam.${COUNTED ? ` CAT ${COUNTED.year} had ${countedText}.` : ""} Until the ${YEAR} counts are out, the calculator accepts up to ${UNKNOWN_COUNT_MAX} answers per section.`,
  },
  {
    q: "Is my score from this calculator my official CAT score?",
    a: "No. It is the raw score your counts produce under the official marking scheme. The CAT Centre normalises scores across exam sessions before converting them to percentiles, so your scaled score on the scorecard can differ from the raw score. Use the official response sheet and final answer key to get exact counts.",
  },
  {
    q: "Do you store my response sheet?",
    a: "No. The sheet is read once to check your answers against the key and is not saved. We do not read your name, application number or test centre from it. Counts you type by hand stay in your browser. To see the result you log in free with your mobile number (a one-time code).",
  },
];

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15";
const labelClass = "mb-1.5 block text-[12.5px] font-medium text-slate-600";

type Drafts = Record<CatSectionId, SectionDraft>;
type Errors = Partial<Record<CatSectionId, SectionErrors>>;

const EMPTY_DRAFTS = Object.fromEntries(SECTIONS.map((s) => [s.id, EMPTY_SECTION_DRAFT])) as Drafts;

export default function CatScoreCalculator() {
  const uid = useId();
  const signedIn = useSignedIn();
  const [drafts, setDrafts] = useState<Drafts>(EMPTY_DRAFTS);
  const [errors, setErrors] = useState<Errors>({});
  const [score, setScore] = useState<CatScore | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const set = (id: CatSectionId, field: AttemptField, value: string) =>
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [field]: cleanCount(value) } }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!SCHEME) return;
    const found: Errors = {};
    const scored = SECTIONS.map((s) => {
      const limit = sectionLimit(s.questionCount);
      const { attempt, errors: errs } = validateSection(drafts[s.id], limit);
      if (!attempt) found[s.id] = errs;
      return attempt ? scoreSection(s.id, attempt, SCHEME, limit) : null;
    });
    setErrors(found);
    if (scored.some((s) => s === null)) {
      setScore(null);
      return;
    }
    const result = scoreCat(scored.filter((s) => s !== null), COUNTS_KNOWN);
    setScore(result);
    trackEvent("cat_score_calculated", { score_bucket: bucket(result.total, 20) });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `CAT ${YEAR} Score Calculator`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: absoluteUrl(SCORE_CALCULATOR_PATH),
      description: `Works out section-wise and total CAT ${YEAR} raw scores from the candidate's response sheet link (or entered counts), using the official answer key and marking scheme.`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      ...(UPDATED_ISO ? { dateModified: UPDATED_ISO } : {}),
    },
    faqJsonLd(FAQS),
    howToJsonLd(`How to calculate your CAT ${YEAR} raw score`, SCORE_CALCULATOR_PATH, STEPS),
    breadcrumbJsonLd(CRUMBS, SCORE_CALCULATOR_PATH),
  ];

  return (
    <>
      <PageSEO
        title={`CAT ${YEAR} Score Calculator from Response Sheet`}
        description={`Free CAT ${YEAR} score calculator: paste your response sheet link for VARC, DILR, QA and total score, every answer checked against the key.`}
        canonical={SCORE_CALCULATOR_PATH}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          lead={false}
          updated={UPDATED_ISO ? formatDay(UPDATED_ISO) : undefined}
          aside={<PredictorApplyCard exam="mba" page="score_calculator" />}
          asideOnPhones={false}
          crumbs={CRUMBS}
          eyebrow="Free tool"
          title={`CAT ${YEAR} Score Calculator: Your Score from the Response Sheet`}
          answer={
            <p>
              Paste your CAT {YEAR} response sheet link and get your exact VARC, DILR, QA and total raw score: every
              answer is checked against the official answer key in your sheet. No link? Enter your counts by hand below.
              The calculator applies the official CAT marking scheme
              {SCHEME
                ? ` (${signed(SCHEME.mcqCorrect)} for a correct answer, ${signed(SCHEME.mcqWrong)} for a wrong MCQ, ${SCHEME.titaWrong} for a wrong TITA)`
                : ""}{" "}
              and shows an estimated percentile range; the IIMs publish official percentiles only with the result.
            </p>
          }
        />

        <Container className="mt-6 space-y-12">
          <ResponseSheetScorer year={YEAR} resultDate={resultDate ? "tentatively in the first week of January 2027" : null} />

          <Card>
            <h2 className="font-[Poppins] text-[18px] font-semibold">No link? Enter your answers by section</h2>
            <p className="mt-1 text-[13.5px] text-slate-600">
              For a mock test, or if your response sheet link does not open: count your answers and enter them here.
            </p>
            <form onSubmit={submit} noValidate className="mt-4 space-y-5">
              <div className="grid gap-4 lg:grid-cols-3">
                {SECTIONS.map((s) => {
                  const limit = sectionLimit(s.questionCount);
                  const errs = errors[s.id] ?? {};
                  return (
                    <fieldset key={s.id} className="rounded-xl border border-slate-200 p-4">
                      <legend className="px-1 font-[Poppins] text-[14.5px] font-semibold">
                        {s.id}{" "}
                        <span className="font-sans text-[12px] font-normal text-slate-500">
                          {s.questionCount ? `${s.questionCount} questions` : `up to ${limit} answers`}
                        </span>
                      </legend>
                      <p className="text-[12px] text-slate-500">{s.name}</p>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        {ATTEMPT_FIELDS.map((f) => {
                          const id = `${uid}-${s.id}-${f}`;
                          return (
                            <div key={f}>
                              <label htmlFor={id} className={labelClass}>
                                {FIELD_LABEL[f]}
                              </label>
                              <input
                                id={id}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="0"
                                aria-label={`${s.id} ${FIELD_LABEL[f]}`}
                                value={drafts[s.id][f]}
                                onChange={(e) => set(s.id, f, e.target.value)}
                                aria-invalid={!!errs[f] || !!errs.total}
                                className={fieldClass}
                              />
                              {errs[f] && <p className="mt-1 text-[12px] text-red-600">{errs[f]}</p>}
                            </div>
                          );
                        })}
                      </div>
                      {errs.total && <p className="mt-2 text-[12px] text-red-600">{errs.total}</p>}
                    </fieldset>
                  );
                })}
              </div>
              <p className="text-[12px] leading-5 text-slate-500">
                Leave a box blank for 0. Wrong TITA answers carry no penalty, so they are not asked for.{" "}
                {COUNTS_KNOWN
                  ? null
                  : `Question counts for CAT ${YEAR} are announced after the exam, so each section accepts up to ${UNKNOWN_COUNT_MAX} answers for now${COUNTED ? ` (CAT ${COUNTED.year} had ${countedText})` : ""}.`}
              </p>
              <button
                type="submit"
                disabled={!SCHEME}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                Calculate my score
              </button>
            </form>
          </Card>

          {score && (
            <div ref={resultRef} className="scroll-mt-24 space-y-8">
              <LoginGate
                tool="cat_score_calculator"
                search={{
                  exam: "CAT",
                  tool: "Score Calculator",
                  summary: `raw score ${score.total} (${score.sections.map((s) => `${s.id} ${s.raw}`).join(", ")})`,
                }}
                title="Your CAT score is ready"
                message="Log in free with your mobile number to see your section-wise and total raw score. It takes 20 seconds and your result opens right here."
                button="Log in to see my score"
              >
              <Section title="Your CAT raw score">
                {/* The table is wider than a phone, so its total column was off-screen: lead with it. */}
                <p className="mb-3 font-[Poppins] text-[15px] text-[#0E1629]">
                  Total raw score: <span className="text-[22px] font-semibold">{score.total}</span>
                </p>
                <TableWrap caption={`Your CAT ${YEAR} raw score by section`}>
                  <thead>
                    <tr>
                      <Th>Section</Th>
                      <Th className="text-right">Correct</Th>
                      <Th className="text-right">Wrong MCQ</Th>
                      <Th className="text-right">MCQ marks</Th>
                      <Th className="text-right">TITA marks</Th>
                      <Th className="text-right">Raw score</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {score.sections.map((s) => (
                      <tr key={s.id}>
                        <Td className="font-semibold">{s.id}</Td>
                        <Td className="text-right tabular-nums">{s.attempt.mcqCorrect + s.attempt.titaCorrect}</Td>
                        <Td className="text-right tabular-nums">{s.attempt.mcqWrong}</Td>
                        <Td className="text-right tabular-nums">{s.mcqMarks}</Td>
                        <Td className="text-right tabular-nums">{s.titaMarks}</Td>
                        <Td className="text-right font-semibold tabular-nums">{s.raw}</Td>
                      </tr>
                    ))}
                    <tr>
                      <Td className="font-semibold">Total</Td>
                      <Td className="text-right tabular-nums">{score.correct}</Td>
                      <Td className="text-right tabular-nums">{score.wrong}</Td>
                      <Td />
                      <Td />
                      <Td className="text-right text-[16px] font-semibold tabular-nums text-[#2F43F2]">
                        {score.total}
                        {score.max !== null && <span className="text-[13px] text-slate-500"> / {score.max}</span>}
                      </Td>
                    </tr>
                  </tbody>
                </TableWrap>
                <p className="mt-2">
                  <Cite source={CAT_MARKING_SOURCE} prefix="Marking scheme" />
                </p>
                <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
                  This is a raw score, not your percentile. The IIMs publish percentiles with the result
                  {resultDate ? ", tentatively in the first week of January 2027" : ""}. Once you have yours, check it
                  against IIM minimums with the{" "}
                  <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                    CAT college predictor
                  </Link>
                  .
                </p>
                <a
                  href={whatsappShareUrl(scoreSummary(score, YEAR), absoluteUrl(SCORE_CALCULATOR_PATH))}
                  onClick={() => trackEvent("share", { method: "whatsapp", content_type: "tool_result", item_id: "cat_score_calculator" })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Share on WhatsApp
                </a>
              </Section>
              </LoginGate>
              {signedIn && (
                <QuickLeadForm
                  intent={`CAT score calculator result: raw score ${score.total}`}
                  course="MBA"
                  exam="CAT"
                  formId="cat_score_calculator_result"
                  heading="Get your score reviewed and a college plan from an MBA counsellor"
                  subheading="A ProCounsel MBA counsellor can go through your score, academics and work experience and help you plan where to apply. Free call."
                />
              )}
            </div>
          )}

          <HowToSteps title="How do you use the CAT score calculator?" steps={STEPS} />

          {/* Phones: the partner card comes after the tool instead of above it. */}
          <div className="mt-8 lg:hidden">
            <PredictorApplyCard exam="mba" page="score_calculator" />
          </div>

          <Section id="how-to-read" title="How do you read your CAT score?">
            <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-[14.5px] leading-7 text-slate-700">
              <li>
                <strong className="font-semibold">Section scores matter on their own.</strong> Most IIMs set a minimum
                percentile for each section as well as overall, so a weak section can rule you out even with a good total.
              </li>
              <li>
                <strong className="font-semibold">Wrong MCQs are the cheapest marks to recover.</strong> Each one costs a
                mark{SCHEME ? ` (${signed(SCHEME.mcqWrong)})` : ""}; if they are a big share of your attempts, attempting
                fewer, surer questions usually raises the score.
              </li>
              <li>
                <strong className="font-semibold">Raw is not scaled.</strong> The scorecard shows scores after
                normalisation across sessions, so expect a difference.
              </li>
              <li>
                <strong className="font-semibold">Next step:</strong> once you have a percentile, run it through the{" "}
                <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                  CAT college predictor
                </Link>
                .
              </li>
            </ul>
          </Section>

          <Section
            id="marking"
            title="How is the CAT score calculated?"
            lead={
              <p>
                The marks per answer below are from the latest official statement of the CAT marking scheme, the CAT
                2023 result release. The CAT 2024, 2025 and {YEAR} documents do not restate it, so it is the expected
                scheme until the CAT Centre says otherwise.
              </p>
            }
          >
            <TableWrap caption="CAT marking scheme">
              <thead>
                <tr>
                  <Th>Question type</Th>
                  <Th className="text-right">Correct</Th>
                  <Th className="text-right">Wrong</Th>
                  <Th className="text-right">Not answered</Th>
                </tr>
              </thead>
              <tbody>
                {CAT_LATEST.marking.map((m) => (
                  <tr key={m.type}>
                    <Td className="font-medium">{m.type === "TITA" ? "TITA (type in the answer)" : "MCQ (multiple choice)"}</Td>
                    <Td className="text-right tabular-nums">{signed(m.correct)}</Td>
                    <Td className="text-right tabular-nums">{signed(m.incorrect)}</Td>
                    <Td className="text-right tabular-nums">{m.unanswered}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-2">
              <Cite source={CAT_MARKING_SOURCE} />
            </p>
            {SCHEME && (
              <Card className="mt-4">
                <h3 className="font-[Poppins] text-[15.5px] font-semibold">Worked example</h3>
                <p className="mt-2 text-[14px] leading-7 text-slate-700">
                  In one section you get 12 MCQs right, 4 MCQs wrong and 5 TITA questions right. MCQ marks are 12 &times;{" "}
                  {SCHEME.mcqCorrect} &minus; 4 &times; {Math.abs(SCHEME.mcqWrong)} ={" "}
                  {12 * SCHEME.mcqCorrect + 4 * SCHEME.mcqWrong}; TITA marks are 5 &times; {SCHEME.titaCorrect} ={" "}
                  {5 * SCHEME.titaCorrect}. The section&rsquo;s raw score is{" "}
                  {12 * SCHEME.mcqCorrect + 4 * SCHEME.mcqWrong + 5 * SCHEME.titaCorrect}.
                </p>
              </Card>
            )}
          </Section>

          <Section
            id="response-sheet"
            title="How do I check my score with the response sheet and answer key?"
            lead={
              <p>
                {KEY_OUT ? (
                  <>
                    The CAT Centre released each candidate&rsquo;s response sheet and the provisional answer key on{" "}
                    {formatDay(CAT_2026_DATES.keyReleased)} at iimcat.ac.in. Objections {OBJECTIONS_CLOSED ? "closed" : "close"} on{" "}
                    {formatDay(CAT_2026_DATES.objectionsClose)}; the final key follows, with the result.
                  </>
                ) : (
                  <>
                    After the exam{examDate ? ` on ${examDate.value.split(",").slice(0, 2).join(",")}` : ""}, the CAT Centre
                    releases each candidate&rsquo;s response sheet and a provisional answer key on the official website,
                    then a final key after objections. Exact release dates are announced on iimcat.ac.in.
                  </>
                )}
              </p>
            }
          >
            <Card>
              <ol className="list-decimal space-y-2 pl-5 text-[14px] leading-7 text-slate-700">
                <li>
                  Log in at{" "}
                  <a
                    href={CAT_EXAM.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#2F43F2] underline"
                  >
                    iimcat.ac.in
                  </a>{" "}
                  {KEY_OUT ? "and download your response sheet" : "when the response sheet is released and download it"} with the answer key for your slot.
                </li>
                <li>
                  For each section, compare the answer you marked with the key. Count MCQs right, MCQs wrong and type-in
                  answers right; skip questions you left unanswered.
                </li>
                <li>Enter the counts above. Recount with the final answer key if any answer changes after objections.</li>
                <li>
                  Your scorecard will show scaled scores and percentiles after normalisation across slots, so it can differ
                  from the raw score here.
                </li>
              </ol>
            </Card>
          </Section>

          <Section id="percentile" title="Can I convert my CAT score into a percentile?">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-[14px] leading-7 text-amber-900">
              Not reliably. No official table maps a CAT raw score to a percentile: the percentile depends on how every
              candidate scored, after normalisation across the three sessions, and the IIMs publish it only with the
              result{resultDate ? `, which the CAT ${YEAR} bulletin says is ${resultDate.value}` : ""}. Score-to-percentile
              charts you see online are estimates from past years, not official figures.
            </div>
            <p className="mt-3 text-[14px] leading-7 text-slate-700">
              Still preparing? Practise under the real section timer with our{" "}
              <Link to={FREE_MOCKS_PATH} className="font-medium text-[#2F43F2] underline">
                free CAT mock tests
              </Link>
              , or read the{" "}
              <Link to={CAT_PATTERN_PATH} className="font-medium text-[#2F43F2] underline">
                CAT {YEAR} exam pattern
              </Link>
              .
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <MbaToolsNav current={SCORE_CALCULATOR_PATH} />

          <RelatedMbaPages current={SCORE_CALCULATOR_PATH} />

          <MbaConversion intent="CAT score calculator enquiry" formId="cat_score_calculator_page" />

          <SourcesList sources={[CAT_MARKING_SOURCE, CAT_LATEST.source, CAT_2025_MEDIA_RELEASE]} />
        </Container>
      </PageShell>
    </>
  );
}
