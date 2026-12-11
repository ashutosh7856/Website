import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Cite,
  Container,
  FaqList,
  Hero,
  LinkCards,
  LinkChips,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  Section,
  SourcesList,
  type LinkItem,
} from "@/components/mba-public/MbaPublicUi";
import type { OfficialSource } from "@/api/mba";
import {
  CUTOFF_KIND_LABEL,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  formatDay,
  formatInr,
  isPublished,
  itemListJsonLd,
  joinNames,
  mbaCrumbs,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS, cityPath, examPath, freeMockPath, percentilePath } from "@/lib/mbaRoutes.mjs";
import { XAT_ANSWER_KEY_PATH } from "@/lib/xatRoutes.mjs";
import { useToday } from "@/lib/clientReady";
import { CAT_2026_SCORE_VALID_UNTIL } from "@/content/cat2026Result";
import {
  CAT_OPTION_BANDS,
  bandOptionRows,
  bandPercentileLinks,
  belowFiftyRows,
  iimsClearedAt,
  lowestIimFigure,
  otherExamRows,
  type OptionRow,
  type OtherExamRow,
} from "@/lib/catPercentileOptions";

const PATH = MBA_PATHS.catPercentileOptions;
/** When this page's copy last changed (each figure carries its own verified date). */
const UPDATED = "2026-12-11";
const TITLE = "MBA Colleges for 50–85 Percentile in CAT";
const H1 = "CAT Percentile Between 50 and 85: Colleges and Your Options";
const DESCRIPTION =
  "CAT percentile between 50 and 85? Colleges whose official CAT figure is in your band, other exams still ahead, state and PGDM routes, and when to retake.";
const CRUMBS = mbaCrumbs({ name: "Resources", to: MBA_PATHS.resources }, { name: "CAT 50 to 85 percentile" });

const BANDS = CAT_OPTION_BANDS.map((band) => ({ band, rows: bandOptionRows(band), pages: bandPercentileLinks(band) }));
const ALL_ROWS = BANDS.flatMap((b) => b.rows);
const BELOW_FIFTY = belowFiftyRows();
const plainName = (name: string) => name.replace(/ \(.*\)$/, "");
const institutes = (rows: OptionRow[]) => [...new Set(rows.map((r) => plainName(r.name)))];
const INSTITUTE_COUNT = institutes(ALL_ROWS).length;
const TOP_IIMS = institutes(ALL_ROWS.filter((r) => r.isIim));
const LOWEST_IIM = lowestIimFigure();
const AT_OR_BELOW = (p: number) => institutes([...ALL_ROWS, ...BELOW_FIFTY].filter((r) => r.figure <= p));

const STATUS_LABEL: Record<OtherExamRow["status"], string> = {
  open: "Registration open",
  "registered-only": "If you registered",
  "next-cycle": "Next cycle ahead",
  past: "Done for this cycle",
};
const STATUS_TONE: Record<OtherExamRow["status"], string> = {
  open: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "registered-only": "bg-amber-50 text-amber-800 ring-amber-200",
  "next-cycle": "bg-[#2F43F2]/[0.06] text-[#2335d0] ring-[#2F43F2]/20",
  past: "bg-slate-100 text-slate-600 ring-slate-200",
};

const link = "font-semibold text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]";

