import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Card,
  Cite,
  Container,
  FaqList,
  Hero,
  MbaConversion,
  MbaToolsNav,
  MinimumsCaveat,
  PageShell,
  RelatedMbaPages,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  ALL_COLLEGES,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  formatDay,
  isPublished,
  itemListJsonLd,
  joinNames,
  mbaCrumbs,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath } from "@/lib/mbaRoutes.mjs";
import { compositeFor } from "@/lib/iimCallPredictor";
import type { CompositePolicy } from "@/data/mbaSnapshotTypes";
import type { OfficialSource, Source } from "@/api/mba";
import {
  IIM_SHORTLISTS_PUBLISHED,
  IIM_SHORTLISTS_UPDATED,
  IIM_SHORTLIST_ROWS,
  OTHER_SHORTLIST_ROWS,
  SHORTLIST_STATUS_LABEL,
  shortlistFormat,
  type ShortlistRow,
  type ShortlistStatus,
} from "@/content/iimShortlists2027";
import { IIMA_POLICY_2027, IIM_INDORE_POLICY_2027 } from "@/content/cat2026Result";

const PATH = MBA_PATHS.shortlists2027;
const CRUMBS = mbaCrumbs({ name: "Colleges", to: MBA_PATHS.colleges }, { name: "IIM shortlists 2027" });
const TITLE = "IIM Shortlists 2027: Interview Call Tracker";
const H1 = "IIM Shortlists 2027: Interview Calls and Dates Tracker";
const DESCRIPTION =
  "Live tracker of IIM interview shortlists for 2027: status, official dates, WAT-PI format and admission policy link for all 21 IIMs plus FMS, MDI, IIFT.";
/** The guide on the common admission process; linked once its route is live. */
const CAP_GUIDE = "/mba-resources/iim-cap-2027";
const CURRENT_BATCH = "2027-29";

const collegeBySlug = new Map(ALL_COLLEGES.map((c) => [c.slug, c]));
const nameOf = (slug: string) => collegeBySlug.get(slug)?.shortName ?? slug;

const STATUS_STYLE: Record<ShortlistStatus, string> = {
  awaited: "bg-amber-50 text-amber-800 ring-amber-200",
  released: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  interviews: "bg-[#2F43F2]/10 text-[#2F43F2] ring-[#2F43F2]/30",
  final: "bg-slate-100 text-slate-700 ring-slate-200",
};

