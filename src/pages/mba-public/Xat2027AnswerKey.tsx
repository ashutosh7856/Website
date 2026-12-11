import type { ReactNode } from "react";
import { CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import XatScoreCalculator from "@/components/mba-public/XatScoreCalculator";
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
  EXAM,
  H1,
  KEY_STEPS,
  OFFICIAL_SITE,
  OVERVIEW_URL,
  PAST_TIMELINE,
  SCORE_RULES,
  SECTIONS,
  SOURCES,
  TITLE,
  UPDATED,
  type KeyStep,
} from "@/content/xat2027AnswerKey";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, isPublished, mbaCrumbs, type Faq } from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath, examPath, freeMockPath } from "@/lib/mbaRoutes.mjs";
import { XAT_ANSWER_KEY_PATH } from "@/lib/xatRoutes.mjs";

/**
 * /xat-2027-answer-key: where the XAT 2027 response sheet, answer key and
 * result stand, past release dates, the marking and a score calculator. Facts,
 * sources and the status of each step in src/content/xat2027AnswerKey.ts.
 */

const PATH = XAT_ANSWER_KEY_PATH;
const XLRI_PATH = collegePath("xlri-jamshedpur");
const CRUMBS = mbaCrumbs(
  { name: "Entrance exams", to: MBA_PATHS.exams },
  { name: "XAT", to: examPath("xat") },
  { name: "XAT 2027 answer key" },
);

const stepOut = (id: KeyStep["id"]) => KEY_STEPS.find((s) => s.id === id)?.status === "out";
const KEY_OUT = stepOut("provisional-key");
const SHEET_OUT = stepOut("response-sheet");

const FAQS: Faq[] = [
  {
    q: "When will the XAT 2027 answer key be released?",
    a: KEY_OUT
      ? "XLRI has released the XAT 2027 provisional answer key on xatonline.in. Log in with your XAT ID and password to see it with your response sheet."
      : "XLRI has not announced a date. XAT 2027 is on 3 January 2027, and in the last two years the provisional key came five days after the exam: on 10 January 2025 and 9 January 2026. Expect it around 8 January 2027 on xatonline.in.",
  },
  {
    q: "How do I calculate my XAT score?",
    a: "Count Part 1 only (Verbal Ability and Logical Reasoning, Decision Making, and Quantitative Aptitude and Data Interpretation). Score = correct − 0.25 × wrong − 0.10 × (unanswered − 12), where the last term applies only if you left more than 12 questions unanswered. For example, 40 correct, 15 wrong and 20 unanswered gives 40 − 3.75 − 0.80 = 35.45.",
  },
  {
    q: "Is there a penalty for leaving questions unanswered in XAT 2027?",
    a: "Yes, after 12. Each unanswered Part 1 question beyond the first 12 costs 0.10 marks. XLRI raised the penalty-free limit from 8 to 12 questions for XAT 2027.",
  },
  {
    q: "Does General Knowledge count in the XAT score?",
    a: "General Knowledge is marked separately: +1 for a correct answer and no negative marking. XLRI says the GK score is used only by XLRI, in its final selection, so leave it out when you work out your Part 1 score.",
  },
  {
    q: "When will the XAT 2027 result be declared?",
    a: "XLRI's XAT 2027 bulletin says the result is due in the last week of January 2027, and score cards can be downloaded from xatonline.in between 31 January and 30 June 2027. In 2025 and 2026 the result came earlier than that, on 17 January and 16 January.",
  },
];

const NEXT: LinkItem[] = [
  { to: examPath("xat"), label: "XAT 2027 exam guide", detail: "Dates, eligibility, pattern and fees" },
  { to: freeMockPath("xat"), label: "Free XAT mock test", detail: "Full-length, with the XAT marking" },
  { to: "/mba-resources/xat-preparation", label: "XAT preparation", detail: "Decision Making, GK and a plan" },
  { to: XLRI_PATH, label: "XLRI Jamshedpur", detail: "Programmes, fees and admission" },
  { to: MBA_PATHS.catResult, label: "CAT 2026 result", detail: "Status, scorecard and next steps" },
  { to: MBA_PATHS.freeMocks, label: "Free CAT mock test", detail: "Full-length and sectional, with solutions" },
  { to: MBA_PATHS.colleges, label: "Best MBA colleges in India", detail: "NIRF ranking and verified profiles" },
];

