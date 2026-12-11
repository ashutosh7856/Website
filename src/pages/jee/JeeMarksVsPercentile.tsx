import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, FaqList, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JeeHero, JeeNextSteps, Prose } from "@/components/jee/JeeResultUi";
import MarksPercentileCalculator from "@/components/jee/MarksPercentileCalculator";
import { CANDIDATES, DESCRIPTION, H1, TITLE, UPDATED } from "@/content/jeeMarksVsPercentile";
import {
  bandEstimates,
  estimateFromMarks,
  formatPercentileRange,
  formatRank,
  formatRankRange,
  marksForPercentile,
  rankFromPercentile,
} from "@/lib/jeeMarksPercentile";
import { JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH } from "@/lib/jeeResultRoutes.mjs";
import { faqJsonLd, type Crumb, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-marks-vs-percentile: marks → percentile → rank, estimated from the
 * 2025 and 2026 results (rows and sources in src/content/jeeMarksVsPercentile.ts,
 * maths in src/lib/jeeMarksPercentile.ts). Every figure is a range.
 */

const PATH = JEE_MARKS_PERCENTILE_PATH;
const CRUMBS: Crumb[] = [{ name: "Home", to: "/" }, { name: "JEE Main", to: "/exams/jee-main" }, { name: "Marks vs percentile" }];

const BANDS = bandEstimates();

function sample(marks: number) {
  const e = estimateFromMarks(marks);
  if (!e) throw new Error(`no estimate for ${marks} marks`);
  return { percentile: formatPercentileRange(e.percentile), rank: formatRankRange(e.rank) };
}
const AT_150 = sample(150);
const AT_200 = sample(200);
const AT_100 = sample(100);

const LINE_99 = marksForPercentile(99);

const EXAMPLE_P = 99;
const EXAMPLE_RANK = formatRank(rankFromPercentile(EXAMPLE_P));

const FAQS: Faq[] = [
  {
    q: "What percentile will I get for 150 marks in JEE Main?",
    a: `In 2025 and 2026, 150 marks out of 300 reached about ${AT_150.percentile} percentile, which points to a rank of roughly ${AT_150.rank}. Your exact percentile depends on how hard your shift was, so treat this as a range.`,
  },
  {
    q: "How many marks are needed for 99 percentile in JEE Main?",
    a: `There is no fixed figure. In past sessions, 200 marks reached about ${AT_200.percentile} percentile${LINE_99 ? `, and 99 percentile was reached somewhere between about ${LINE_99.from} and ${LINE_99.to} marks` : ""}. Fewer marks are needed in a hard shift and more in an easy one.`,
  },
  {
    q: "How is JEE Main rank calculated from percentile?",
    a: `Approximately, rank = (100 − percentile) × number of candidates ÷ 100. With the ${CANDIDATES.label} candidates who appeared in ${CANDIDATES.session}, ${EXAMPLE_P} percentile works out to a rank of about ${EXAMPLE_RANK}. NTA's All India Rank comes only after Session 2, from the better score of both sessions.`,
  },
  {
    q: "Does NTA publish a marks vs percentile table?",
    a: "No. NTA publishes each candidate's percentile, worked out within their own shift, not a marks-to-percentile table. Every such table, including this one, is an estimate built from past results.",
  },
  {
    q: "Why do the same marks give different percentiles in different shifts?",
    a: "Percentile tells you what share of candidates in your shift scored the same as or less than you. In an easier shift more candidates score high, so the same marks give a lower percentile; in a harder shift they give a higher one. NTA uses this to make scores from different shifts comparable.",
  },
];

export default function JeeMarksVsPercentile() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "JEE Main", path: "/exams/jee-main" }, { name: "Marks vs percentile" }],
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
          eyebrow="JEE Main Paper 1 (B.E./B.Tech) · out of 300"
          h1={H1}
          updated={UPDATED}
          intent="JEE Main marks vs percentile"
          formId="jee_marks_vs_percentile"
          leadHeading="Not sure what your score gets you?"
          leadSubheading="An engineering counsellor will call you with your likely rank range and the NITs, IIITs and colleges to aim for. Free, no login needed."
          answer={
            <p>
              In 2025 and 2026, 100 marks out of 300 reached about {AT_100.percentile} percentile, 150 marks about{" "}
              {AT_150.percentile} and 200 marks about {AT_200.percentile}. These are estimates from past sessions: NTA does
              not publish marks against percentile, and your own percentile depends on how hard your shift was.
            </p>
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#calculator"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Check your marks
            </a>
            <Link
              to={JEE_ANSWER_KEY_PATH}
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Get your marks from the answer key
            </Link>
          </div>
        </JeeHero>

        <Container className="space-y-12 pt-8">
          <Section id="calculator" title="JEE Main percentile calculator">
            <MarksPercentileCalculator />
          </Section>

          <Section id="table" title="JEE Main marks vs percentile vs rank">
            <Prose className="mb-4">
              <p>
                Each row covers what those marks reached across the 2025 and 2026 results, so the ranges are wide on
                purpose. The rank uses the formula below with {CANDIDATES.label} candidates.
              </p>
            </Prose>
            <TableWrap caption="JEE Main marks vs estimated percentile and rank, from the 2025 and 2026 results" fit>
              <thead>
                <tr>
                  <Th>Marks</Th>
                  <Th>Percentile</Th>
                  <Th className="text-right">Rank (approx.)</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                {BANDS.map((b) => (
                  <tr key={b.min}>
                    <Td className="whitespace-nowrap font-semibold tabular-nums">
                      {b.min}–{b.max}
                    </Td>
                    <Td className="tabular-nums">{formatPercentileRange(b.percentile)}</Td>
                    <Td className="text-right tabular-nums">{formatRankRange(b.rank)}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
              Approximate, from published analyses of past results. Below 100 marks only 2026 figures are available.
              Negative totals are possible in JEE Main but are not covered here.
            </p>
          </Section>

          <Section id="rank" title="How percentile turns into rank">
            <Prose>
              <p>
                A percentile says what share of candidates scored the same as or less than you. So the share above you is
                100 minus your percentile, and your rank is roughly that share of everyone who took the exam:
              </p>
            </Prose>
            <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white px-5 py-4 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">
              Rank ≈ (100 − percentile) × candidates ÷ 100
            </p>
            <Prose className="mt-4">
              <p>
                We use the {CANDIDATES.label} candidates who appeared for Paper 1 in {CANDIDATES.session} (
                {CANDIDATES.previous.label} appeared in {CANDIDATES.previous.session}). For example, {EXAMPLE_P} percentile
                gives (100 − {EXAMPLE_P}) × {CANDIDATES.label} ÷ 100 ≈ rank {EXAMPLE_RANK}.
              </p>
              <p>
                The real All India Rank comes only after Session 2: NTA merges the scores of all shifts of both sessions
                and ranks each candidate on their better score, so more candidates and a second attempt both move it.
              </p>
            </Prose>
          </Section>

          <Section id="shift-difficulty" title="Why your shift changes your percentile">
            <Prose>
              <p>
                JEE Main runs over many shifts with different papers. NTA does not compare raw marks across them; it works
                out each candidate&rsquo;s percentile within their own shift, so the top scorer of every shift gets 100.
              </p>
              <p>
                That is why the same marks can be worth more in a hard shift than in an easy one. After the exam, compare
                your marks with the range above, then read the shift analyses: if your shift was called tough, expect the
                upper end; if easy, the lower end.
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
