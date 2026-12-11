import { useId, useState } from "react";
import { CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Container,
  FaqList,
  Hero,
  LinkCards,
  MbaConversion,
  PageShell,
  Section,
  TableWrap,
  Td,
  Th,
  type LinkItem,
} from "@/components/mba-public/MbaPublicUi";
import {
  DESCRIPTION,
  H1,
  OFFICIAL_SITE,
  PAST_CYCLE,
  PATTERN,
  RESULT,
  SCORE_RULES,
  SNAP_TESTS,
  TEST_STRUCTURE_URL,
  TITLE,
  UPDATED,
  testDayLabel,
  type SnapTest,
} from "@/content/snap2026AnswerKey";
import { SNAP_ANSWER_KEY_PATH } from "@/lib/snapAnswerKeyRoutes.mjs";
import { MBA_PATHS, collegePath, examPath, freeMockPath } from "@/lib/mbaRoutes.mjs";
import { faqJsonLd, isPublished, type Crumb, type Faq } from "@/lib/mbaPublic";
import { SNAP_2026_SCHEME, formatSnapScore, scoreSnapFromInput } from "@/lib/snapScore";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /snap-2026-answer-key: where each SNAP 2026 test's key stands, a score
 * calculator, the pattern and when the result comes. Facts, sources and the
 * per-test status in src/content/snap2026AnswerKey.ts.
 */

const PATH = SNAP_ANSWER_KEY_PATH;
const SNAP_EXAM_PATH = examPath("snap");
const CRUMBS: Crumb[] = [
  { name: "Home", to: "/" },
  { name: "MBA entrance exams", to: MBA_PATHS.exams },
  ...(isPublished(SNAP_EXAM_PATH) ? [{ name: "SNAP", to: SNAP_EXAM_PATH }] : []),
  { name: "2026 answer key" },
];

const LINK = "font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]";

const FAQS: Faq[] = [
  {
    q: "Will Symbiosis release an official SNAP 2026 answer key?",
    a: "Unlikely. Symbiosis International University has not published an official SNAP answer key or response sheet in recent years, and its SNAP 2026 pages do not mention one. After each test, coaching institutes and education sites publish memory-based keys put together from what candidates recall, so a score worked out from them is an estimate.",
  },
  {
    q: "When is the SNAP 2026 result?",
    a: `SIU has announced the result for ${RESULT.label} on snaptest.org. It stays there until ${RESULT.availableUntil}; your score card printout is your official result, and SNAP scores are not open to appeal or revaluation. For comparison, the SNAP 2025 result came out on 9 January 2026.`,
  },
  {
    q: "How is the SNAP score calculated?",
    a: "Each correct answer gets 1 mark and each wrong answer loses 0.25 marks (25% negative marking). A question you leave out gets 0. There are 60 questions, so the maximum is 60. For example, 40 correct and 8 wrong gives 40 − 2 = 38.",
  },
  {
    q: "If I take more than one SNAP test, which score counts?",
    a: "You can take up to three SNAP tests in 2026 (13, 19 and 26 December). SIU uses your higher score for the final percentile, so a weaker attempt does not pull you down.",
  },
  {
    q: "Does SNAP 2026 have a new section?",
    a: "Yes. SNAP 2026 adds Ethics, Morality and Values (10 questions). With General English (10), Analytical & Logical Reasoning (20) and Quantitative, Data Interpretation & Data Sufficiency (20), the test has 60 questions in 60 minutes, and you can attempt the sections in any order.",
  },
];

