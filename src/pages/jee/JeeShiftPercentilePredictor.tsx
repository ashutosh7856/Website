import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, FaqList, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JeeHero, JeeNextSteps, Prose } from "@/components/jee/JeeResultUi";
import ShiftPercentilePredictor from "@/components/jee/ShiftPercentilePredictor";
import { CANDIDATES } from "@/content/jeeMarksVsPercentile";
import { COMPARE_PERCENTILES, DESCRIPTION, H1, JEE_SHIFT_SESSIONS, TITLE, UPDATED, type JeeShift } from "@/content/jeeShiftPercentile";
import { formatPercentileRange, formatRank, rankFromPercentile } from "@/lib/jeeMarksPercentile";
import { JEE_MARKS_PERCENTILE_PATH, JEE_SCORE_CALCULATOR_PATH, JEE_SHIFT_PERCENTILE_PATH } from "@/lib/jeeResultRoutes.mjs";
import { formatPointMarks, PAPER_LEVEL_LABEL, paperLevel, shiftEstimate } from "@/lib/jeeShiftPercentile";
import { faqJsonLd, type Crumb, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-shift-wise-percentile-predictor: pick a 2026 session and shift,
 * enter marks → the percentile and rank range those marks reached in that
 * shift. Data and sources in src/content/jeeShiftPercentile.ts, maths in
 * src/lib/jeeShiftPercentile.ts.
 */

const PATH = JEE_SHIFT_PERCENTILE_PATH;
const CRUMBS: Crumb[] = [{ name: "Home", to: "/" }, { name: "JEE Main", to: "/exams/jee-main" }, { name: "Shift-wise percentile" }];

const mid = (s: JeeShift, p: number) => {
  const pt = s.points.find((x) => x.percentile === p);
  return pt ? (pt.minMarks + pt.maxMarks) / 2 : NaN;
};

/** Lowest and highest marks for 99 percentile across a session's shifts. */
function spread99(session: (typeof JEE_SHIFT_SESSIONS)[number]) {
  const lows = session.shifts.map((s) => s.points.find((x) => x.percentile === 99)!);
  return { min: Math.min(...lows.map((p) => p.minMarks)), max: Math.max(...lows.map((p) => p.maxMarks)) };
}
const JAN = spread99(JEE_SHIFT_SESSIONS[0]);
const APR = spread99(JEE_SHIFT_SESSIONS[1]);

const S1 = JEE_SHIFT_SESSIONS[0].shifts;
const TOUGHEST = [...S1].sort((a, b) => mid(a, 99) - mid(b, 99))[0];
const EASIEST = [...S1].sort((a, b) => mid(b, 99) - mid(a, 99))[0];
const at150 = (s: JeeShift) => formatPercentileRange(shiftEstimate(s, 150)!.percentile);

const FAQS: Faq[] = [
  {
    q: "Why do the same marks give different percentiles in different shifts?",
    a: `Each shift has its own paper, and NTA works out every candidate's percentile only against the others in the same shift. In 2026, 99 percentile needed ${JAN.min}–${JAN.max} marks depending on the January shift and about ${APR.min}–${APR.max} in April. For example, 150 marks reached about ${at150(TOUGHEST)} percentile in the ${TOUGHEST.day} Shift ${TOUGHEST.shift} paper but about ${at150(EASIEST)} in ${EASIEST.day} Shift ${EASIEST.shift}.`,
  },
  {
    q: "What is normalisation in JEE Main?",
    a: "Normalisation is how NTA makes scores from different shifts comparable. Instead of comparing raw marks, it converts each candidate's marks into a percentile within their own shift: the share of that shift's candidates who scored the same or less. The top scorer of every shift gets 100. Ranks are then drawn up from these percentiles.",
  },
  {
    q: "Is a tough shift bad for my percentile?",
    a: "Not by itself. In a tough shift everyone scores less, so fewer marks are needed for the same percentile. What counts is how you did compared with the others in your shift.",
  },
  {
    q: "How accurate is a shift-wise percentile prediction?",
    a: `It is an estimate. It shows what the same marks reached in the same shift of 2026, from published analyses of the result; the 2027 papers will differ. The rank uses (100 − percentile) × ${CANDIDATES.label} ÷ 100, and the real All India Rank comes only after Session 2.`,
  },
  {
    q: "What if I don't remember my shift?",
    a: "Choose \"Not sure of my shift\". The predictor then uses the table that covers every shift of 2025 and 2026, so the range is wider. Your admit card shows your exam date and shift.",
  },
];

export default function JeeShiftPercentilePredictor() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "JEE Main", path: "/exams/jee-main" }, { name: "Shift-wise percentile" }],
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
          intent="JEE Main shift-wise percentile"
          formId="jee_shift_percentile"
          leadHeading="Not sure what your shift's score gets you?"
          leadSubheading="An engineering counsellor will call you with your likely rank range and the NITs, IIITs and colleges to aim for. Free, no login needed."
          answer={
            <p>
              The same marks are worth a different percentile in every JEE Main shift. In 2026, 99 percentile needed
              between {JAN.min} and {JAN.max} marks across the January shifts and about {APR.min}–{APR.max} in April.
              Pick your session and shift, enter your marks, and see the percentile and rank those marks reached in that
              shift.
            </p>
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#predictor"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Predict my percentile
            </a>
            <Link
              to={JEE_SCORE_CALCULATOR_PATH}
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Work out your marks first
            </Link>
          </div>
        </JeeHero>

        <Container className="space-y-12 pt-8">
          <Section id="predictor" title="Shift-wise percentile predictor">
            <ShiftPercentilePredictor />
          </Section>

          <Section id="all-shifts" title="Marks needed in every 2026 shift">
            <Prose className="mb-4">
              <p>
                Marks that reached 99, 98, 95 and 90 percentile in each shift. Fewer marks for the same percentile means a
                tougher paper.
              </p>
            </Prose>
            <div className="space-y-6">
              {JEE_SHIFT_SESSIONS.map((session) => (
                <div key={session.session}>
                  <h3 className="mb-3 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">{session.label}</h3>
                  <TableWrap caption={`JEE Main 2026 ${session.label} marks needed for each percentile, by shift`}>
                    <thead>
                      <tr>
                        <Th>Shift</Th>
                        {COMPARE_PERCENTILES.map((p) => (
                          <Th key={p} className="text-right">
                            {p} %ile
                          </Th>
                        ))}
                        <Th>Paper</Th>
                      </tr>
                    </thead>
                    <tbody className="text-[14.5px]">
                      {session.shifts.map((s) => (
                        <tr key={s.id}>
                          <Td className="whitespace-nowrap font-semibold">
                            {s.day} · S{s.shift}
                          </Td>
                          {COMPARE_PERCENTILES.map((p) => {
                            const pt = s.points.find((x) => x.percentile === p);
                            return (
                              <Td key={p} className="whitespace-nowrap text-right tabular-nums">
                                {pt ? formatPointMarks(pt) : "–"}
                              </Td>
                            );
                          })}
                          <Td className="whitespace-nowrap text-slate-600">{PAPER_LEVEL_LABEL[paperLevel(s)]}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                </div>
              ))}
            </div>
            <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
              Approximate, from published analyses of the 2026 results. April figures were published as 5-mark ranges.
            </p>
          </Section>

          <Section id="normalisation" title="Why your shift changes your percentile">
            <Prose>
              <p>
                JEE Main runs over about ten shifts per session, each with its own paper. NTA does not compare raw marks
                across them. It works out each candidate&rsquo;s percentile within their own shift, so the top scorer of
                every shift gets 100 and a hard paper does not count against you.
              </p>
              <p>
                That is why 150 marks reached about {at150(TOUGHEST)} percentile in the {TOUGHEST.day} Shift{" "}
                {TOUGHEST.shift} paper but about {at150(EASIEST)} in {EASIEST.day} Shift {EASIEST.shift}. For the
                same marks across all shifts, see the{" "}
                <Link to={JEE_MARKS_PERCENTILE_PATH} className="font-semibold text-[#2F43F2] underline">
                  marks vs percentile table
                </Link>
                ; for rank, the formula is (100 − percentile) × {CANDIDATES.label} ÷ 100, so 99 percentile is about rank{" "}
                {formatRank(rankFromPercentile(99))}.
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