function StatusCell({ row }: { row: ShortlistRow }) {
  return (
    <>
      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ${STATUS_STYLE[row.status]}`}>
        {SHORTLIST_STATUS_LABEL[row.status]}
      </span>
      {row.notice && (
        <a
          href={row.notice.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[12.5px] font-medium text-[#2F43F2] hover:underline"
        >
          {row.notice.label}
          <ExternalLink className="ml-0.5 inline h-3 w-3 align-[-1px]" aria-hidden />
        </a>
      )}
      <span className="mt-1 block text-[11.5px] text-slate-500">Checked {formatDay(row.updatedOn)}</span>
    </>
  );
}

function WindowCell({ row }: { row: ShortlistRow }) {
  if (!row.window) return <span className="text-slate-500">Not announced</span>;
  return (
    <>
      {row.window.text}
      <span className="mt-1 block">
        <Cite source={row.window.source} />
      </span>
    </>
  );
}

function NameCell({ slug }: { slug: string }) {
  const to = collegePath(slug);
  return isPublished(to) ? (
    <Link to={to} className="text-[#2F43F2] hover:underline">
      {nameOf(slug)}
    </Link>
  ) : (
    <>{nameOf(slug)}</>
  );
}

const policies = IIM_SHORTLIST_ROWS.map((r) => compositeFor(r.slug)).filter((c): c is CompositePolicy => Boolean(c));
const CURRENT = policies.filter((c) => c.policyBatch === CURRENT_BATCH);
const byCommon = (prefix: string) => policies.filter((c) => c.commonProcess?.startsWith(prefix));
const CAP = byCommon("CAP");
const JAP = byCommon("JAP");
const names = (list: CompositePolicy[]) => joinNames(list.map((c) => c.shortName));

const FAQS: Faq[] = [
  {
    q: "When will IIMs release interview shortlists for 2027?",
    a: "After the CAT 2026 result, which the CAT Centre expects by the first week of January 2027. IIM Ahmedabad's 2027-29 policy says its shortlist will be out tentatively by the second week of January 2027, and IIM Indore's says shortlisted candidates will be informed in January 2027. Other IIMs have not published dates.",
  },
  {
    q: "How will I know if an IIM has shortlisted me?",
    a: "Each IIM publishes its own list and writes to shortlisted candidates. IIM Ahmedabad puts the list on its website and emails AWT and PI call letters; IIM Ahmedabad and IIM Indore both say they send no regret letters. Check the email you gave in your CAT application and each IIM's admissions page.",
  },
  {
    q: "Does clearing an IIM's minimum percentile mean I will get a call?",
    a: "No. The minimum percentiles only make you eligible for the shortlist. Each IIM then ranks eligible candidates on its own composite score, which can add Class 10, Class 12, graduation, work experience and diversity, and calls only as many as it needs.",
  },
  {
    q: "What are CAP and JAP in IIM admissions?",
    a: `They are common interview processes run jointly by several newer IIMs instead of separate interviews. In their 2026-28 policies, ${names(CAP)} used CAP 2026 and ${names(JAP)} used JAP 2026. Which IIMs take part in 2027 is confirmed only by their 2027-29 policies.`,
  },
  {
    q: "Are IIM interviews online or in person?",
    a: "It depends on the IIM. IIM Ahmedabad's 2027-29 policy holds AWT and PI in Ahmedabad, Bengaluru, Hyderabad, Kolkata, Mumbai and New Delhi. IIM Indore's says interviews may be offline in seven cities or online, depending on the situation. Your call letter states the mode and city.",
  },
  {
    q: "How often is this IIM shortlist tracker updated?",
    a: "Every day through shortlist season, from the CAT 2026 result until interviews finish. Each row shows the day it was last checked, and a status changes only when the institute's own website or notice confirms it.",
  },
];

export default function IimShortlists2027() {
  const released = IIM_SHORTLIST_ROWS.filter((r) => r.status !== "awaited");
  const allRows = [...IIM_SHORTLIST_ROWS, ...OTHER_SHORTLIST_ROWS];
  const jsonLd = [
    articleJsonLd({
      headline: H1,
      description: DESCRIPTION,
      path: PATH,
      datePublished: IIM_SHORTLISTS_PUBLISHED,
      dateModified: IIM_SHORTLISTS_UPDATED,
    }),
    itemListJsonLd(
      "IIM and top MBA interview shortlist status 2027",
      allRows.map((r) => ({ name: nameOf(r.slug), path: isPublished(collegePath(r.slug)) ? collegePath(r.slug) : null })),
    ),
    faqJsonLd(FAQS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];
  const sources: (OfficialSource | Source)[] = [
    IIMA_POLICY_2027,
    IIM_INDORE_POLICY_2027,
    ...policies.map((c) => c.source),
    ...OTHER_SHORTLIST_ROWS.flatMap((r) => [r.window?.source, collegeBySlug.get(r.slug)?.selectionSource].filter((s): s is Source => Boolean(s))),
  ];

  return (
    <>
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={PATH} type="article" jsonLd={jsonLd} />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="IIM admissions 2027 · updated daily"
          title={H1}
          officialData={false}
          updated={formatDay(IIM_SHORTLISTS_UPDATED)}
          leadHeading="Find out which IIM calls you can expect"
          leadSubheading="Share your number and an MBA counsellor will call you with the IIMs and other colleges likely to shortlist you, and how to prepare for WAT-PI. Free, no login needed."
          answer={
            released.length === 0 ? (
              <p>
                No IIM has released its 2027 interview shortlist yet: shortlists follow the CAT 2026 result, expected by the
                first week of January 2027. IIM Ahmedabad plans its list tentatively by the second week of January and IIM
                Indore in January. The table tracks all {IIM_SHORTLIST_ROWS.length} IIMs, with each official link.
              </p>
            ) : (
              <p>
                {released.length} of {IIM_SHORTLIST_ROWS.length} IIMs have released their 2027 interview shortlists so far:{" "}
                {joinNames(released.map((r) => nameOf(r.slug)))}. The rest are awaited. The table shows every IIM&rsquo;s status,
                interview format and official link, checked {formatDay(IIM_SHORTLISTS_UPDATED)}.
              </p>
            )
          }
        />

        <Container className="mt-8 space-y-12">
          <Section
            id="tracker"
            title="IIM shortlist status 2027: all 21 IIMs"
            lead={
              <p>
                Status, any timing the IIM itself has published, what the shortlist calls you to, and the official admission
                policy. {CURRENT.length} IIMs had published their 2027-29 policy when we last checked; for the rest, last
                cycle&rsquo;s format is shown and labelled.
              </p>
            }
          >
            <TableWrap caption="IIM interview shortlist status and selection process, 2027 intake">
              <thead>
                <tr>
                  <Th>IIM</Th>
                  <Th>Shortlist status</Th>
                  <Th>Expected window</Th>
                  <Th>Shortlist is for</Th>
                  <Th>Official policy</Th>
                </tr>
              </thead>
              <tbody>
                {IIM_SHORTLIST_ROWS.map((row) => {
                  const c = compositeFor(row.slug);
                  const current = c?.policyBatch === CURRENT_BATCH;
                  return (
                    <tr key={row.slug}>
                      <Td className="font-semibold">
                        <NameCell slug={row.slug} />
                      </Td>
                      <Td>
                        <StatusCell row={row} />
                      </Td>
                      <Td className="text-[13px]">
                        <WindowCell row={row} />
                      </Td>
                      <Td className="text-[13px]">
                        {!c ? (
                          "Policy not yet published"
                        ) : current ? (
                          shortlistFormat(c)
                        ) : (
                          <>
                            <span className="font-medium text-slate-700">2027-29 policy not yet published</span>
                            <span className="mt-1 block text-[12px] text-slate-500">
                              {c.policyBatch} policy: {shortlistFormat(c)}
                            </span>
                          </>
                        )}
                      </Td>
                      <Td className="text-[12.5px]">
                        {c ? (
                          <a
                            href={c.source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-600 underline decoration-dotted underline-offset-2 hover:text-[#2F43F2]"
                          >
                            {c.policyBatch} admission policy
                          </a>
                        ) : (
                          "—"
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-500">
              A status changes only when the institute&rsquo;s own website or notice confirms it, and a window appears only
              when the institute has published it. Always confirm in your email and on the IIM&rsquo;s admissions page.
            </p>
          </Section>

          <Section
            id="other-institutes"
            title="FMS, MDI, SPJIMR and IIFT: shortlist status 2027"
            lead={<p>Top non-IIM institutes that admit on CAT 2026, from their own 2027-29 admission documents.</p>}
          >
            <TableWrap caption="Non-IIM CAT institutes: interview shortlist status, 2027 intake">
              <thead>
                <tr>
                  <Th>Institute</Th>
                  <Th>Shortlist status</Th>
                  <Th>Expected window</Th>
                  <Th>Selection process</Th>
                  <Th>Official source</Th>
                </tr>
              </thead>
              <tbody>
                {OTHER_SHORTLIST_ROWS.map((row) => {
                  const src = collegeBySlug.get(row.slug)?.selectionSource;
                  return (
                    <tr key={row.slug}>
                      <Td className="font-semibold">
                        <NameCell slug={row.slug} />
                      </Td>
                      <Td>
                        <StatusCell row={row} />
                      </Td>
                      <Td className="text-[13px]">
                        <WindowCell row={row} />
                      </Td>
                      <Td className="text-[13px]">{row.process}</Td>
                      <Td className="text-[12.5px]">
                        {src?.url ? (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-600 underline decoration-dotted underline-offset-2 hover:text-[#2F43F2]"
                          >
                            2027-29 admission document
                          </a>
                        ) : (
                          "—"
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
          </Section>

          <Section id="how-shortlists-work" title="How do IIM shortlists work?">
            <ol className="grid gap-3 md:grid-cols-3">
              {[
                ["Minimum percentiles", "Each IIM first checks your overall and sectional CAT percentiles against its minimums for your category."],
                ["Composite score", "Eligible candidates are ranked on the IIM's own formula: CAT alone at some IIMs; CAT plus academics, work experience and diversity at most."],
                ["Calls go out", "The IIM publishes its list and emails call letters for WAT, GD or PI. IIM Ahmedabad and IIM Indore, for example, send no regret letters."],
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
            <div className="mt-4">
              <MinimumsCaveat />
            </div>
            <p className="mt-4 max-w-3xl text-[14.5px] leading-7 text-slate-700">
              Every IIM&rsquo;s weights are compared in{" "}
              <Link to={MBA_PATHS.shortlistingCriteria} className="font-medium text-[#2F43F2] underline">
                IIM shortlisting criteria
              </Link>
              , the minimums are in the{" "}
              <Link to={MBA_PATHS.iimCutoffs} className="font-medium text-[#2F43F2] underline">
                IIM cut-offs table
              </Link>
              , and the{" "}
              <Link to={MBA_PATHS.callPredictor} className="font-medium text-[#2F43F2] underline">
                IIM call predictor
              </Link>{" "}
              works out your own composite score at each IIM.
            </p>
          </Section>

          <Section id="cap" title="CAP and JAP: the common interview rounds">
            <Card className="max-w-3xl">
              <p className="text-[14.5px] leading-7 text-slate-700">
                Some newer IIMs do not hold separate interviews but shortlist and interview through a common process. In their
                2026-28 admission policies, {names(CAP)} took part in the Common Admission Process (CAP 2026), and {names(JAP)}{" "}
                in a Joint Admission Process (JAP 2026).
                Which IIMs join the 2027 rounds is known only once each publishes its 2027-29 policy.{" "}
                {isPublished(CAP_GUIDE) ? (
                  <Link to={CAP_GUIDE} className="font-medium text-[#2F43F2] underline">
                    How IIM CAP 2027 works
                  </Link>
                ) : (
                  <span>Our guide to IIM CAP 2027 follows soon.</span>
                )}
              </p>
            </Card>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <SourcesList
            sources={sources}
            intro={<>Each institute&rsquo;s own admission policy or admissions page, last checked on {formatDay(IIM_SHORTLISTS_UPDATED)}.</>}
          />

          <MbaToolsNav current={PATH} />

          <RelatedMbaPages current={PATH} />

          <MbaConversion
            intent="IIM shortlists 2027 enquiry"
            formId="iim_shortlists_2027_page"
            heading="Got a call, or waiting for one?"
            subheading="An MBA counsellor will help you judge your chances at each IIM, plan applications to other colleges and prepare for WAT-PI. Free call, no login needed. We guide; admission decisions are always the institute's."
          />
        </Container>
      </PageShell>
    </>
  );
}
