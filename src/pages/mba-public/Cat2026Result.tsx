import { Link } from "react-router-dom";
import { BellRing, MessageCircle } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import PercentileQuickCheck from "@/components/mba-public/PercentileQuickCheck";
import {
  Card,
  Cite,
  Container,
  FaqList,
  Hero,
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
import { CAT_EXAM, articleJsonLd, breadcrumbJsonLd, faqJsonLd, formatDay, mbaCrumbs, type Faq } from "@/lib/mbaPublic";
import { MBA_PATHS, percentilePath } from "@/lib/mbaRoutes.mjs";
import { useToday } from "@/lib/clientReady";
import { whatsappMessageHref } from "@/data/homeExams";
import {
  CAT_2023_RESULT_RELEASE,
  CAT_2026_RESULT_PUBLISHED,
  CAT_2026_RESULT_SOURCES,
  CAT_2026_RESULT_UPDATED,
  CAT_2026_SCALING,
  CAT_2026_SCORE_VALID_UNTIL,
  CAT_2026_TIMELINE,
  RESULT_DECLARED_ON,
  STATUS_LABEL,
  milestoneStatus,
  type MilestoneStatus,
} from "@/content/cat2026Result";

const PATH = MBA_PATHS.catResult;
const CRUMBS = mbaCrumbs({ name: "Entrance exams", to: MBA_PATHS.exams }, { name: "CAT 2026 result" });
const TITLE = "CAT 2026 Result: Date, Scorecard & Next Steps";
const H1 = "CAT 2026 Result: Date, Scorecard Download and What to Do Next";
const DESCRIPTION =
  "CAT 2026 result status, the official date window, how to download the scorecard, scaled score vs percentile, score validity and next steps after it.";

const ALERT_TEXT =
  "Hi ProCounsel, I took CAT 2026. Please message me when the result and IIM shortlists are out, and help me plan my IIM calls.";

const FAQS: Faq[] = [
  {
    q: "When will the CAT 2026 result be declared?",
    a: RESULT_DECLARED_ON
      ? `The CAT 2026 result was declared on ${formatDay(RESULT_DECLARED_ON)}. Scorecards are in your login on iimcat.ac.in.`
      : "No exact date has been announced. The CAT 2026 Information Bulletin says the result is likely to be declared by the first week of January 2027. For comparison, the CAT 2023 result was declared on 21 December 2023 (CAT Centre media release). We update this page as soon as the CAT Centre posts a date.",
  },
  {
    q: "How do I download the CAT 2026 scorecard?",
    a: "Once the result is out, log in at iimcat.ac.in with your CAT user ID and password, open the scorecard from your candidate dashboard and save it as a PDF. The CAT 2026 bulletin says scorecards will be made accessible on the CAT website and candidates may also be told by SMS.",
  },
  {
    q: "How long is the CAT 2026 score valid?",
    a: `Until ${CAT_2026_SCORE_VALID_UNTIL}, according to the CAT 2026 Information Bulletin. The scorecard stays accessible on the CAT website until then; after that the CAT Centre does not answer queries about issuing CAT 2026 scorecards.`,
  },
  {
    q: "What is the difference between raw score, scaled score and percentile in CAT?",
    a: "Your raw score is your marks: +3 for each correct answer, −1 for a wrong MCQ. The scaled score puts the three sessions on one scale, section by section. The percentile is the share of all CAT 2026 candidates whose scaled score is below yours. IIMs shortlist on percentiles and, in some formulas, scaled scores.",
  },
  {
    q: "Does a tougher slot mean a lower CAT percentile?",
    a: "No. The CAT Centre scales each session's raw scores, section by section, using the average and spread of that session's scores and the average of its top 0.1% of candidates. The same performance in a harder session therefore gets a comparable scaled score, and percentiles are worked out across all three sessions together.",
  },
  {
    q: "Will my response sheet score match my CAT scorecard?",
    a: "Your raw score will match once you re-check it against the final answer key, which can differ from the provisional one after objections. The scorecard shows scaled scores and percentiles, so expect those numbers to differ from your raw marks.",
  },
  {
    q: "When do IIMs release interview shortlists after the CAT result?",
    a: "Each IIM releases its own list after the result. IIM Ahmedabad's 2027-29 policy says its shortlist is tentatively out by the second week of January 2027, and IIM Indore's says shortlisted candidates will be informed in January 2027. Other IIMs have not announced dates; our IIM shortlist tracker follows every one.",
  },
];

const STATUS_STYLE: Record<MilestoneStatus, string> = {
  done: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  open: "bg-[#2F43F2]/10 text-[#2F43F2] ring-[#2F43F2]/30",
  awaited: "bg-amber-50 text-amber-800 ring-amber-200",
};

function StatusBadge({ status }: { status: MilestoneStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

const SCORE_TYPES = [
  {
    name: "Raw score",
    what: "Your marks: +3 for a correct answer, −1 for a wrong MCQ, 0 for a wrong TITA or a question left blank.",
    where: "Work it out yourself from your response sheet and the final answer key. Not printed as such on the scorecard.",
  },
  {
    name: "Scaled score",
    what: "Your raw score in each section, put on a scale common to all three sessions. The overall scaled score is the sum of the three sections; a section is capped at 100.",
    where: "On the scorecard, for VARC, DILR, QA and overall. Some IIMs use it in their shortlisting formula.",
  },
  {
    name: "Percentile",
    what: "The share of all CAT 2026 candidates whose scaled score is below yours, rounded to two decimals (rank r among N candidates: (N − r) ÷ N × 100).",
    where: "On the scorecard, section-wise and overall. IIMs apply their minimum percentiles to these figures.",
  },
];

const FIRST_72_HOURS: { when: string; text: string; to: string; label: string }[] = [
  { when: "Before it", text: "Re-check your raw score against the answer key, so the scorecard holds no surprises.", to: MBA_PATHS.answerKey, label: "CAT 2026 answer key" },
  { when: "Hour 0", text: "Download the scorecard PDF and note your overall and sectional percentiles and scaled scores.", to: "#download-scorecard", label: "How to download it" },
  { when: "Hours 1–6", text: "Check every IIM's minimum percentiles for your category, overall and section by section.", to: MBA_PATHS.iimCutoffs, label: "IIM cut-offs 2027" },
  { when: "Hours 1–6", text: "Put your percentiles, academics and work experience into each IIM's own shortlisting formula.", to: MBA_PATHS.callPredictor, label: "IIM call predictor" },
  { when: "Hours 6–24", text: "List the colleges whose published figures your percentile clears, IIMs and others.", to: percentilePath(90), label: "MBA colleges at 90 percentile" },
  { when: "Hours 6–24", text: "Still waiting on the result? Estimate your range from your raw score first.", to: MBA_PATHS.percentilePredictor, label: "CAT percentile predictor" },
  { when: "Hours 24–48", text: "Watch shortlist releases institute by institute, with links to each official notice.", to: MBA_PATHS.shortlists2027, label: "IIM shortlist tracker 2027" },
  { when: "Hours 24–72", text: "Start WAT, GD and PI preparation: your profile story, why MBA, current affairs.", to: "/mba-resources/how-to-prepare-for-gdpi-after-cat", label: "GD-PI preparation plan after CAT" },
  { when: "Hours 48–72", text: "Take a first mock interview and see where your answers are weak.", to: MBA_PATHS.mockInterview, label: "Free AI mock interview" },
];

function WhatsAppAlert() {
  return (
    <a
      href={whatsappMessageHref(ALERT_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#1fb457]"
    >
      <MessageCircle className="h-4 w-4" aria-hidden />
      Get result and shortlist alerts on WhatsApp
    </a>
  );
}

export default function Cat2026Result() {
  // Build day in the prerender and on first paint, the visitor's day after load: hydration-safe.
  const today = useToday();
  const jsonLd = [
    articleJsonLd({
      headline: H1,
      description: DESCRIPTION,
      path: PATH,
      datePublished: CAT_2026_RESULT_PUBLISHED,
      dateModified: CAT_2026_RESULT_UPDATED,
    }),
    faqJsonLd(FAQS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} type="article" jsonLd={jsonLd} />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow={RESULT_DECLARED_ON ? "CAT 2026 · result declared" : "CAT 2026 · result awaited"}
          title={H1}
          officialData={false}
          updated={formatDay(CAT_2026_RESULT_UPDATED)}
          leadHeading="Know your IIM chances the day the result is out"
          leadSubheading="Share your number and an MBA counsellor will call you after the result with the IIMs and other colleges to target, and how to prepare for interviews. Free, no login needed."
          answer={
            RESULT_DECLARED_ON ? (
              <p>
                The CAT 2026 result was declared on {formatDay(RESULT_DECLARED_ON)}. Download your scorecard from your login
                on iimcat.ac.in: it shows your scaled score and percentile for each section and overall, and stays available
                until {CAT_2026_SCORE_VALID_UNTIL}. IIMs now release interview shortlists on their own websites.
              </p>
            ) : (
              <p>
                The CAT 2026 result has not been declared yet. The CAT Centre says it is likely by the first week of January
                2027, with scorecards in your login on iimcat.ac.in. Response sheets and the provisional answer key came out
                on 3 December 2026 and objections closed on 10 December; the final answer key comes next.
              </p>
            )
          }
        >
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#check-percentile"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
            >
              Check which IIMs your percentile clears
            </a>
            <a
              href="#status"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
            >
              See the result timeline
            </a>
          </div>
        </Hero>

        <Container className="mt-8 space-y-12">
          <div>
            <PercentileQuickCheck />
            <p className="mt-3 px-1 text-[14px] leading-6 text-slate-600">
              Between 50 and 85?{" "}
              <Link to={MBA_PATHS.catPercentileOptions} className="font-semibold text-[#2F43F2] hover:underline">
                See the colleges and exams that fit your band
              </Link>
              .
            </p>
          </div>

          <Section
            id="status"
            title="CAT 2026 result status: what is done and what is awaited"
            lead={
              <p>
                Every step from the exam to the IIM shortlists, with its official date. Last checked against iimcat.ac.in and
                the IIMs&rsquo; admission policies on {formatDay(CAT_2026_RESULT_UPDATED)}.
              </p>
            }
          >
            <TableWrap caption="CAT 2026 result timeline and status">
              <thead>
                <tr>
                  <Th>Step</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {CAT_2026_TIMELINE.map((m) => (
                  <tr key={m.id}>
                    <Td className="font-semibold">
                      {m.label}
                      <span className="mt-1 block text-[12.5px] font-normal leading-5 text-slate-600">{m.detail}</span>
                      {m.link && (
                        <Link to={m.link.to} className="mt-1 block text-[12.5px] font-medium text-[#2F43F2] hover:underline">
                          {m.link.label}
                        </Link>
                      )}
                    </Td>
                    <Td className="text-[13.5px]">
                      {m.when}
                      <span className="mt-1 block">
                        <Cite source={m.source} prefix={m.verified ? "Source" : "Announced on"} />
                      </span>
                    </Td>
                    <Td>
                      <StatusBadge status={milestoneStatus(m, today)} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-500">
              The response sheet and objection dates are the CAT Centre&rsquo;s notices on iimcat.ac.in, which cannot be
              linked directly; confirm exact times in your candidate login. A date appears here only once the CAT Centre or
              the institute has published it.
            </p>
          </Section>

          <Section id="result-date" title="When will the CAT 2026 result be declared?">
            <div className="max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
              <p>
                The CAT 2026 Information Bulletin says the results are &ldquo;likely to be declared by the First week of
                January, 2027&rdquo;. No exact date has been announced. Scorecards &ldquo;will be made accessible on the CAT
                website&rdquo;, and candidates may also be told individually by SMS.
              </p>
              <p>
                For reference, past results came out before that outer limit: the CAT 2023 result was declared on 21
                December 2023, according to the CAT Centre&rsquo;s result media release. That is a past cycle, not a forecast
                for CAT 2026.
              </p>
              <p className="text-[13px] text-slate-500">
                <Cite source={CAT_2023_RESULT_RELEASE} />
              </p>
            </div>
          </Section>

          <Section id="download-scorecard" title="How to download the CAT 2026 scorecard">
            <ol className="grid max-w-4xl gap-3 sm:grid-cols-2">
              {[
                ["Go to iimcat.ac.in", "The CAT 2026 bulletin says scorecards will be made accessible on the CAT website. Use only the official site."],
                ["Log in", "Enter the CAT user ID and password you registered with. Forgotten password? Use the recovery option on the login page."],
                ["Open the scorecard", "Open the scorecard link in your candidate dashboard once the result is declared."],
                ["Save and print it", "Download the PDF, keep a copy in your email and print one for admission formalities."],
              ].map(([name, text], i) => (
                <li key={name} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#2F43F2]/10 text-[13px] font-semibold text-[#2F43F2]">
                    {i + 1}
                  </span>
                  <h3 className="mt-2 font-[Poppins] text-[15px] font-semibold">{name}</h3>
                  <p className="mt-1 text-[13.5px] leading-6 text-slate-600">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-500">
              Based on the CAT 2026 bulletin (scorecards on the CAT website) and the CAT 2023 result release (scorecards
              downloaded by logging in). The exact name of the link is confirmed only when the CAT 2026 result is out.
            </p>
          </Section>

          <Section
            id="scaled-score"
            title="Raw score, scaled score and percentile: what is the difference?"
            lead={
              <p>
                CAT 2026 ran in three sessions with different papers, so the CAT Centre does not rank candidates on raw
                marks. It scales each section&rsquo;s scores session by session, then works out percentiles across everyone.
              </p>
            }
          >
            <TableWrap caption="CAT raw score, scaled score and percentile compared">
              <thead>
                <tr>
                  <Th>Score</Th>
                  <Th>What it is</Th>
                  <Th>Where you see it</Th>
                </tr>
              </thead>
              <tbody>
                {SCORE_TYPES.map((s) => (
                  <tr key={s.name}>
                    <Td className="font-semibold">{s.name}</Td>
                    <Td className="text-[13.5px]">{s.what}</Td>
                    <Td className="text-[13.5px]">{s.where}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <div className="mt-4 max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
              <p>
                <strong className="font-semibold">How normalisation works, in plain words.</strong> For each section and each
                session, the CAT Centre takes two reference points: the session&rsquo;s average plus one standard deviation,
                and the average raw score of the session&rsquo;s top 0.1% of candidates. It then stretches every raw score in
                that session so these two points line up with the same two points for all candidates together. A strong
                performance in a harder session therefore lands where it would have in an easier one.
              </p>
              <p>
                Everyone is then ranked on scaled score; candidates with the same scaled score share a rank. Your percentile
                is (N − r) ÷ N × 100, where N is the number of candidates and r your rank, rounded to two decimals, so
                99.995 and above becomes 100.
              </p>
              <p className="text-[13px] text-slate-500">
                <Cite source={CAT_2026_SCALING} />
              </p>
            </div>
          </Section>

          <Section id="validity" title="How long is the CAT 2026 score valid?">
            <Card className="max-w-3xl">
              <p className="text-[14.5px] leading-7 text-slate-700">
                The CAT 2026 score is valid until <strong className="font-semibold">{CAT_2026_SCORE_VALID_UNTIL}</strong>, and
                the scorecard stays accessible on the CAT website until then. After that the CAT Centre does not take queries
                about issuing CAT 2026 scorecards, so download yours as soon as the result is out.
              </p>
              <p className="mt-2 text-[13px] text-slate-500">
                <Cite source={CAT_2026_TIMELINE.find((m) => m.id === "scorecard")!.source} />
              </p>
            </Card>
          </Section>

          <Section
            id="first-72-hours"
            title="What to do in the first 72 hours after the result"
            lead={<p>IIM shortlists follow within weeks. These steps put you ahead of the calls, not behind them.</p>}
          >
            <ol className="space-y-3">
              {FIRST_72_HOURS.map((s, i) => (
                <li key={s.to} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[14px] leading-6 text-slate-700">
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2F43F2]/10 text-[12px] font-semibold text-[#2F43F2]">
                      {i + 1}
                    </span>
                    <span className="mr-1.5 text-[12px] font-semibold uppercase tracking-wide text-slate-500">{s.when}</span>
                    {s.text}
                  </p>
                  {s.to.startsWith("#") ? (
                    <a href={s.to} className="shrink-0 text-[13.5px] font-semibold text-[#2F43F2] hover:underline">
                      {s.label} &rarr;
                    </a>
                  ) : (
                    <Link to={s.to} className="shrink-0 text-[13.5px] font-semibold text-[#2F43F2] hover:underline">
                      {s.label} &rarr;
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </Section>

          <Card className="border-[#2F43F2]/20 bg-[#F5F7FF]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <BellRing className="mt-1 h-5 w-5 shrink-0 text-[#2F43F2]" aria-hidden />
                <div>
                  <h2 className="font-[Poppins] text-[17px] font-semibold">Don&rsquo;t miss the result or a shortlist</h2>
                  <p className="mt-1 text-[14px] leading-6 text-slate-700">
                    Get a WhatsApp message when the CAT Centre posts the result and when IIMs release their interview
                    shortlists.
                  </p>
                </div>
              </div>
              <WhatsAppAlert />
            </div>
          </Card>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <SourcesList
            sources={CAT_2026_RESULT_SOURCES}
            intro={
              <>
                Dates and rules on this page come from these official documents, last checked on{" "}
                {formatDay(CAT_2026_RESULT_UPDATED)}. The CAT 2026 result is published only on{" "}
                <a href={CAT_EXAM.officialUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  iimcat.ac.in
                </a>
                .
              </>
            }
          />

          <MbaToolsNav current={PATH} />

          <RelatedMbaPages current={PATH} />

          <MbaConversion
            intent="CAT 2026 result enquiry"
            formId="cat_2026_result_page"
            heading="Plan your IIM calls and interviews after CAT 2026"
            subheading="An MBA counsellor will go through your percentile, academics and work experience, tell you which IIMs and other colleges to target, and help you prepare for WAT-PI. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