/** Body copy at 16px on phones (the shared Section lead is 14.5px). */
function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700 ${className}`}>{children}</div>;
}

const linkClass = "font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]";

function StepBadge({ step }: { step: KeyStep }) {
  if (step.status === "out") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[13px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-4 w-4" aria-hidden />
        Out
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200">
      <Clock3 className="h-4 w-4" aria-hidden />
      Not out yet
    </span>
  );
}

export default function Xat2027AnswerKey() {
  const jsonLd = [
    articleJsonLd({ headline: H1, description: DESCRIPTION, path: PATH, dateModified: UPDATED.iso }),
    breadcrumbJsonLd(CRUMBS, PATH),
    faqJsonLd(FAQS),
  ];
  const next = NEXT.filter((l) => !l.to.startsWith("/mba-colleges/") || isPublished(l.to));

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} type="article" jsonLd={jsonLd} />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow={`XAT 2027 · ${EXAM.label}`}
          title={H1}
          officialData={false}
          updated={UPDATED.label}
          leadExam="XAT"
          leadHeading="Worked out your XAT score? Know where to apply"
          leadSubheading="An MBA counsellor will call you with the colleges that fit your XAT score and how to plan for interviews. Free, no login needed."
          answer={
            <p className="text-[16px]">
              {KEY_OUT
                ? "XLRI has released the XAT 2027 provisional answer key on xatonline.in. Log in to see your responses against the key, then work out your score below."
                : SHEET_OUT
                  ? "XLRI has released the XAT 2027 response sheets on xatonline.in. The provisional answer key is expected next, going by the last two years about three days later."
                  : `The XAT 2027 response sheet and answer key are not out yet. XAT is on ${EXAM.label}; in 2025 and 2026 XLRI released response sheets two days after the exam and the provisional key five days after, so expect them around 5 and 8 January 2027 on xatonline.in.`}
            </p>
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#calculator"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Calculate your XAT score
            </a>
            <a
              href="#status"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Answer key status
            </a>
          </div>
        </Hero>

        <Container className="space-y-12 pt-8">
          <Section id="status" title="XAT 2027 answer key and result: status">
            <ol className="max-w-3xl divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {KEY_STEPS.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <p className="font-[Poppins] text-[16px] font-semibold text-slate-900">{s.label}</p>
                    <p className="mt-1 text-[15px] leading-6 text-slate-600">{s.when}</p>
                    {s.url && (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] ${linkClass}`}
                      >
                        Open on {OFFICIAL_SITE.label}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                  <div className="shrink-0">
                    <StepBadge step={s} />
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="calculator" title="XAT score calculator">
            <XatScoreCalculator />
          </Section>

          <Section id="when" title="When will the XAT 2027 answer key and result come out?">
            <Prose className="mb-4">
              <p>
                XLRI does not fix these dates in advance; it posts each one on {OFFICIAL_SITE.label}. The last two years
                followed the same pattern:
              </p>
            </Prose>
            <TableWrap caption="XAT response sheet, answer key and result dates in 2025 and 2026" fit>
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>XAT 2025</Th>
                  <Th>XAT 2026</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {PAST_TIMELINE.map((r) => (
                  <tr key={r.step}>
                    <Td className="font-medium">{r.step}</Td>
                    <Td className="tabular-nums">{r.y2025}</Td>
                    <Td className="tabular-nums">{r.y2026}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Prose className="mt-4">
              <p>
                XAT 2027 is on {EXAM.label}, {EXAM.time}. XLRI&rsquo;s bulletin puts the result in the{" "}
                {EXAM.resultWindow}, with score cards to download from {EXAM.scorecardWindow}.
              </p>
            </Prose>
          </Section>

          <Section id="pattern" title="XAT 2027 exam pattern and marking scheme">
            <Prose className="mb-4">
              <p>
                Part 1 has three sections in one 170-minute block, so you choose how to split the time. Part 2, General
                Knowledge, follows with its own 10 minutes.
              </p>
            </Prose>
            <TableWrap caption="XAT 2027 sections and questions" fit>
              <thead>
                <tr>
                  <Th>Section</Th>
                  <Th className="text-right">Questions</Th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {SECTIONS.map((s) => (
                  <tr key={s.name}>
                    <Td className="font-medium">
                      {s.name}
                      <span className="block text-[13px] font-normal text-slate-500">
                        Part {s.part}
                        {s.scored ? "" : " · used only by XLRI"}
                      </span>
                    </Td>
                    <Td className="text-right tabular-nums">{s.questions}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <div className="mt-5">
              <TableWrap caption="XAT 2027 marking scheme" fit>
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
            <Prose className="mt-4">
              <p>
                New for 2027: you can leave 12 Part 1 questions unanswered without a penalty, up from 8. Score = correct −
                0.25 × wrong − 0.10 × (unanswered beyond 12). For example, 40 correct, 15 wrong and 20 unanswered gives 40 −
                3.75 − 0.80 = 35.45.
              </p>
              <p className="text-[14px] leading-6 text-slate-500">
                Pattern and marking as set out in XLRI&rsquo;s{" "}
                <a href={OVERVIEW_URL} target="_blank" rel="noopener noreferrer" className="underline">
                  XAT 2027 overview
                </a>
                .
              </p>
            </Prose>
          </Section>

          <Section id="download" title="How to download the XAT response sheet and answer key">
            <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              <li>
                Go to{" "}
                <a href={OFFICIAL_SITE.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {OFFICIAL_SITE.label}
                </a>{" "}
                once XLRI posts the notice.
              </li>
              <li>Sign in with your XAT ID and password.</li>
              <li>Open the response sheet and the answer key, and save a PDF copy of both.</li>
              <li>Mark each Part 1 question as correct, wrong or unanswered, and enter the counts in the calculator above.</li>
            </ol>
          </Section>

          <Section id="objections" title="How to raise an objection to the XAT answer key">
            <Prose>
              <p>
                While the objection window is open, log in at {OFFICIAL_SITE.label}, choose the question, give the answer
                you think is correct and attach supporting documents. XLRI reviews the objections before the final key and
                the result. Check the notice for the window and any fee.
              </p>
            </Prose>
          </Section>

          <Section id="next-steps" title="What to do next">
            <LinkCards label="XAT and MBA pages" items={next} />
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <section aria-label="Sources" className="max-w-3xl">
            <h2 className="font-[Poppins] text-[18px] font-semibold">Sources</h2>
            <ul className="mt-2 space-y-1.5 text-[14px] leading-6">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-slate-600 underline decoration-dotted underline-offset-2 hover:text-[#2F43F2]">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13.5px] leading-6 text-slate-500">
              Past dates as reported at the time by Careers360, Free Press Journal and Outlook India.
            </p>
          </section>

          <MbaConversion intent={TITLE} formId="xat-2027-answer-key-bottom" exam="XAT" />
        </Container>
      </PageShell>
    </>
  );
}
