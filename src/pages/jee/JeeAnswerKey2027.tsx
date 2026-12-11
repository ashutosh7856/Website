import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { Container, FaqList, PageShell, Section, TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { JeeHero, JeeNextSteps, Prose } from "@/components/jee/JeeResultUi";
import {
  BULLETIN_2026_URL,
  CHALLENGE_FEE,
  DESCRIPTION,
  EXAM_DAYS,
  H1,
  OFFICIAL_KEY,
  OFFICIAL_SITE,
  PAST_TIMELINE,
  SCORE_RULES,
  SESSION_LABEL,
  SHIFT_KEYS,
  TITLE,
  UPDATED,
  examDayLabel,
  type ShiftKey,
} from "@/content/jeeMain2027AnswerKey";
import { JEE_ANSWER_KEY_PATH, JEE_MARKS_PERCENTILE_PATH, JEE_SCORE_CALCULATOR_PATH } from "@/lib/jeeResultRoutes.mjs";
import { faqJsonLd, type Crumb, type Faq } from "@/lib/mbaPublic";
import { webPageJsonLd } from "@/lib/webPageSchema";

/**
 * /jee-main-2027-answer-key: when NTA's Session 1 key comes out, the shift-wise
 * status, objections and scoring. Facts, sources and the per-shift status in
 * src/content/jeeMain2027AnswerKey.ts.
 */

const PATH = JEE_ANSWER_KEY_PATH;
const CRUMBS: Crumb[] = [{ name: "Home", to: "/" }, { name: "JEE Main", to: "/exams/jee-main" }, { name: "2027 answer key" }];
const LAST_DAY = examDayLabel(EXAM_DAYS[EXAM_DAYS.length - 1]);

const FAQS: Faq[] = [
  {
    q: "When will the JEE Main 2027 answer key be released?",
    a: `NTA has not announced a date yet. It releases the provisional answer key with candidates' response sheets about a week after the last exam day; Session 1 ends on 28 January 2027, so the key is expected in early February 2027. In both 2025 and 2026 it came out on 4 February.`,
  },
  {
    q: "How do I challenge the JEE Main answer key?",
    a: `Log in at jeemain.nta.nic.in while the challenge window is open (usually 2 to 3 days), pick the question, choose the answer you think is correct, upload your justification and pay ${CHALLENGE_FEE} per question online. The fee is not refunded. NTA's subject experts review every challenge and publish a final key; NTA does not reply to candidates individually.`,
  },
  {
    q: "Is there negative marking for numerical questions in JEE Main?",
    a: "Yes. Under NTA's 2026 rules, a wrong answer costs 1 mark in both Section A (multiple choice) and Section B (numerical value), a correct answer earns 4 marks and an unanswered question gets 0.",
  },
  {
    q: "What happens if NTA drops a question?",
    a: "Everyone who took that shift gets the full 4 marks for it, whether they answered it or not. If more than one option is found correct, those who marked any correct option get 4 marks.",
  },
  {
    q: "Will my score from the answer key be my final JEE Main score?",
    a: "Your raw marks will be close if you check them against the final key, but NTA reports a percentile, not marks. The percentile is worked out within your shift, so use the marks vs percentile guide to see what your marks have meant in past sessions.",
  },
];

function StatusCell({ s }: { s: ShiftKey | undefined }) {
  if (!s) return <span className="text-slate-400">–</span>;
  if (s.status === "released") {
    return s.url ? (
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-emerald-700 underline decoration-emerald-700/30 underline-offset-2 hover:decoration-emerald-700"
      >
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

export default function JeeAnswerKey2027() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      crumbs: [{ name: "JEE Main", path: "/exams/jee-main" }, { name: "2027 answer key" }],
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
          eyebrow={`JEE Main 2027 Session 1 · ${SESSION_LABEL}`}
          h1={H1}
          updated={UPDATED}
          intent="JEE Main 2027 answer key"
          formId="jee_2027_answer_key"
          leadHeading="Checked your answers? Know where you stand"
          leadSubheading="An engineering counsellor will call you with your likely percentile and rank range and the colleges to target. Free, no login needed."
          answer={
            OFFICIAL_KEY.keyOut ? (
              <p>
                NTA has released the JEE Main 2027 Session 1 provisional answer key with candidates&rsquo; response sheets
                on {OFFICIAL_SITE.label}. Check your answers shift by shift below and challenge any answer for{" "}
                {CHALLENGE_FEE} per question while the window is open.
              </p>
            ) : (
              <p>
                NTA releases the provisional answer key with candidates&rsquo; response sheets about a week after the last
                exam day ({LAST_DAY}), so the JEE Main 2027 Session 1 key is expected in early February 2027. In both 2025
                and 2026 it came out on 4 February. You can challenge any answer for {CHALLENGE_FEE} per question.
              </p>
            )
          }
        >
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#shifts"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2F43F2] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
            >
              Shift-wise key status
            </a>
            <Link
              to={JEE_MARKS_PERCENTILE_PATH}
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[15px] font-semibold text-[#2F43F2] hover:bg-[#2F43F2]/5"
            >
              Marks vs percentile
            </Link>
          </div>
        </JeeHero>

        <Container className="space-y-12 pt-8">
          <Section id="shifts" title="JEE Main 2027 answer key: shift-wise">
            <Prose className="mb-4">
              <p>
                Paper 1 (B.E./B.Tech) has two shifts on each exam day. In 2025 and 2026, NTA released the key for every
                shift on the same day, in the candidate login on {OFFICIAL_SITE.label}.
              </p>
            </Prose>
            <TableWrap caption="JEE Main 2027 Session 1 answer key status by exam day and shift" fit>
              <thead>
                <tr>
                  <Th>Exam day</Th>
                  <Th>Shift 1</Th>
                  <Th>Shift 2</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                {EXAM_DAYS.map((day) => (
                  <tr key={day}>
                    <Td className="font-semibold">
                      <time dateTime={day}>{examDayLabel(day)}</time>
                    </Td>
                    <Td>
                      <StatusCell s={SHIFT_KEYS.find((k) => k.date === day && k.shift === 1)} />
                    </Td>
                    <Td>
                      <StatusCell s={SHIFT_KEYS.find((k) => k.date === day && k.shift === 2)} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <dl className="mt-5 grid max-w-3xl gap-3 text-[15px] leading-6 sm:grid-cols-3">
              {[
                { label: "Provisional key", value: OFFICIAL_KEY.provisional },
                { label: "Challenges", value: OFFICIAL_KEY.objections },
                { label: "Final key", value: OFFICIAL_KEY.final },
              ].map((r) => (
                <div key={r.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <dt className="text-[13px] font-semibold text-[#2F43F2]">{r.label}</dt>
                  <dd className="mt-1 text-slate-700">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="when" title="When will the JEE Main 2027 answer key come out?">
            <Prose className="mb-4">
              <p>
                NTA does not fix the date in advance; it announces the key with a public notice on {OFFICIAL_SITE.label}.
                The last two Session 1 keys followed the same pattern:
              </p>
            </Prose>
            <TableWrap caption="JEE Main Session 1 answer key dates in 2025 and 2026" fit>
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>2025</Th>
                  <Th>2026</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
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
                With Session 1 ending on {LAST_DAY} 2027, expect the provisional key in the first week of February 2027 and
                the final key a few days to two weeks later, just before or with the result. Session 2 in April has its own
                key.
              </p>
            </Prose>
          </Section>

          <Section id="download" title="How to download your response sheet and answer key">
            <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              <li>
                Go to{" "}
                <a href={OFFICIAL_SITE.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2F43F2] underline">
                  {OFFICIAL_SITE.label}
                </a>{" "}
                and open the answer key challenge link once NTA&rsquo;s notice is up.
              </li>
              <li>Sign in with your application number and password.</li>
              <li>
                Open your recorded responses: each question shows its ID, the answer you gave and the key&rsquo;s answer.
              </li>
              <li>Save a PDF copy. NTA shows it for only two to three days and does not provide it later.</li>
            </ol>
          </Section>

          <Section id="challenge" title={`How to challenge the answer key (${CHALLENGE_FEE} per question)`}>
            <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-[16px] leading-7 text-slate-700">
              <li>While the window is open, choose the question ID you want to challenge in the same login.</li>
              <li>Pick the answer you believe is correct and upload your justification, such as your working or a textbook reference.</li>
              <li>
                Pay {CHALLENGE_FEE} for each question online. The fee is not refunded, even if your challenge is accepted.
              </li>
              <li>
                NTA&rsquo;s subject experts review all challenges and publish the final key. The result is prepared from
                that key, and NTA does not reply to each candidate.
              </li>
            </ol>
            <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
              Fee and process as set out in NTA&rsquo;s{" "}
              <a href={BULLETIN_2026_URL} target="_blank" rel="noopener noreferrer" className="underline">
                JEE (Main) 2026 information bulletin
              </a>
              ; check the 2027 notice when the key is released.
            </p>
          </Section>

          <Section id="score" title="How to calculate your JEE Main score from the answer key">
            <TableWrap caption="JEE Main Paper 1 marking scheme" fit>
              <thead>
                <tr>
                  <Th>Your answer</Th>
                  <Th className="text-right">Marks</Th>
                </tr>
              </thead>
              <tbody className="text-[14.5px]">
                {SCORE_RULES.map((r) => (
                  <tr key={r.answer}>
                    <Td>{r.answer}</Td>
                    <Td className="text-right font-semibold tabular-nums">{r.marks}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Prose className="mt-4">
              <p>
                Score = 4 × correct answers − 1 × wrong answers, out of 300 (75 questions). For example, 50 correct and 12
                wrong gives 200 − 12 = 188. Numerical answers are marked right only if your integer matches the key.
              </p>
              <p>
                Or enter your counts subject by subject in the{" "}
                <Link to={JEE_SCORE_CALCULATOR_PATH} className="font-semibold text-[#2F43F2] underline">
                  JEE Main score calculator
                </Link>
                . Then see what that score has meant in past sessions in the{" "}
                <Link to={JEE_MARKS_PERCENTILE_PATH} className="font-semibold text-[#2F43F2] underline">
                  JEE Main marks vs percentile guide
                </Link>
                , and turn it into a rank with the{" "}
                <Link to="/jee-rank-predictor" className="font-semibold text-[#2F43F2] underline">
                  JEE Main rank predictor
                </Link>
                .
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