function StatusCell({ t }: { t: SnapTest }) {
  if (t.status === "released") {
    return t.url ? (
      <a href={t.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-emerald-700 underline decoration-emerald-700/30 underline-offset-2 hover:decoration-emerald-700">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
        Key out
        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    ) : (
      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
        Key out
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-600">
      <Clock3 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      Key not out yet
    </span>
  );
}

function ScoreCalculator() {
  const id = useId();
  const [correct, setCorrect] = useState("");
  const [wrong, setWrong] = useState("");
  const result = scoreSnapFromInput(correct, wrong);
  const error = result && !result.ok ? result.error : null;
  const value = result?.ok ? result.value : null;

  const field = (label: string, hint: string, v: string, set: (s: string) => void, suffix: string) => (
    <div>
      <label htmlFor={`${id}-${suffix}`} className="block text-[15px] font-semibold text-slate-900">
        {label}
      </label>
      <p id={`${id}-${suffix}-hint`} className="mt-0.5 text-[13.5px] text-slate-500">
        {hint}
      </p>
      <input
        id={`${id}-${suffix}`}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={v}
        onChange={(e) => set(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-${suffix}-hint${error ? ` ${id}-error` : ""}`}
        className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[16px] tabular-nums outline-none transition-colors focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20 aria-[invalid=true]:border-rose-400"
      />
    </div>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("Correct answers", "Out of 60", correct, setCorrect, "correct")}
        {field("Wrong answers", "Leave out the ones you skipped", wrong, setWrong, "wrong")}
      </div>
      <div aria-live="polite" className="mt-5">
        {error ? (
          <p id={`${id}-error`} className="text-[15px] text-rose-700">
            {error}
          </p>
        ) : value ? (
          <div className="rounded-xl bg-[#2F43F2]/[0.06] p-4 sm:p-5">
            <p className="text-[14px] text-slate-600">Your expected SNAP score</p>
            <p className="mt-1 font-[Poppins] text-[32px] font-semibold leading-none text-[#0E1629] tabular-nums">
              {formatSnapScore(value.score)}
              <span className="ml-1 text-[16px] font-medium text-slate-500">/ {value.maxScore}</span>
            </p>
            <p className="mt-3 text-[15px] leading-6 text-slate-700">
              {value.correct} × 1 − {value.wrong} × 0.25. You attempted {value.attempted} of {SNAP_2026_SCHEME.questions}
              {value.accuracy !== null && <> with {formatSnapScore(value.accuracy)}% accuracy</>}, and left {value.unattempted} out.
            </p>
          </div>
        ) : (
          <p className="text-[15px] text-slate-500">Type your counts to see your score.</p>
        )}
      </div>
    </div>
  );
}

export default function Snap2026AnswerKey() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "MBA entrance exams", path: MBA_PATHS.exams }, { name: "SNAP 2026 answer key" }],
      dateModified: UPDATED.iso,
    }),
    faqJsonLd(FAQS),
  ];

  const anyOut = SNAP_TESTS.some((t) => t.status === "released");
  const symbiosis: LinkItem[] = [
    { to: collegePath("sibm-pune"), label: "SIBM Pune", detail: "Fees, placements and admission" },
    { to: collegePath("scmhrd-pune"), label: "SCMHRD Pune", detail: "Fees, placements and admission" },
  ].filter((l) => isPublished(l.to));
  const nextSteps: LinkItem[] = [
    { to: freeMockPath("snap"), label: "Free SNAP mock test", detail: "Full-length, 60 minutes, +1/−0.25, with solutions" },
    { to: SNAP_EXAM_PATH, label: "SNAP exam guide", detail: "Dates, eligibility, fees and colleges" },
    { to: "/mba-resources/snap-preparation", label: "SNAP preparation", detail: "A plan for the tests still to come" },
    { to: MBA_PATHS.catResult, label: "CAT 2026 result", detail: "Result date, scorecard and next steps" },
    { to: MBA_PATHS.colleges, label: "MBA colleges", detail: "Compare fees, placements and cut-offs" },
    { to: MBA_PATHS.freeMocks, label: "Free CAT mock tests", detail: "Full-length and sectional, with solutions" },
    // MBA data pages only when the snapshot publishes them; the others always exist.
  ].filter((l) => !l.to.startsWith("/mba-") || isPublished(l.to));

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} jsonLd={jsonLd} />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="SNAP 2026 · 13, 19 and 26 Dec"
          title={H1}
          officialData={false}
          updated={UPDATED.label}
          leadExam="SNAP"
          leadHeading="Worked out your SNAP score? Know where you stand"
          leadSubheading="An MBA counsellor will call you about the Symbiosis institutes to target and how to prepare for GE-PI. Free, no login needed."
          answer={
            <p className="text-[16px]">
              {anyOut
                ? "Keys for the SNAP 2026 tests held so far are linked test by test below. "
                : "No SNAP 2026 answer key is out yet. "}
              Symbiosis International University (SIU) has not published an official SNAP answer key or response sheet in
              recent years, so after each test you work out your score from a memory-based key: +1 for a correct answer,
              −0.25 for a wrong one, out of 60. The result is due on {RESULT.label}.
            </p>
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#calculator"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Calculate your score
            </a>
            <a
              href="#tests"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Test-wise key status
            </a>
          </div>
        </Hero>

        <Container className="space-y-12 pt-8">
          <Section id="tests" title="SNAP 2026 answer key: test-wise">
            <div className="mb-4 max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                SNAP 2026 runs as three separate tests. Each has its own paper, so each needs its own key. Your reporting
                and start time are printed on your admit card.
              </p>
            </div>
            <TableWrap caption="SNAP 2026 answer key status by test" fit>
              <thead>
                <tr>
                  <Th>Test</Th>
                  <Th>Test date</Th>
                  <Th>Answer key</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {SNAP_TESTS.map((t) => (
                  <tr key={t.id}>
                    <Td className="font-semibold">{t.name}</Td>
                    <Td>
                      <time dateTime={t.date}>{testDayLabel(t.date)}</time>
                    </Td>
                    <Td>
                      <StatusCell t={t} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
              Admit cards go live on {OFFICIAL_SITE.label} after 3:00 PM on{" "}
              {SNAP_TESTS.map((t, i) => (
                <span key={t.id}>
                  {i > 0 && (i === SNAP_TESTS.length - 1 ? " and " : ", ")}
                  {testDayLabel(t.admitCard).replace(/^\w+, /, "")} ({t.name.replace(/ \(.*\)$/, "")})
                </span>
              ))}
              .
            </p>
          </Section>

          <Section id="calculator" title="SNAP 2026 score calculator">
            <div className="mb-4 max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Check your answers against a memory-based key, count how many you got right and wrong, and enter them below.
              </p>
            </div>
            <ScoreCalculator />
          </Section>

          <Section id="pattern" title="SNAP 2026 exam pattern and marking">
            <TableWrap caption="SNAP 2026 sections, questions and marks" fit>
              <thead>
                <tr>
                  <Th className="w-1/2">Section</Th>
                  <Th className="whitespace-nowrap text-right">Questions</Th>
                  <Th className="whitespace-nowrap text-right">Marks</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {PATTERN.map((r) => (
                  <tr key={r.section}>
                    <Td>
                      {r.section}
                      {r.isNew && <span className="ml-2 whitespace-nowrap text-[13px] font-semibold text-[#2F43F2]">New in 2026</span>}
                    </Td>
                    <Td className="text-right tabular-nums">{r.questions}</Td>
                    <Td className="text-right tabular-nums">{r.marks}</Td>
                  </tr>
                ))}
                <tr>
                  <Td className="font-semibold">Total (60 minutes)</Td>
                  <Td className="text-right font-semibold tabular-nums">{PATTERN.reduce((s, r) => s + r.questions, 0)}</Td>
                  <Td className="text-right font-semibold tabular-nums">{PATTERN.reduce((s, r) => s + r.marks, 0)}</Td>
                </tr>
              </tbody>
            </TableWrap>
            <div className="mt-5">
              <TableWrap caption="SNAP 2026 marking scheme" fit>
                <thead>
                  <tr>
                    <Th>Your answer</Th>
                    <Th className="text-right">Marks</Th>
                  </tr>
                </thead>
                <tbody className="text-[15px]">
                  {SCORE_RULES.map((r) => (
                    <tr key={r.answer}>
                      <Td>{r.answer}</Td>
                      <Td className="text-right font-semibold tabular-nums">{r.marks}</Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </div>
            <div className="mt-4 max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Every question has four options. There are no section time limits, so you can take the sections in any order
                within the hour; candidates with disabilities get 20 extra minutes an hour. Pattern and marking as set out on
                SIU&rsquo;s{" "}
                <a href={TEST_STRUCTURE_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
                  SNAP test structure page
                </a>
                .
              </p>
            </div>
          </Section>

          <Section id="result" title="SNAP 2026 result date and percentile">
            <div className="mb-4 max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                SIU will announce the result on {RESULT.label}, 17 days after the last test. Last year the result came 20
                days after the last test:
              </p>
            </div>
            <TableWrap caption="SNAP test and result dates, 2025 and 2026" fit>
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {PAST_CYCLE.map((r) => (
                  <tr key={r.step}>
                    <Td className="font-medium">{r.step}</Td>
                    <Td className="tabular-nums">{r.value}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <div className="mt-4 max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Your score card shows your score and percentile. If you take more than one test, the higher score is used for
                your final percentile. The result stays on {OFFICIAL_SITE.label} until {RESULT.availableUntil}, so save a copy;
                SNAP scores are not open to revaluation.
              </p>
            </div>
          </Section>

          <Section id="cut-off" title="What SNAP score do you need for SIBM Pune or SCMHRD?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                There is no single SNAP cut-off. After the result, each Symbiosis institute sets its own cut-off percentile for
                each programme, shortlists on your overall SNAP percentile and calls you for a Group Exercise and Personal
                Interaction (GE-PI). Cut-offs by category are published on the institutes&rsquo; own websites.
              </p>
              <p>
                The final merit list is out of 100: your SNAP score scaled to 50, the Group Exercise 10 and the Personal
                Interaction 40. The interview carries almost as much weight as the test, so start preparing for GE-PI
                early.
              </p>
            </div>
            {symbiosis.length > 0 && (
              <div className="mt-4">
                <LinkCards label="Symbiosis institutes" items={symbiosis} />
              </div>
            )}
          </Section>

          <Section id="next-steps" title="What to do next">
            <LinkCards label="SNAP and MBA pages" items={nextSteps} />
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <MbaConversion
            intent="SNAP 2026 answer key enquiry"
            formId="snap_2026_answer_key_page"
            exam="SNAP"
            heading="Plan your Symbiosis applications"
            subheading="Shortlist programmes for your SNAP score, prepare for GE-PI and keep track of deadlines with an MBA counsellor. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
