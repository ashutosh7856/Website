import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, FaqList, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JeeHero, JeeNextSteps, Prose } from "@/components/jee/JeeResultUi";
import JeeScoreCalculator from "@/components/jee/JeeScoreCalculator";
import { JEE_SESSION1 } from "@/data/homeExams";
import { JEE_SUBJECTS, MARKING, PAST_TIMELINE, SECTION_QUESTIONS } from "@/content/jeeMain2027AnswerKey";
import { DESCRIPTION, H1, TITLE, UPDATED } from "@/content/jeeMainScoreCalculator";
import { estimateFromMarks, formatPercentileRange, formatRankRange, MAX_MARKS } from "@/lib/jeeMarksPercentile";
import {
  JEE_ADMIT_CARD_PATH,
  JEE_ANSWER_KEY_PATH,
  JEE_MARKS_PERCENTILE_PATH,
  JEE_SCORE_CALCULATOR_PATH,
} from "@/lib/jeeResultRoutes.mjs";
import { SUBJECT_MAX, TOTAL_QUESTIONS } from "@/lib/jeeScoreCalculator";
import { faqJsonLd, type Crumb, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-score-calculator: correct and wrong answers per subject and
 * section → JEE Main Paper 1 marks out of 300 → the percentile and rank range
 * those marks reached in past sessions. Scoring in src/lib/jeeScoreCalculator.ts.
 */

const PATH = JEE_SCORE_CALCULATOR_PATH;
const CRUMBS: Crumb[] = [{ name: "Home", to: "/" }, { name: "JEE Main", to: "/exams/jee-main" }, { name: "Score calculator" }];

const RIGHT = MARKING.correct;
const WRONG = Math.abs(MARKING.wrong);
const PER_SUBJECT = SECTION_QUESTIONS.A + SECTION_QUESTIONS.B;
const KEY_DATES = PAST_TIMELINE[0];

// Worked example: 50 correct and 12 wrong overall.
const EX = { correct: 50, wrong: 12 };
const EX_MARKS = EX.correct * RIGHT - EX.wrong * WRONG;
const EX_ESTIMATE = estimateFromMarks(EX_MARKS);

const link = "font-semibold text-[#2F43F2] underline";

const FAQS: Faq[] = [
  {
    q: "How is the JEE Main score calculated?",
    a: `Each correct answer earns ${RIGHT} marks, each wrong answer costs ${WRONG} mark and an unanswered question gets 0. Paper 1 has ${TOTAL_QUESTIONS} questions, ${PER_SUBJECT} each in Physics, Chemistry and Mathematics, so the maximum is ${MAX_MARKS}. For example, ${EX.correct} correct and ${EX.wrong} wrong gives ${EX.correct * RIGHT} − ${EX.wrong} = ${EX_MARKS}.`,
  },
  {
    q: "Is there negative marking for numerical questions in JEE Main?",
    a: `Yes. Under NTA's 2026 rules, a wrong answer costs ${WRONG} mark in Section B (numerical value) just as in Section A (multiple choice). All ${SECTION_QUESTIONS.B} numerical questions in each subject are compulsory, so leave one blank only if you are unsure.`,
  },
  {
    q: "What happens if NTA drops a question?",
    a: `Everyone who took that shift gets ${MARKING.dropped} marks for a dropped question, whether they answered it or not. To include it here, add ${MARKING.dropped} to your total for each dropped question in your shift, and leave that question out of your correct and wrong counts.`,
  },
  {
    q: "Will the score from the provisional answer key be my final score?",
    a: "Not always. NTA may change answers after objections, so recheck your score against the final key. What NTA announces is your percentile, worked out within your own shift, not raw marks.",
  },
  {
    q: "What percentile will I get for my JEE Main score?",
    a: EX_ESTIMATE
      ? `It depends on how hard your shift was. In 2025 and 2026, ${EX_MARKS} marks reached about ${formatPercentileRange(EX_ESTIMATE.percentile)} percentile, a rank of roughly ${formatRankRange(EX_ESTIMATE.rank)}. These are estimates from past sessions, not NTA figures.`
      : "It depends on how hard your shift was. The calculator above shows the range your marks reached in past sessions.",
  },
];

export default function JeeScoreCalculator2027() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "JEE Main", path: "/exams/jee-main" }, { name: "Score calculator" }],
      dateModified: UPDATED.iso,
    }),
    faqJsonLd(FAQS),
  ];

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} jsonLd={jsonLd} />
      <PageShell>
        <JeeHero
          crumbs={CRUMBS}
          eyebrow="JEE Main Paper 1 (B.E./B.Tech) · Session 1, January 2027"
          h1={H1}
          updated={UPDATED}
          intent="JEE Main score calculator"
          formId="jee_score_calculator"
          leadHeading="Got your score? Plan your colleges"
          leadSubheading="An engineering counsellor will call you with your likely rank range and the NITs, IIITs and colleges to aim for. Free, no login needed."
          answer={
            <p>
              Your JEE Main score is {RIGHT} marks for every correct answer minus {WRONG} for every wrong one, in both
              the MCQ and the numerical sections, out of {MAX_MARKS}. Enter your counts for each subject below to get
              your marks and the percentile and rank range that score reached in past sessions.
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
            <Link
              to={JEE_ANSWER_KEY_PATH}
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Check the answer key
            </Link>
          </div>
        </JeeHero>

        <Container className="space-y-12 pt-8">
          <Section id="calculator" title="JEE Main score calculator">
            <JeeScoreCalculator />
          </Section>

          <Section id="marking" title="JEE Main marking scheme and pattern">
            <TableWrap caption="JEE Main Paper 1 pattern and marking, per subject" fit>
              <thead>
                <tr>
                  <Th>Section</Th>
                  <Th className="whitespace-nowrap text-right">Qs</Th>
                  <Th className="whitespace-nowrap text-right">Correct</Th>
                  <Th className="whitespace-nowrap text-right">Wrong</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                <tr>
                  <Td className="whitespace-nowrap">A: MCQ</Td>
                  <Td className="text-right tabular-nums">{SECTION_QUESTIONS.A}</Td>
                  <Td className="text-right font-semibold tabular-nums">+{RIGHT}</Td>
                  <Td className="text-right font-semibold tabular-nums">−{WRONG}</Td>
                </tr>
                <tr>
                  <Td className="whitespace-nowrap">B: Numerical</Td>
                  <Td className="text-right tabular-nums">{SECTION_QUESTIONS.B}</Td>
                  <Td className="text-right font-semibold tabular-nums">+{RIGHT}</Td>
                  <Td className="text-right font-semibold tabular-nums">−{WRONG}</Td>
                </tr>
              </tbody>
            </TableWrap>
            <Prose className="mt-4">
              <p>
                {JEE_SUBJECTS.join(", ").replace(/, (?=[^,]*$)/, " and ")} each have {PER_SUBJECT} questions worth{" "}
                {SUBJECT_MAX} marks, all compulsory, for {TOTAL_QUESTIONS} questions and {MAX_MARKS} marks in all. An
                unanswered question, or one marked for review without an answer, gets 0. These are the rules in NTA&rsquo;s
                2026 bulletin; the topics each subject covers are in the{" "}
                <Link to="/jee-main-syllabus" className={link}>
                  JEE Main syllabus
                </Link>
                .
              </p>
            </Prose>
          </Section>

          <Section id="response-sheet" title="How to count your answers from the response sheet">
            <Prose>
              <p>
                Session 1 is on {JEE_SESSION1.long}. NTA then puts each candidate&rsquo;s response sheet and the
                provisional answer key on jeemain.nta.nic.in; in 2025 and 2026 both came out on{" "}
                {KEY_DATES.y2026.replace(/ \d{4}$/, "")}. Keep your{" "}
                <Link to={JEE_ADMIT_CARD_PATH} className={link}>
                  admit card
                </Link>{" "}
                details ready: you log in with your application number and password.
              </p>
            </Prose>
            <ol className="mt-4 max-w-3xl list-decimal space-y-2 pl-6 text-[16px] leading-7 text-slate-700 marker:font-semibold marker:text-slate-500">
              <li>Open your response sheet and the answer key for your shift.</li>
              <li>For each subject, count the Section A and Section B questions you got right and got wrong.</li>
              <li>Skip the ones you left blank; the calculator works them out.</li>
              <li>Enter the counts above to get your marks out of {MAX_MARKS}.</li>
            </ol>
            <Prose className="mt-4">
              <p>
                Shift-wise key dates and the objection process are on the{" "}
                <Link to={JEE_ANSWER_KEY_PATH} className={link}>
                  JEE Main 2027 answer key
                </Link>{" "}
                page. Before the exam, a{" "}
                <Link to="/free-jee-main-mock-test" className={link}>
                  free JEE Main mock test
                </Link>{" "}
                with the same marking lets you try the calculator on your own score.
              </p>
            </Prose>
          </Section>

          <Section id="percentile" title="From your score to percentile and rank">
            <Prose>
              <p>
                NTA does not publish marks against percentile. It works out each candidate&rsquo;s percentile within their
                own shift, so the same marks are worth more in a hard shift than in an easy one. The estimate above is the
                range your marks reached in the 2025 and 2026 results; the full table is in the{" "}
                <Link to={JEE_MARKS_PERCENTILE_PATH} className={link}>
                  JEE Main marks vs percentile
                </Link>{" "}
                guide.
              </p>
              <p>
                For a closer rank, try the{" "}
                <Link to="/jee-rank-predictor" className={link}>
                  JEE Main rank predictor
                </Link>
                , then the{" "}
                <Link to="/jee-college-predictor" className={link}>
                  JEE Main college predictor
                </Link>{" "}
                for the NITs, IIITs and GFTIs that rank reached in JoSAA 2026.
              </p>
            </Prose>
          </Section>

          <JeeNextSteps current={PATH} />

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>
        </Container>
      </PageShell>
    </>
  );
}
