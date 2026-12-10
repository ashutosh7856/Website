import { Link } from "react-router-dom";
import { BellRing, Calculator, CheckCircle2, ExternalLink, Lock, MessageCircle, Target } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { useOpenLogin, useSignedIn } from "@/lib/loginGate";
import { useAnswerKey } from "@/api/answerKeys";
import { trackEvent } from "@/lib/analytics";
import {
  Card,
  Container,
  FaqList,
  Hero,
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
  CAT_EXAM,
  ELIGIBILITY_TOOL_PATH,
  FREE_MOCKS_PATH,
  IIM_CUTOFFS_PATH,
  SCORE_CALCULATOR_PATH,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  mbaCrumbs,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { whatsappMessageHref } from "@/data/homeExams";
import {
  KEY_UPDATED,
  KEY_UPDATED_ISO,
  SLOT_1_99_PERCENTILE_ESTIMATE,
  SLOT_1_QUESTIONS,
  SLOT_2_EXTRA_QUESTIONS,
  SLOT_ANALYSIS,
  type CatSection,
  type KeyQuestion,
} from "@/content/cat2026AnswerKey";
import PartnerCollegesWidget from "@/components/mba-public/PartnerCollegesWidget";
import { BUILD_DATE } from "@/lib/clientReady";
import { CAT_2026_OBJECTION_WINDOW, catPhase } from "@/lib/catSeason";

const PATH = MBA_PATHS.answerKey;
const CRUMBS = mbaCrumbs({ name: "Entrance exams", to: "/mba-entrance-exams" }, { name: "CAT 2026 answer key" });
const TITLE = "CAT 2026 Answer Key: Official & Memory-Based";
const DESCRIPTION =
  "CAT 2026 answer key: official provisional key and objection window (8–10 Dec), memory-based questions with solutions, slot analysis and your score.";

/** Where the official key stands, by build date (so the prerender and the first render agree). */
const PHASE = catPhase(BUILD_DATE);
const OBJECTIONS_STATUS =
  PHASE === "objections"
    ? `Open now: ${CAT_2026_OBJECTION_WINDOW}`
    : PHASE === "resultAwaited" || PHASE === "selection"
      ? `Closed (the window ran ${CAT_2026_OBJECTION_WINDOW})`
      : CAT_2026_OBJECTION_WINDOW;
const RESULT_STATUS =
  PHASE === "selection"
    ? "Check iimcat.ac.in: the bulletin said likely by the first week of January 2027"
    : "Awaited; no date announced (the bulletin says likely by the first week of January 2027)";

/** The lead's second sentence: where objections and the result stand. */
const LEAD_OBJECTIONS =
  PHASE === "objections"
    ? `Objections are open, ${CAT_2026_OBJECTION_WINDOW}; the final key and the result follow.`
    : PHASE === "selection"
      ? "Objections closed on 10 Dec 2026. The bulletin said the result would come by the first week of January 2027; scorecards are on iimcat.ac.in."
      : PHASE === "resultAwaited"
        ? "Objections closed on 10 Dec 2026 (11:55 PM). The final key and the result are awaited, likely by the first week of January 2027 per the bulletin."
        : `Objections: ${CAT_2026_OBJECTION_WINDOW}.`;

/** The official key's status, one row per step. Dates are the CAT Centre's announcements on iimcat.ac.in. */
const OFFICIAL_STATUS: { step: string; status: string }[] = [
  { step: "Response sheets and provisional answer key", status: "Released on 3 Dec 2026 in the candidate login" },
  { step: "Objection window", status: OBJECTIONS_STATUS },
  { step: "Final answer key", status: "Awaited; published after objections are reviewed" },
  { step: "CAT 2026 result", status: RESULT_STATUS },
];

const SECTION_NAME: Record<CatSection, string> = {
  VARC: "Verbal Ability and Reading Comprehension",
  DILR: "Data Interpretation and Logical Reasoning",
  QA: "Quantitative Ability",
};

const ALERT_TEXT =
  "Hi ProCounsel, I took CAT 2026. Please send me the official answer key and result updates, and help me with my expected percentile and IIM calls.";

const FAQS: Faq[] = [
  {
    q: "Is this the official CAT 2026 answer key?",
    a: "No. It is an unofficial key: the questions were recalled by candidates after the exam and solved by our team, so wording and numbers can differ from the actual paper. The official provisional answer key and every candidate's response sheet are published by the CAT Centre on iimcat.ac.in.",
  },
  {
    q: "Has the official CAT 2026 answer key been released?",
    a: `Yes, the provisional one. The CAT Centre released candidates' response sheets with the provisional answer key on 3 Dec 2026 on iimcat.ac.in, and objections to the key can be raised from ${CAT_2026_OBJECTION_WINDOW}. The final answer key comes after the objections are reviewed and has not been released yet; the result follows it.`,
  },
  {
    q: "How do I raise an objection to the CAT 2026 answer key?",
    a: `Log in at iimcat.ac.in with your CAT user ID and password during the objection window (${CAT_2026_OBJECTION_WINDOW}), open the answer key objection link, choose the question by its question ID, explain why the key is wrong and pay the fee shown on the form for each question. Check the exact closing time in your login: the window closes on time.`,
  },
  {
    q: "How do I calculate my CAT 2026 score from the answer key?",
    a: "Count correct MCQs, wrong MCQs and correct TITA answers in each section, then use the CAT score calculator: +3 for a correct answer, −1 for a wrong MCQ and no negative marking for TITA.",
  },
  {
    q: "Which CAT 2026 slot was the toughest?",
    a: "From candidate feedback, Slot 3 was the toughest (moderate to difficult, with hard DILR and a long Quant section), Slot 2 was moderate to tough mainly because of DILR, and Slot 1 was easy to moderate. Scores are normalised across slots, so a tougher slot does not put you at a disadvantage.",
  },
  {
    q: "What score is needed for 99 percentile in CAT 2026?",
    a: "There is no official table. After Slot 1, candidates estimated around 90+ raw marks overall for 99 percentile, but that is a guess from one slot; the real figure is known only when results come out. No result date is announced; the CAT 2026 bulletin says it is likely by the first week of January 2027.",
  },
];

/** The answers' document in procounsel-neet-api (mbaAnswerKeys/cat-2026). */
const ANSWER_KEY_ID = "cat-2026";

/**
 * Every answer and solution needs a free login (questions stay open to read),
 * so every reader who wants the key becomes a lead. The answers are not in this
 * page's code or prerendered HTML at all: they are fetched from the API after
 * login (src/api/answerKeys.ts).
 */
function QuestionCard({ q, n }: { q: KeyQuestion; n: number }) {
  const signedIn = useSignedIn();
  const openLogin = useOpenLogin("cat_answer_key");
  const key = useAnswerKey(ANSWER_KEY_ID, signedIn);
  const locked = !signedIn;
  const found = key.data?.answers[q.id];
  return (
    <li id={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-[12px]">
        <span className="rounded-full bg-[#2F43F2]/10 px-2.5 py-0.5 font-semibold text-[#2F43F2]">
          {q.section} · Q{n}
        </span>
        <span className="text-slate-500">{q.topic}</span>
        {!q.options && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">TITA</span>}
        {q.caveat && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">{q.caveat}</span>}
      </div>
      <p className="mt-2.5 text-[14.5px] leading-7 text-slate-800">{q.question}</p>
      {q.options && (
        <ul className="mt-2 grid gap-1 text-[13.5px] text-slate-600 sm:grid-cols-2">
          {q.options.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      )}
      {locked ? (
        <button
          type="button"
          onClick={() =>
            openLogin({ exam: "CAT", tool: "2026 Answer Key", summary: `opened ${q.section} ${q.topic} (${q.id})` })
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#2F43F2]/30 bg-[#F5F7FF] px-3 py-2 text-[13.5px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/10"
        >
          <Lock className="h-4 w-4 shrink-0" aria-hidden />
          Log in free to see the answer and solution
        </button>
      ) : key.isPending ? (
        <p role="status" className="mt-3 text-[13.5px] text-slate-500">
          Loading the answer…
        </p>
      ) : key.isError ? (
        <p className="mt-3 text-[13.5px] text-slate-600">
          The answer could not be loaded.{" "}
          <button
            type="button"
            onClick={() => key.refetch()}
            className="font-semibold text-[#2F43F2] underline hover:no-underline"
          >
            Try again
          </button>
        </p>
      ) : found ? (
        <>
          <p className="mt-3 inline-flex items-start gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[14px] font-semibold text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>Answer: {found.answer}</span>
          </p>
          <details className="group mt-2">
            <summary className="cursor-pointer text-[13px] font-medium text-[#2F43F2] hover:underline">Show solution</summary>
            <p className="mt-2 text-[13.5px] leading-6 text-slate-700">{found.solution}</p>
          </details>
        </>
      ) : (
        <p className="mt-3 text-[13.5px] text-slate-500">Our answer to this question is being checked; it will appear here soon.</p>
      )}
    </li>
  );
}

/** `start`: questions already shown in each section above this list, so numbering carries on. */
function QuestionList({ questions, start = 0 }: { questions: KeyQuestion[]; start?: number }) {
  const counters: Record<CatSection, number> = { VARC: start, DILR: start, QA: start };
  return (
    <ol className="space-y-3">
      {questions.map((q) => (
        <QuestionCard key={q.id} q={q} n={++counters[q.section]} />
      ))}
    </ol>
  );
}

function WhatsAppAlert({ location }: { location: string }) {
  return (
    <a
      href={whatsappMessageHref(ALERT_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("cat_answer_key_click", { cta: `whatsapp_${location}` })}
      className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#1fb457]"
    >
      <MessageCircle className="h-4 w-4" aria-hidden />
      Get official key and result alerts on WhatsApp
    </a>
  );
}

export default function Cat2026AnswerKey() {
  const qaCount = SLOT_1_QUESTIONS.filter((q) => q.section === "QA").length;
  const jsonLd = [
    articleJsonLd({ headline: TITLE, description: DESCRIPTION, path: PATH, dateModified: KEY_UPDATED_ISO, datePublished: "2026-11-29" }),
    faqJsonLd(FAQS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} jsonLd={jsonLd} />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="CAT 2026 · 29 Nov 2026 · all 3 slots"
          title="CAT 2026 Answer Key, Solutions and Slot-wise Analysis"
          officialData={false}
          updated={KEY_UPDATED}
          leadHeading="Get your expected percentile and IIM call chances"
          leadSubheading="Tell us how your attempts went. An MBA counsellor will call you with your likely percentile range and the colleges to target. Free, no login needed."
          answer={
            // Status first: "is the CAT answer key out?" is the question this page is found for.
            <p>
              Yes. The CAT Centre released the official provisional CAT 2026 answer key with each candidate&rsquo;s response
              sheet on 3 Dec 2026 at{" "}
              <a href={CAT_EXAM.officialUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-[#2F43F2] underline">
                iimcat.ac.in
              </a>
              . {LEAD_OBJECTIONS} Below: {SLOT_1_QUESTIONS.length} questions recalled from the exam ({qaCount} Quant and 2
              VARC) with answers and step-by-step solutions, and section-wise analysis of all 3 slots.
            </p>
          }
        >
          <p className="mt-3 max-w-3xl text-[11.5px] leading-5 text-slate-500">
            The recalled questions are an unofficial, memory-based key solved by the ProCounsel team. To check your own
            answers, see{" "}
            <Link to="/mba-resources/cat-response-sheet" className="underline">
              how to download your response sheet and calculate your score
            </Link>
            .
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#answer-key"
              onClick={() => trackEvent("cat_answer_key_click", { cta: "jump_to_key" })}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              See the answers
            </a>
            <Link
              to={MBA_PATHS.percentilePredictor}
              onClick={() => trackEvent("cat_answer_key_click", { cta: "percentile_predictor_hero" })}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
            >
              <Target className="h-4 w-4" aria-hidden />
              Predict your percentile
            </Link>
            <Link
              to={SCORE_CALCULATOR_PATH}
              onClick={() => trackEvent("cat_answer_key_click", { cta: "score_calculator_hero" })}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
            >
              <Calculator className="h-4 w-4" aria-hidden />
              Calculate your score
            </Link>
          </div>
        </Hero>

        <Container className="mt-8 space-y-12">
          <Section
            id="official-key"
            title="Official CAT 2026 answer key and objections"
            lead={
              <p>
                The official key is the one that decides your score. Our memory-based key below helps you recheck questions,
                but objections can only be raised against the CAT Centre&rsquo;s provisional key, in its own portal.
              </p>
            }
          >
            <TableWrap caption="CAT 2026 official answer key status">
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {OFFICIAL_STATUS.map((r) => (
                  <tr key={r.step}>
                    <Td className="font-medium">{r.step}</Td>
                    <Td>{r.status}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-2 text-[12px] text-slate-500">
              Dates as announced by the CAT Centre on iimcat.ac.in, which we cannot check automatically: confirm the exact
              times in your candidate login.
            </p>
            <h3 className="mb-2 mt-6 font-[Poppins] text-[16px] font-semibold">How to check your responses against the official key</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-7 text-slate-700">
              <li>Log in at iimcat.ac.in with your CAT user ID and password and open your response sheet.</li>
              <li>
                For each question, compare the option you chose (or the value you typed) with the provisional key shown
                beside it. Note the question ID of any answer you think the key gets wrong.
              </li>
              <li>
                Save a PDF copy of the response sheet, then work out your score from it (steps below).
              </li>
            </ol>
            <h3 className="mb-2 mt-6 font-[Poppins] text-[16px] font-semibold">How to raise an objection</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-7 text-slate-700">
              <li>During the window ({CAT_2026_OBJECTION_WINDOW}), log in and open the answer key objection link.</li>
              <li>Pick the question by its question ID and explain, with your working or a reference, why the key is wrong.</li>
              <li>Pay the fee shown on the form for each question you challenge, and keep the confirmation.</li>
              <li>The IIMs review every objection and publish the final key; recalculate your score once it is out.</li>
            </ol>
            <p className="mt-4">
              <a
                href={CAT_EXAM.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("cat_answer_key_click", { cta: "official_site" })}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
              >
                Open iimcat.ac.in
                <ExternalLink className="h-4 w-4" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>
          </Section>

          <Section id="calculate-score" title="Calculate your CAT 2026 score and percentile">
            <ol className="grid gap-3 md:grid-cols-3">
              <li className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-[13px] font-semibold text-[#2F43F2]">Step 1</p>
                <p className="mt-1 text-[14px] leading-6 text-slate-700">
                  Paste your response sheet link into the{" "}
                  <Link
                    to={SCORE_CALCULATOR_PATH}
                    onClick={() => trackEvent("cat_answer_key_click", { cta: "score_calculator_steps" })}
                    className="font-medium text-[#2F43F2] underline"
                  >
                    CAT score calculator
                  </Link>{" "}
                  for your section-wise raw score: +3 for a correct answer, −1 for a wrong MCQ, 0 for a wrong TITA.
                </p>
              </li>
              <li className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-[13px] font-semibold text-[#2F43F2]">Step 2</p>
                <p className="mt-1 text-[14px] leading-6 text-slate-700">
                  Turn that score into an estimated percentile range with the{" "}
                  <Link
                    to={MBA_PATHS.percentilePredictor}
                    onClick={() => trackEvent("cat_answer_key_click", { cta: "percentile_predictor_steps" })}
                    className="font-medium text-[#2F43F2] underline"
                  >
                    CAT percentile predictor
                  </Link>
                  .
                </p>
              </li>
              <li className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-[13px] font-semibold text-[#2F43F2]">Step 3</p>
                <p className="mt-1 text-[14px] leading-6 text-slate-700">
                  See which IIMs&rsquo; published minimums that percentile clears in the{" "}
                  <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                    CAT college predictor
                  </Link>
                  . Your exact percentile comes only with the official result.
                </p>
              </li>
            </ol>
          </Section>

          <Section id="slot-comparison" title="CAT 2026 difficulty: which slot was toughest?">
            <TableWrap caption="CAT 2026 section-wise difficulty by slot (candidate feedback)">
              <thead>
                <tr>
                  <Th>Slot</Th>
                  <Th>Overall</Th>
                  <Th>VARC</Th>
                  <Th>DILR</Th>
                  <Th>QA</Th>
                </tr>
              </thead>
              <tbody>
                {SLOT_ANALYSIS.map((s) => (
                  <tr key={s.slot}>
                    <Td className="font-semibold">Slot {s.slot}</Td>
                    <Td className="font-medium">{s.overall}</Td>
                    {s.sections.map((sec) => (
                      <Td key={sec.id}>{sec.difficulty}</Td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700">
              Slot 3 was the hardest by most accounts and Slot 1 the easiest. The IIMs normalise scores across the three
              slots before working out percentiles, so a harder slot does not mean a lower percentile for the same
              performance.
            </p>
          </Section>

          <Section
            id="answer-key"
            title="CAT 2026 Slot 1 answer key with solutions"
            lead={
              <p>
                Questions as candidates recalled them, with our answers. Log in free with your mobile number to see every answer and solution.
                Candidates&rsquo; Slot 2 recollections largely repeat this list; the extra Slot 2 question is further down.
              </p>
            }
          >
            <h3 className="mb-3 font-[Poppins] text-[16px] font-semibold">VARC</h3>
            <QuestionList questions={SLOT_1_QUESTIONS.filter((q) => q.section === "VARC")} />
            <h3 className="mb-3 mt-8 font-[Poppins] text-[16px] font-semibold">Quantitative Ability</h3>
            <QuestionList questions={SLOT_1_QUESTIONS.filter((q) => q.section === "QA").slice(0, 11)} />
          </Section>

          <QuickLeadForm
            intent="CAT 2026 answer key: expected percentile"
            course="MBA"
            exam="CAT"
            formId="cat_2026_answer_key_mid"
            heading="Matched your answers? Find out where you stand"
            subheading="Share your number and an MBA counsellor will call you with your expected percentile range, likely IIM and non-IIM calls, and what to do before results. Free, no login needed."
          />

          <Section id="answer-key-qa-2" title="CAT 2026 Quant answer key (continued)">
            <QuestionList questions={SLOT_1_QUESTIONS.filter((q) => q.section === "QA").slice(11)} start={11} />
          </Section>

          <Section id="slot-2-key" title="CAT 2026 Slot 2 answer key: additional question">
            <QuestionList questions={SLOT_2_EXTRA_QUESTIONS} />
            <p className="mt-3 text-[13px] text-slate-500">
              Slot 3 questions are still being collected from candidates; we will add them here.
            </p>
          </Section>

          <PartnerCollegesWidget page="answer_key" />

          <Card className="border-[#2F43F2]/20 bg-[#F5F7FF]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <BellRing className="mt-1 h-5 w-5 shrink-0 text-[#2F43F2]" aria-hidden />
                <div>
                  <h2 className="font-[Poppins] text-[17px] font-semibold">Don&rsquo;t miss the final key and the result</h2>
                  <p className="mt-1 text-[14px] leading-6 text-slate-700">
                    Get a WhatsApp message when the CAT Centre releases the final answer key and the result, with help
                    reading your score.
                  </p>
                </div>
              </div>
              <WhatsAppAlert location="mid" />
            </div>
          </Card>

          {SLOT_ANALYSIS.map((s) => (
            <Section key={s.slot} id={`slot-${s.slot}-analysis`} title={`CAT 2026 Slot ${s.slot} analysis`}>
              <p className="max-w-3xl text-[14.5px] leading-7 text-slate-700">
                <strong className="font-semibold">Overall: {s.overall}.</strong> {s.summary}
              </p>
              <div className="mt-4 grid gap-3 lg:grid-cols-3">
                {s.sections.map((sec) => (
                  <Card key={sec.id}>
                    <h3 className="font-[Poppins] text-[15px] font-semibold">
                      {sec.id}{" "}
                      <span className="font-sans text-[12px] font-normal text-slate-500">{SECTION_NAME[sec.id]}</span>
                    </h3>
                    <p className="mt-1 text-[13px] font-medium text-[#2F43F2]">{sec.difficulty}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] leading-6 text-slate-700">
                      {sec.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </Section>
          ))}

          <Section id="expected-percentile" title="CAT 2026 expected score for 99 percentile">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
              <div className="min-w-0">
                <TableWrap caption="Slot 1: raw score candidates expect for 99 percentile (estimate)">
                  <thead>
                    <tr>
                      <Th>Section</Th>
                      <Th className="text-right">Expected raw score</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {SLOT_1_99_PERCENTILE_ESTIMATE.map((r) => (
                      <tr key={r.section}>
                        <Td className="font-medium">{r.section}</Td>
                        <Td className="text-right tabular-nums">{r.score}</Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
                <p className="mt-2 text-[12px] text-slate-500">
                  Candidates&rsquo; own estimate after Slot 1, not an official figure. The IIMs publish percentiles only
                  with the result.
                </p>
                <ul className="mt-4 space-y-2 text-[14px] leading-7 text-slate-700">
                  <li className="flex gap-2">
                    <Calculator className="mt-1.5 h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden />
                    <span>
                      Work out your raw score with the{" "}
                      <Link to={SCORE_CALCULATOR_PATH} className="font-medium text-[#2F43F2] underline">
                        CAT score calculator
                      </Link>
                      .
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <Target className="mt-1.5 h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden />
                    <span>
                      Turn your score into an estimated percentile with the{" "}
                      <Link
                        to={MBA_PATHS.percentilePredictor}
                        onClick={() => trackEvent("cat_answer_key_click", { cta: "percentile_predictor" })}
                        className="font-medium text-[#2F43F2] underline"
                      >
                        CAT percentile predictor
                      </Link>
                      .
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <Target className="mt-1.5 h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden />
                    <span>
                      See which IIMs your expected percentile clears with the{" "}
                      <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                        CAT college predictor
                      </Link>{" "}
                      and the{" "}
                      <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
                        IIM cut-offs
                      </Link>
                      .
                    </span>
                  </li>
                </ul>
              </div>
              <QuickLeadForm
                intent="CAT 2026 answer key: 99 percentile check"
                course="MBA"
                exam="CAT"
                formId="cat_2026_answer_key_percentile"
                heading="Will your score get IIM calls?"
                subheading="A counsellor will go through your attempts, academics and work experience and tell you which IIMs and top B-schools to target. Free call."
              />
            </div>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <div className="flex flex-wrap gap-3">
            <WhatsAppAlert location="bottom" />
            <Link
              to={FREE_MOCKS_PATH}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
            >
              Retaking CAT? Free mock tests
            </Link>
          </div>

          <MbaToolsNav current={PATH} />

          <RelatedMbaPages current={PATH} />

          <MbaConversion
            intent="CAT 2026 answer key enquiry"
            formId="cat_2026_answer_key_page"
            heading="Plan your MBA admissions after CAT 2026"
            subheading="Shortlist colleges, prepare for WAT-PI and keep track of deadlines with an MBA counsellor. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