function OptionList({ rows, label }: { rows: OptionRow[]; label: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {rows.map((r) => (
        <li key={r.key} className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            {r.to ? (
              <Link
                to={r.to}
                className="-my-2.5 inline-block py-2.5 font-[Poppins] text-[16px] font-semibold leading-6 text-[#0E1629] hover:text-[#2F43F2]"
              >
                {r.name}
              </Link>
            ) : (
              <span className="font-[Poppins] text-[16px] font-semibold leading-6 text-[#0E1629]">{r.name}</span>
            )}
            <p className="mt-1 text-[14px] leading-6 text-slate-600">{r.programme}</p>
            <p className="mt-1 text-[13.5px] leading-6 text-slate-600">
              {CUTOFF_KIND_LABEL[r.kind]} · Batch {r.batch}
              {r.fee !== null && <> · Total fee {formatInr(r.fee)}</>}
            </p>
            <p className="mt-0.5">
              <Cite source={r.source} />
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="block font-[Poppins] text-[24px] font-semibold leading-none tabular-nums text-[#0E1629]">{r.figure}</span>
            <span className="mt-1 block text-[12px] text-slate-500">percentile</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ExamList({ rows }: { rows: OtherExamRow[] }) {
  return (
    <ul aria-label="Other MBA entrance exams" className="grid gap-3 sm:grid-cols-2">
      {rows.map((e) => {
        const mock = freeMockPath(e.id);
        const links: LinkItem[] = [
          { to: examPath(e.id), label: `${e.short} exam guide` },
          ...(isPublished(mock) ? [{ to: mock, label: `Free ${e.short} mock test` }] : []),
          ...(e.id === "xat" ? [{ to: XAT_ANSWER_KEY_PATH, label: "XAT 2027 answer key" }] : []),
        ];
        return (
          <li key={e.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">{e.short}</h3>
              <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ${STATUS_TONE[e.status]}`}>{STATUS_LABEL[e.status]}</span>
            </div>
            {e.exam && <p className="mt-2 text-[15px] leading-6 text-slate-800">Exam: {e.exam}</p>}
            <p className="mt-1 text-[14px] leading-6 text-slate-600">{e.note}</p>
            <div className="mt-auto flex flex-wrap gap-x-4 pt-3">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#2F43F2] hover:underline">
                  {l.label}
                </Link>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function buildFaqs(): Faq[] {
  const at60 = AT_OR_BELOW(60);
  const at70 = AT_OR_BELOW(70);
  const reserved70 = (["EWS", "NC-OBC", "SC", "ST"] as const)
    .map((c) => ({ c, n: iimsClearedAt(70, c).length }))
    .filter((x) => x.n > 0);
  const iims80 = iimsClearedAt(80, "General");
  return [
    {
      q: "Is 80 percentile good in CAT?",
      a: `An 80 percentile means you scored higher than about 80% of candidates. In our verified data, ${AT_OR_BELOW(80).length} institutes publish a General-category overall CAT figure at or below 80. ${
        iims80.length
          ? `It clears the published IIM minimum at ${joinNames(iims80)}.`
          : `No IIM's published General minimum is at or below 80${LOWEST_IIM ? `; the lowest is ${plainName(LOWEST_IIM.name)} at ${LOWEST_IIM.figure} (batch ${LOWEST_IIM.batch})` : ""}.`
      } Reserved-category minimums are lower, and other exams open more colleges.`,
    },
    {
      q: "Which MBA colleges can I get with 60 percentile in CAT?",
      a: at60.length
        ? `In our verified data, these institutes publish a General overall CAT figure at or below 60: ${joinNames(at60)}. Clearing a published figure makes you eligible to be considered; sectional minimums, academics and the interview still decide. Maharashtra's CAP counselling also ranks CAT percentiles, and CMAT and MAH-MBA/MMS CET add more colleges.`
        : "None of the institutes in our verified data publishes a General overall CAT figure at or below 60. Other exams and state counselling open more colleges.",
    },
    {
      q: "Can I get an IIM with 70 percentile in CAT?",
      a: `${
        iimsClearedAt(70, "General").length
          ? `In the General category, 70 clears the published minimum at ${joinNames(iimsClearedAt(70, "General"))}.`
          : "Not in the General category: no IIM publishes a General overall minimum at or below 70 in our data."
      }${
        reserved70.length
          ? ` Reserved-category minimums are lower: at 70, ${joinNames(
              reserved70.map((x) => `an ${x.c} candidate clears the published minimum at ${x.n} IIM${x.n === 1 ? "" : "s"}`),
            )}.`
          : ""
      } ${
        at70.length ? `Other institutes with a published figure at or below 70: ${joinNames(at70.slice(0, 8))}.` : ""
      }`.trim(),
    },
    {
      q: "Should I retake CAT in 2027?",
      a: `Consider it if the colleges you would actually join publish figures above your percentile, or a single section held you back, and you can give the preparation a year. Your CAT 2026 score stays valid until ${CAT_2026_SCORE_VALID_UNTIL}, so apply to the colleges it clears this season and decide after you see their offers.`,
    },
    {
      q: "What should I do first if my CAT percentile is between 50 and 85?",
      a: "Check your sectional percentiles and category against the colleges on this page, shortlist the ones you would join, and apply on time. Then add the exams still ahead of you, look at state counselling and PGDM programmes, and compare fees with placements before you commit.",
    },
  ];
}

export default function CatPercentileOptions() {
  const today = useToday();
  const exams = otherExamRows(today);
  const faqs = buildFaqs();
  const low = ALL_ROWS.length ? Math.min(...ALL_ROWS.map((r) => r.figure)) : null;

  const sources: OfficialSource[] = [
    ...ALL_ROWS.map((r) => r.source),
    ...ALL_ROWS.flatMap((r) => (r.feeSource ? [r.feeSource] : [])),
    ...BELOW_FIFTY.map((r) => r.source),
    ...exams.flatMap((e) => (e.source ? [e.source] : [])),
  ];

  const stateLinks: LinkItem[] = [
    { to: examPath("mah-mba-cet"), label: "MAH-MBA/MMS CET and CAP" },
    { to: cityPath("mumbai"), label: "MBA colleges in Mumbai" },
    { to: cityPath("pune"), label: "MBA colleges in Pune" },
    { to: "/mba-without-cat", label: "MBA without CAT: other routes" },
    { to: "/mba-resources/mba-vs-pgdm", label: "MBA vs PGDM" },
  ].filter((l) => isPublished(l.to));

  const retakeLinks: LinkItem[] = [
    { to: MBA_PATHS.freeMocks, label: "Free CAT mock tests" },
    { to: "/mba-resources/cat-preparation-strategy", label: "CAT preparation strategy" },
    { to: "/mba-resources/cat-preparation-for-working-professionals", label: "CAT prep while working" },
    { to: MBA_PATHS.pyqPapers, label: "CAT previous year papers" },
  ].filter((l) => isPublished(l.to));

  const roiCards: LinkItem[] = [
    { to: MBA_PATHS.roiCalculator, label: "MBA fees and ROI calculator", detail: "Total cost, EMI and payback for a college you are weighing" },
    { to: MBA_PATHS.compare, label: "Compare MBA colleges", detail: "Fees, placements and cut-offs side by side" },
    { to: MBA_PATHS.fees, label: "MBA fees compared", detail: "From each institute's own fee document" },
  ].filter((l) => isPublished(l.to));

  const answer = (
    <>
      <p>
        By definition, about one in three CAT takers scores between the 50th and the 85th percentile, and there are real
        options here. In our verified data,{" "}
        {INSTITUTE_COUNT} institutes publish a General-category overall CAT figure in this range
        {low !== null ? `, from ${low} up to 85` : ""}
        {TOP_IIMS.length
          ? `, with ${TOP_IIMS.length > 3 ? `${TOP_IIMS.slice(0, 3).join(", ")} and ${TOP_IIMS.length - 3} other IIM${TOP_IIMS.length - 3 === 1 ? "" : "s"}` : joinNames(TOP_IIMS)} at the top end`
          : ""}
        . A
        published figure makes you eligible to be considered; it is not a call.
      </p>
      <p className="mt-3">
        Other exams, Maharashtra&rsquo;s CAP counselling and PGDM programmes widen the list. Below are the colleges band by
        band, the exams still ahead, and when a CAT 2027 retake is worth it.
      </p>
    </>
  );

  return (
    <>
      <PageSEO
        title={TITLE}
        description={DESCRIPTION}
        canonical={PATH}
        type="article"
        jsonLd={[
          articleJsonLd({ headline: H1, description: DESCRIPTION, path: PATH, dateModified: UPDATED, datePublished: UPDATED }),
          breadcrumbJsonLd(CRUMBS, PATH),
          itemListJsonLd(
            "Programmes with a published General overall CAT figure between 50 and 85",
            ALL_ROWS.map((r) => ({ name: r.name, path: r.to })),
          ),
          faqJsonLd(faqs),
        ]}
      />
      <PageShell>
        <Hero crumbs={CRUMBS} eyebrow="After the CAT result" title={H1} answer={answer} updated={formatDay(UPDATED)}>
          <nav aria-label="Jump to your percentile band" className="mt-6">
            <p className="text-[14px] font-medium text-slate-600">Jump to your band</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {BANDS.map(({ band }) => (
                <li key={band.id}>
                  <a
                    href={`#band-${band.id}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-4 text-[15px] font-semibold text-slate-800 hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
                  >
                    {band.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#other-exams"
                  className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-[15px] font-semibold text-[#2F43F2] hover:underline"
                >
                  Other exams
                </a>
              </li>
            </ul>
          </nav>
        </Hero>

        <Container className="mt-8 space-y-12 text-[16px]">
          <p className="max-w-3xl text-[15px] leading-7 text-slate-700">
            Every figure below is the institute&rsquo;s own published number for the General category (non-PwD), with the
            batch it applies to. Where the institute publishes sectional minimums, you need those too. Reserved-category
            figures are lower: see the{" "}
            <Link to={MBA_PATHS.iimCutoffs} className={link}>
              IIM cut-offs by category
            </Link>{" "}
            or check yourself in the{" "}
            <Link to={MBA_PATHS.predictor} className={link}>
              CAT college predictor
            </Link>
            .
          </p>

          {BANDS.map(({ band, rows, pages }) => (
            <Section
              key={band.id}
              id={`band-${band.id}`}
              title={`Which colleges publish a CAT figure between ${band.from} and ${band.to}?`}
              lead={
                band.inclusiveTo && rows.some((r) => r.isIim) ? (
                  <p className="text-[16px]">
                    Several IIMs publish 85 as the minimum to apply. That makes you eligible to be considered; institutes say
                    the percentile at which calls go out is usually higher, so treat these as a stretch and keep the rest of
                    your list strong.
                  </p>
                ) : undefined
              }
            >
              {rows.length ? (
                <OptionList rows={rows} label={`Colleges with a published CAT figure from ${band.label}`} />
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-[15px] leading-7 text-slate-600">
                  None of the institutes we hold official figures for publishes a General overall CAT figure in this band.
                  The colleges in the bands below it are open to you, and so are the other exams further down this page.
                </p>
              )}
              {pages.length > 0 && (
                <p className="mt-3 text-[15px] leading-7 text-slate-700">
                  Full list with sectional figures:{" "}
                  {pages.map((p, i) => (
                    <span key={p}>
                      {i > 0 && " and "}
                      <Link to={percentilePath(p)} className={link}>
                        MBA colleges at {p} percentile
                      </Link>
                    </span>
                  ))}
                  .
                </p>
              )}
            </Section>
          ))}

          {BELOW_FIFTY.length > 0 && (
            <Section
              id="below-50"
              title="Which colleges publish a figure below 50?"
              lead={<p className="text-[16px]">Anyone between 50 and 85 clears these published figures too.</p>}
            >
              <OptionList rows={BELOW_FIFTY} label="Colleges with a published CAT figure below 50" />
            </Section>
          )}

          <Section id="other-exams" title="Which other MBA exams are still ahead of you?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Many good colleges admit through exams other than CAT. Where each one stands, from the exam body&rsquo;s own
                notice:
              </p>
            </div>
            <div className="mt-4">
              <ExamList rows={exams} />
            </div>
          </Section>

          <Section id="state-and-pgdm" title="What about state counselling and PGDM colleges?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                <strong className="font-semibold text-[#0E1629]">Maharashtra CAP.</strong> MBA and MMS seats in Maharashtra,
                including Mumbai and Pune colleges, are filled through the State CET Cell&rsquo;s Centralized Admission
                Process. Its merit list is based on the percentile in MAH-MBA/MMS CET, CAT or CMAT, so your CAT 2026
                percentile can count there. Seats are split into Home University, Other Than Home University and State Level
                seats; check the CAP notice for your eligibility.
              </p>
              <p>
                <strong className="font-semibold text-[#0E1629]">CMAT.</strong> NTA says the CMAT score is accepted by all
                AICTE-approved institutions, university departments and affiliated colleges, each of which sets its own
                cut-off.
              </p>
              <p>
                <strong className="font-semibold text-[#0E1629]">PGDM programmes.</strong> AICTE-approved PGDM institutes
                run their own admissions, often on a CAT, XAT, CMAT or MAT score plus their own interview. Check each
                programme&rsquo;s approval and its placement report on its own website, and pay fees only to the
                institute&rsquo;s official account.
              </p>
            </div>
            <div className="mt-4">
              <LinkChips label="State counselling and PGDM" items={stateLinks} />
            </div>
          </Section>

          <Section id="retake" title="When does retaking CAT in 2027 make sense?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Your CAT 2026 score stays valid until {CAT_2026_SCORE_VALID_UNTIL}. A retake is worth it when:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>the colleges you would actually join publish figures above your percentile, and the ones you clear are not ones you would join;</li>
                <li>one section pulled you below a sectional minimum while your other two were strong;</li>
                <li>you can give the preparation steady time for most of a year.</li>
              </ul>
              <p>
                It is usually better to apply this season as well: see which calls and offers you get, then decide. Work
                experience gained in the meantime is weighed in many IIMs&rsquo; shortlisting formulas.
              </p>
            </div>
            <div className="mt-4">
              <LinkChips label="Preparing for CAT 2027" items={retakeLinks} />
            </div>
          </Section>

          <Section id="roi" title="How do you know if a college is worth its fee?">
            <div className="max-w-3xl space-y-3 text-[16px] leading-7 text-slate-700">
              <p>
                Put the total fee next to the median salary from the institute&rsquo;s own placement report, and work out
                how long the loan would take to repay. Two colleges with similar cut-offs can differ a lot on both.
              </p>
            </div>
            <div className="mt-4">
              <LinkCards label="Fees and return on investment" items={roiCards} />
            </div>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Section>

          <SourcesList sources={sources} />

          <aside
            aria-label="Check your exact percentile"
            className="flex max-w-3xl flex-col gap-3 rounded-2xl border border-[#2F43F2]/25 bg-[#2F43F2]/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-[15px] leading-6 text-slate-700">
              <span className="block font-[Poppins] text-[16px] font-semibold text-[#0E1629]">Have your sectional percentiles?</span>
              See every IIM&rsquo;s overall and sectional minimums against your scorecard.
            </p>
            <Link
              to={MBA_PATHS.predictor}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-4 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
            >
              CAT college predictor <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
            </Link>
          </aside>

          <MbaToolsNav current={PATH} />

          <MbaConversion
            intent="CAT 50 to 85 percentile options"
            formId="mba_cat_50_85_guide"
            exam="CAT"
            subheading="An MBA counsellor will go through your percentile, sectional scores and profile, and help you build a list of colleges and exams that fits. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
