import type { ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Cite,
  Container,
  FaqList,
  Hero,
  LinkChips,
  MbaConversion,
  PageShell,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  BandLink,
  CollegeTabNav,
  CutoffMinimums,
  PeerTable,
  ProgramFacts,
  PublishedCutoffTable,
  ExamCutoffTable,
  SelectionSteps,
  type PeerRow,
} from "@/components/mba-public/CollegeSections";
import { LeadHooks } from "@/components/mba-public/LeadHooks";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import type { OfficialSource } from "@/api/mba";
import type { MbaCollege } from "@/data/mbaSnapshotTypes";
import {
  ALL_COLLEGES,
  LAST_VERIFIED,
  LAST_VERIFIED_ISO,
  articleJsonLd,
  breadcrumbJsonLd,
  describeMinimum,
  faqJsonLd,
  flagship,
  formatDuration,
  formatInr,
  formatLakh,
  getInstitute,
  institutePath,
  isPublished,
  mbaCrumbs,
  programsWithCutoffs,
  thresholdRows,
  type Faq,
  isCombinedIntake,
} from "@/lib/mbaPublic";
import { buildFaqs, dayOrMonth, examShort, listJoin, officialBrochure, programmeLabel, publishedCatCutoffs } from "@/lib/mbaCollegeText";
import { usePartner } from "@/lib/partnerLinks";
import { applicationsClosed } from "@/lib/partnerApply";
import { COLLEGE_TABS, MBA_PATHS, citySlugFor, collegeTabPath, examPath } from "@/lib/mbaRoutes.mjs";

/**
 * A college's tab pages: /mba-colleges/<slug>/fees, /cutoff, /placements and
 * /admission. Each answers the one question students search the college for,
 * from the same official, sourced data as the profile page, and adds what the
 * profile does not: how the college compares with its peers. A tab is
 * published only when the data answers it (collegeTabsFor in mbaRoutes.mjs).
 */

type Tab = "fees" | "cutoff" | "placements" | "admission";

const TAB_LABEL: Record<Tab, string> = Object.fromEntries(COLLEGE_TABS.map((t) => [t.id, t.label])) as Record<Tab, string>;

/** The longest title that fits a results page (≤ 47 characters + " | ProCounsel"). */
/** The exam name students type in a cut-off search ("jbims cutoff mah cet"). */
const pct2 = (v: number) => v.toFixed(2).replace(/\.?0+$/, "");
const searchExam = (id: string) => (id === "mah-mba-cet" ? "MAH-CET" : examShort(id));

const fit = (options: string[]) => options.find((t) => t.length <= 47) ?? options[options.length - 1];

// ── Peers ───────────────────────────────────────────────────────────────────

/**
 * The college among up to eight peers with the figure: other IIMs for an IIM;
 * otherwise colleges in the same city, topped up with the closest figures.
 */
function peersBy(inst: MbaCollege, tab: Tab, valueOf: (c: MbaCollege) => number | null, detailOf: (c: MbaCollege) => string | null): PeerRow[] {
  const withValue = ALL_COLLEGES.filter((c) => valueOf(c) !== null);
  const mine = valueOf(inst);
  if (mine === null) return [];
  let pool =
    inst.group === "IIM"
      ? withValue.filter((c) => c.group === "IIM")
      : withValue.filter((c) => c.slug === inst.slug || (citySlugFor(c.city) !== null && citySlugFor(c.city) === citySlugFor(inst.city)));
  if (pool.length < 5) {
    const extra = withValue
      .filter((c) => !pool.includes(c) && c.group !== "IIM")
      .sort((a, b) => Math.abs(valueOf(a)! - mine) - Math.abs(valueOf(b)! - mine))
      .slice(0, 5 - pool.length);
    pool = [...pool, ...extra];
  }
  if (!pool.some((c) => c.slug === inst.slug)) pool.push(inst);
  const sorted = pool.sort((a, b) => valueOf(b)! - valueOf(a)!);
  // Keep the college in view: at most eight rows around it.
  const at = sorted.findIndex((c) => c.slug === inst.slug);
  const start = Math.max(0, Math.min(at - 3, sorted.length - 8));
  return sorted.slice(start, start + 8).map((c) => ({
    slug: c.slug,
    name: c.shortName,
    value: valueOf(c)!,
    detail: detailOf(c),
    to: isPublished(collegeTabPath(c.slug, tab)) ? collegeTabPath(c.slug, tab) : institutePath(c.slug),
  }));
}

const flagshipFee = (c: MbaCollege) => flagship(c)?.feeTotal ?? null;
const flagshipSalary = (c: MbaCollege) => {
  const p = c.programs.find((x) => x.medianSalary !== null);
  return p?.medianSalary ?? null;
};

// ── Layout ──────────────────────────────────────────────────────────────────

function TabLayout({
  inst,
  tab,
  h1,
  seoTitle,
  description,
  answer,
  faqs,
  sources,
  children,
}: {
  inst: MbaCollege;
  tab: Tab;
  h1: string;
  seoTitle: string;
  description: string;
  answer: ReactNode;
  faqs: Faq[];
  sources: OfficialSource[];
  children: ReactNode;
}) {
  const path = collegeTabPath(inst.slug, tab);
  const crumbs = mbaCrumbs(
    { name: "MBA colleges", to: MBA_PATHS.colleges },
    { name: inst.shortName, to: institutePath(inst.slug) },
    { name: TAB_LABEL[tab] },
  );
  const acceptsCat = inst.acceptedExams.includes("cat");
  return (
    <>
      <PageSEO
        title={seoTitle}
        description={description.length > 155 ? `${description.slice(0, 152)}…` : description}
        canonical={path}
        jsonLd={[
          articleJsonLd({ headline: h1, description, path, dateModified: LAST_VERIFIED_ISO }),
          breadcrumbJsonLd(crumbs, path),
          ...(faqs.length ? [faqJsonLd(faqs)] : []),
        ]}
      />
      <PageShell>
        <CollegeTabNav inst={inst} active={tab} />
        <Hero
          crumbs={crumbs}
          eyebrow={[inst.city, inst.state].filter(Boolean).join(", ") || inst.name}
          title={h1}
          answer={answer}
          leadExam={acceptsCat ? "CAT" : (inst.acceptedExams[0] ? examShort(inst.acceptedExams[0]) : "CAT")}
          leadHeading={`Get help with ${inst.shortName}`}
          leadSubheading="A ProCounsel MBA counsellor will call you back about your chances, fees and the application. Free, no login needed."
        >
          <div className="mt-5">
            <LeadHooks
              name={inst.shortName}
              kind="college"
              slug={inst.slug}
              exam={acceptsCat ? "CAT" : undefined}
              brochure={officialBrochure(inst.sources)}
            />
          </div>
        </Hero>

        <Container className="mt-8 space-y-12">
          {children}

          {faqs.length > 0 && (
            <Section id="faq" title="Frequently asked questions">
              <FaqList faqs={faqs} />
            </Section>
          )}

          <SourcesList
            sources={sources}
            intro={<>Official documents used on this page, all checked on {LAST_VERIFIED}. Every figure links to its source.</>}
          />

          <Section id="more" title={`More about ${inst.shortName}`}>
            <LinkChips
              label={`More about ${inst.shortName}`}
              items={[
                { to: institutePath(inst.slug), label: `${inst.shortName} overview` },
                ...COLLEGE_TABS.filter((t) => t.id !== tab && isPublished(collegeTabPath(inst.slug, t.id))).map((t) => ({
                  to: collegeTabPath(inst.slug, t.id),
                  label: `${inst.shortName} ${t.label.toLowerCase()}`,
                })),
              ]}
            />
          </Section>

          <MbaConversion
            intent={`${inst.shortName} ${TAB_LABEL[tab].toLowerCase()} enquiry`}
            formId={`mba_college_${tab}`}
            heading={`Planning to apply to ${inst.shortName}?`}
            subheading="A ProCounsel MBA counsellor can review your score, academics and work experience with you and help you build a realistic shortlist. Free call, no login needed. We do not promise admission — the institute decides."
          />
        </Container>
      </PageShell>
    </>
  );
}

const faqsMatching = (inst: MbaCollege, pattern: RegExp, partner: boolean) =>
  buildFaqs(inst, partner).filter((f) => pattern.test(f.q));

// ── Courses & Fees ──────────────────────────────────────────────────────────

function FeesPage({ inst, partner }: { inst: MbaCollege; partner: boolean }) {
  const main = flagship(inst)!;
  const priced = inst.programs.filter((p) => p.feeTotal !== null);
  const label = programmeLabel(inst, main);
  const peers = peersBy(inst, "fees", flagshipFee, (c) => (c.programs.length > 1 ? flagship(c)?.name ?? null : null));
  const salary = flagshipSalary(inst);
  const faqs: Faq[] = [
    ...faqsMatching(inst, /fee|programmes does|seats/i, partner),
    ...(salary && main.feeTotal
      ? [
          {
            q: `How does the ${inst.shortName} fee compare with what graduates earn?`,
            a: `The ${label} fee of ${formatInr(main.feeTotal)} is about ${(main.feeTotal / salary).toFixed(1)} times the reported median annual salary of ${formatInr(salary)}, both from the institute's own documents. That is a rough guide, not a loan plan: taxes, living costs and scholarships change it.`,
          },
        ]
      : []),
  ];
  const sources = priced.map((p) => p.feeSource).concat(priced.map((p) => p.intakeSource)).filter((s): s is OfficialSource => !!s);

  return (
    <TabLayout
      inst={inst}
      tab="fees"
      h1={`${inst.shortName} Fees 2027: Courses and Fee Structure`}
      seoTitle={fit([
        `${inst.shortName} Fees 2027: Course-wise Fee Structure`,
        `${inst.shortName} Fees 2027: Courses & Fees`,
        `${inst.shortName} Fees 2027`,
        `${inst.shortName} Fees`,
      ])}
      description={`${inst.shortName} fees: ${label} ${formatInr(main.feeTotal)} for the whole programme${
        priced.length > 1 ? `, and ${priced.length - 1} more programme${priced.length > 2 ? "s" : ""}` : ""
      }. Duration, seats and how it compares, from official documents.`}
      answer={
        <p>
          {inst.shortName}&rsquo;s {label} costs {formatInr(main.feeTotal)} ({formatLakh(main.feeTotal!)}) for the whole
          programme{formatDuration(main.durationYears) ? `, which runs ${formatDuration(main.durationYears)}` : ""}.
          {priced.length > 1 ? ` It publishes fees for ${priced.length} programmes, listed below.` : ""} Every fee links to the
          institute&rsquo;s own document.
        </p>
      }
      faqs={faqs}
      sources={sources}
    >
      <Section id="fee-structure" title={`What is the fee for each ${inst.shortName} programme?`}>
        <TableWrap caption={`${inst.shortName} programmes and fees`} fit>
          <thead>
            <tr>
              <Th>Programme</Th>
              <Th className="hidden sm:table-cell">Duration</Th>
              <Th className="text-right">Total fee</Th>
              <Th className="hidden text-right sm:table-cell">Seats</Th>
            </tr>
          </thead>
          <tbody>
            {inst.programs.map((p) => (
              <tr key={p.code}>
                <Td className="font-medium">
                  {p.name}
                  {/* Phones: duration and seats under the name instead of their own columns. */}
                  <span className="mt-0.5 block text-[12px] font-normal text-slate-500 sm:hidden">
                    {[formatDuration(p.durationYears), p.intake !== null && p.intakeSource ? (isCombinedIntake(p) ? `${p.intake} seats across all PG programmes` : `${p.intake} seats`) : null].filter(Boolean).join(" · ")}
                  </span>
                </Td>
                <Td className="hidden sm:table-cell">{formatDuration(p.durationYears) ?? "—"}</Td>
                <Td className="text-right font-semibold tabular-nums">{p.feeTotal !== null ? formatInr(p.feeTotal) : "Not published"}</Td>
                <Td className="hidden text-right tabular-nums sm:table-cell">{p.intake !== null && p.intakeSource && !isCombinedIntake(p) ? p.intake : "—"}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        <div className="mt-6 space-y-6">
          {priced.map((p) => (
            <ProgramFacts key={p.code} program={p} />
          ))}
        </div>
      </Section>

      {peers.length > 2 && (
        <Section
          id="compare-fees"
          title={`How do ${inst.shortName}'s fees compare?`}
          lead={
            <p>
              Total fee of each college&rsquo;s main programme, from each institute&rsquo;s own documents
              {inst.group === "IIM" ? ", across the IIMs" : inst.city ? `, with colleges in and around ${inst.city}` : ""}.
            </p>
          }
        >
          <PeerTable inst={inst} rows={peers} caption={`MBA fees near ${inst.shortName}`} valueLabel="Total fee" format={formatInr} />
          <p className="mt-3 text-[13.5px]">
            {isPublished(MBA_PATHS.fees) && (
              <Link to={MBA_PATHS.fees} className="font-medium text-[#2F43F2] hover:underline">
                Every MBA college&rsquo;s fees
              </Link>
            )}
            {isPublished(MBA_PATHS.roiCalculator) && (
              <>
                {" · "}
                <Link to={MBA_PATHS.roiCalculator} className="font-medium text-[#2F43F2] hover:underline">
                  MBA fees and ROI calculator
                </Link>
              </>
            )}
          </p>
        </Section>
      )}
    </TabLayout>
  );
}

// ── Placements ──────────────────────────────────────────────────────────────

function PlacementsPage({ inst, partner }: { inst: MbaCollege; partner: boolean }) {
  const paid = inst.programs.filter((p) => p.medianSalary !== null);
  const top = paid[0];
  const peers = peersBy(inst, "placements", flagshipSalary, (c) => {
    const p = c.programs.find((x) => x.medianSalary !== null);
    return p?.medianSalaryYear ? `${p.medianSalaryYear} graduating class` : null;
  });
  const fee = top.feeTotal;
  const faqs: Faq[] = [
    ...faqsMatching(inst, /salary|NIRF/i, partner),
    {
      q: `Where do ${inst.shortName}'s placement figures come from?`,
      a: `From ${inst.shortName}'s own placement or NIRF disclosure, linked under each figure. ProCounsel does not estimate salaries; where a college does not publish a median, this page says so.`,
    },
    ...(fee
      ? [
          {
            q: `Is ${inst.shortName} worth the fee?`,
            a: `The ${top.name} fee of ${formatInr(fee)} is about ${(fee / top.medianSalary!).toFixed(1)} times the reported median annual salary of ${formatInr(top.medianSalary)}. Past placements do not guarantee future outcomes; a counsellor can weigh it against your profile.`,
          },
        ]
      : []),
  ];
  return (
    <TabLayout
      inst={inst}
      tab="placements"
      h1={`${inst.shortName} Placements: Median Salary and Report`}
      seoTitle={fit([
        `${inst.shortName} Placements: Median Salary & Report`,
        `${inst.shortName} Placements & Median Salary`,
        `${inst.shortName} Placements`,
      ])}
      description={`${inst.shortName} placements: median salary ${formatInr(top.medianSalary)} a year${
        top.medianSalaryYear ? ` (${top.medianSalaryYear})` : ""
      }, by programme, compared with similar colleges. From the institute's own report.`}
      answer={
        <p>
          The reported median salary at {inst.shortName}
          {top.medianSalaryYear ? ` for the ${top.medianSalaryYear} graduating class` : ""} was {formatInr(top.medianSalary)} a
          year ({formatLakh(top.medianSalary!)}){paid.length > 1 ? ` for its ${top.name}` : ""}, from the institute&rsquo;s own
          report. Past placements do not guarantee future outcomes.
        </p>
      }
      faqs={faqs}
      sources={paid.map((p) => p.salarySource).filter((s): s is OfficialSource => !!s)}
    >
      <Section id="median-salary" title={`What do ${inst.shortName} graduates earn?`}>
        <TableWrap caption={`${inst.shortName} median salary by programme`} fit>
          <thead>
            <tr>
              <Th>Programme</Th>
              <Th className="text-right">Median salary</Th>
              <Th>Year</Th>
            </tr>
          </thead>
          <tbody>
            {paid.map((p) => (
              <tr key={p.code}>
                <Td className="font-medium">
                  {p.name}
                  {p.salaryNote && <span className="mt-1 block text-[12.5px] font-normal leading-5 text-slate-500">{p.salaryNote}</span>}
                  {p.salarySource && (
                    <span className="mt-1 block">
                      <Cite source={p.salarySource} />
                    </span>
                  )}
                </Td>
                <Td className="text-right font-semibold tabular-nums">{formatInr(p.medianSalary)} a year</Td>
                <Td>{p.medianSalaryYear ?? "—"}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Section>

      {peers.length > 2 && (
        <Section
          id="compare-salaries"
          title={`How do ${inst.shortName}'s placements compare?`}
          lead={<p>Median salary of each college&rsquo;s main programme, from each institute&rsquo;s own report.</p>}
        >
          <PeerTable
            inst={inst}
            rows={peers}
            caption={`MBA median salaries near ${inst.shortName}`}
            valueLabel="Median salary"
            format={(v) => `${formatLakh(v)} a year`}
          />
          {isPublished(MBA_PATHS.placements) && (
            <p className="mt-3 text-[13.5px]">
              <Link to={MBA_PATHS.placements} className="font-medium text-[#2F43F2] hover:underline">
                Every MBA college&rsquo;s placements
              </Link>
            </p>
          )}
        </Section>
      )}
    </TabLayout>
  );
}

// ── Cut-off ─────────────────────────────────────────────────────────────────

function CutoffPage({ inst, partner }: { inst: MbaCollege; partner: boolean }) {
  const policy = programsWithCutoffs(inst).length > 0;
  const general = policy ? thresholdRows(inst, "General", false)[0] : undefined;
  const generalText = general && general.records.length ? describeMinimum(general.records) : null;
  const generalOverall = general ? Math.min(...general.records.map((r) => r.overall ?? Infinity)) : null;
  // Published cut-offs (cat-cutoffs/): for an IIM they repeat its policy minimums, so only non-IIMs show them.
  // With a policy on the page, its minimum is already shown: only other stages (shortlisting, closing, final) add anything.
  const published = (inst.group === "IIM" ? [] : publishedCatCutoffs(inst.slug)).filter((r) => !policy || r.kind !== "minimum");
  const genPublished = published.find((r) => r.category === "General" && !r.pwd && r.overall !== null);
  // Official cut-offs on other exams (MAH-CET CAP, SNAP, XAT...). With no CAT figure at all they are the page.
  const examCuts = inst.examCutoffs ?? [];
  const catAny = policy || published.length > 0;
  const examOnly = !catAny && examCuts.length > 0;
  const leadCut = examCuts.find((r) => /general|open/i.test(r.category)) ?? examCuts[0];
  const cutExams = [...new Set(examCuts.map((r) => searchExam(r.examId)))];
  const examList = listJoin(cutExams, "and");
  const leadSentence = leadCut
    ? `${inst.shortName}'s latest published ${searchExam(leadCut.examId)} cut-off is ${pct2(leadCut.overall)} percentile for ${leadCut.category}${
        leadCut.batch ? ` (${leadCut.batch} batch)` : ""
      }${leadCut.stage === "final" ? ": the closing percentile of the last candidate admitted" : ""}. It is a ${searchExam(
        leadCut.examId,
      )} percentile, not a CAT percentile.`
    : "";
  const faqs: Faq[] = [
    ...(leadCut
      ? [
          {
            q: `What is the ${inst.shortName} cutoff in ${searchExam(leadCut.examId)}?`,
            a: `${leadSentence} Cut-offs change every year with the applicants, so treat it as a guide, not a promise.`,
          },
        ]
      : []),
    ...faqsMatching(inst, /percentile|exams does/i, partner),
    ...(!policy && genPublished
      ? [
          {
            q: `What is the ${inst.shortName} CAT cut-off?`,
            a: `${inst.shortName}'s published ${genPublished.label} figure for General candidates is ${genPublished.overall} overall${
              genPublished.programme ? ` for ${genPublished.programme}` : ""
            } (${genPublished.kind === "minimum" ? "a minimum to be considered" : `the ${genPublished.kind} cut-off`}). Cut-offs change every year.`,
          },
        ]
      : []),
    {
      q: `Is a minimum percentile the same as a cut-off?`,
      a: `No. A minimum is the lowest percentile to be considered at all; the percentile at which interview calls or admissions actually close is usually higher, and depends on the year's applicants and the college's composite score.`,
    },
  ];
  const sources = [...inst.cutoffs.map((c) => c.source), ...published.map((r) => r.source)];
  return (
    <TabLayout
      inst={inst}
      tab="cutoff"
      h1={
        examOnly
          ? `${inst.shortName} Cut-off: ${examList} Percentile${examCuts.length > 1 ? " by Category" : ""}`
          : `${inst.shortName} Cut-off for CAT 2026: Percentile by Category`
      }
      seoTitle={fit(
        examOnly
          ? [`${inst.shortName} Cutoff: ${examList} Percentile`, `${inst.shortName} ${examList} Cutoff`, `${inst.shortName} Cutoff`]
          : [
              `${inst.shortName} Cutoff 2026: CAT Percentile by Category`,
              `${inst.shortName} CAT Cutoff 2026 by Category`,
              `${inst.shortName} CAT Cutoff 2026`,
              `${inst.shortName} Cut-off`,
            ],
      )}
      description={
        examOnly && leadCut
          ? `${inst.shortName} cut-off: ${pct2(leadCut.overall)} ${searchExam(leadCut.examId)} percentile for ${leadCut.category.replace(/\s*\(.*\)$/, "")}${
              leadCut.batch ? ` (${leadCut.batch})` : ""
            }, from the official cut-off list. Every figure links to its source.`
          : generalText
          ? `${inst.shortName} CAT cut-off: minimum ${generalText} for General (${general!.policyBatch} policy), with every category and sectional, from the admission policy.`
          : `${inst.shortName} CAT cut-off${genPublished ? `: ${genPublished.overall} overall for General (${genPublished.label})` : ""}, by stage and category, from the institute's own document.`
      }
      answer={
        <p>
          {generalText ? (
            <>
              {inst.shortName}&rsquo;s {general!.policyBatch} admission policy sets a minimum CAT percentile of {generalText} for General,
              non-PwD candidates to be considered for shortlisting.{" "}
            </>
          ) : genPublished ? (
            <>
              {inst.shortName}&rsquo;s published {genPublished.label} CAT figure for General candidates is {genPublished.overall} overall
              {genPublished.programme ? ` (${genPublished.programme})` : ""}.{" "}
            </>
          ) : examOnly ? (
            <>
              {leadSentence}
              {inst.acceptedExams.includes("cat") ? ` No official CAT cut-off for ${inst.shortName} is in our data yet.` : ""}{" "}
            </>
          ) : (
            <>{inst.shortName}&rsquo;s published CAT cut-offs are below, as the institute states them. </>
          )}
          Every category and sectional figure below links to the official document.
        </p>
      }
      faqs={faqs}
      sources={sources}
    >
      {policy && (
        <Section id="minimums" title={`What CAT percentile does ${inst.shortName} require, by category?`}>
          <CutoffMinimums inst={inst} />
          <div className="mt-4">
            <BandLink overall={Number.isFinite(generalOverall ?? NaN) ? generalOverall : null} />
          </div>
        </Section>
      )}
      {published.length > 0 && (
        <Section
          id="published-cutoffs"
          title={`What are ${inst.shortName}'s CAT cut-offs?`}
          lead={policy ? <p>The figures {inst.shortName} has published for each selection stage, as it states them.</p> : undefined}
        >
          <PublishedCutoffTable inst={inst} records={published} />
          {!policy && (
            <div className="mt-4">
              <BandLink overall={genPublished?.overall ?? null} />
            </div>
          )}
        </Section>
      )}

      {examCuts.length > 0 && (
        <Section
          id="exam-cutoffs"
          title={examOnly ? `What are ${inst.shortName}'s ${examList} cut-offs?` : `What are ${inst.shortName}'s cut-offs on other exams?`}
          lead={
            <p>
              As {inst.shortName} or the admission authority published them. Each is a percentile on that exam&rsquo;s own scale.
            </p>
          }
        >
          <ExamCutoffTable inst={inst} records={examCuts} />
          {cutExams.length > 0 && (
            <p className="mt-3 text-[13.5px]">
              {[...new Set(examCuts.map((r) => r.examId))]
                .filter((id) => isPublished(examPath(id)))
                .map((id) => (
                  <Link key={id} to={examPath(id)} className="mr-4 font-medium text-[#2F43F2] hover:underline">
                    {examShort(id)} exam: dates, pattern and colleges
                  </Link>
                ))}
            </p>
          )}
        </Section>
      )}

      {(catAny || inst.acceptedExams.includes("cat")) && (
        <Section id="check" title={`Can you get into ${inst.shortName} with your CAT score?`}>
          <LinkChips
            label="CAT tools"
            items={[
              ...(isPublished(MBA_PATHS.percentilePredictor) ? [{ to: MBA_PATHS.percentilePredictor, label: "CAT percentile predictor" }] : []),
              ...(isPublished(MBA_PATHS.predictor) ? [{ to: MBA_PATHS.predictor, label: "CAT college predictor" }] : []),
              ...(inst.group === "IIM" && isPublished(MBA_PATHS.callPredictor) ? [{ to: MBA_PATHS.callPredictor, label: "IIM call predictor" }] : []),
              ...(isPublished(MBA_PATHS.iimCutoffs) ? [{ to: MBA_PATHS.iimCutoffs, label: "All IIM CAT cut-offs" }] : []),
            ]}
          />
        </Section>
      )}
    </TabLayout>
  );
}

// ── Admission ───────────────────────────────────────────────────────────────

function AdmissionPage({ inst, partner }: { inst: MbaCollege; partner: boolean }) {
  const main = flagship(inst);
  const kd = inst.keyDates;
  const exams = inst.acceptedExams;
  const eligibility = inst.facts.filter((f) => /eligib/i.test(f.label));
  const partnerData = usePartner(inst.slug);
  const faqs = faqsMatching(inst, /exams does|admission process|last date|AICTE|approv|help me apply/i, partner);
  const dateRows = kd
    ? ([
        ["Applications open", kd.applicationOpens],
        ["Last date to apply", kd.applicationDeadline],
        ["Exam / test date", kd.examDate],
      ].filter(([, v]) => !!v) as [string, string][])
    : [];
  const sources = [inst.acceptedExamsSource, inst.selectionSource, kd?.source, ...eligibility.map((f) => f.source)].filter(
    (s): s is OfficialSource => !!s,
  );
  return (
    <TabLayout
      inst={inst}
      tab="admission"
      h1={`${inst.shortName} Admission 2027: Dates, Process and Exams`}
      seoTitle={fit([
        `${inst.shortName} Admission 2027: Dates, Process, Exams`,
        `${inst.shortName} Admission 2027: Process & Dates`,
        `${inst.shortName} Admission 2027`,
        `${inst.shortName} Admission`,
      ])}
      description={`${inst.shortName} admission 2027: accepts ${listJoin(exams.map(examShort), "or")}${
        kd?.applicationDeadline ? `, apply by ${dayOrMonth(kd.applicationDeadline)}` : ""
      }${inst.selectionProcess.length ? `, ${inst.selectionProcess.length}-step selection` : ""}. From the official admission page.`}
      answer={
        <p>
          {inst.shortName} admits students to its {programmeLabel(inst, main)} through {listJoin(exams.map(examShort), "or")}.{" "}
          {kd?.applicationDeadline ? `The last date to apply is ${dayOrMonth(kd.applicationDeadline)}${kd.tentative ? " (tentative)" : ""}. ` : ""}
          {inst.selectionProcess.length
            ? `Selection runs in ${inst.selectionProcess.length} ${inst.selectionProcess.length === 1 ? "step" : "steps"}: ${inst.selectionProcess
                .map((s) => s.name)
                .join(", ")}. `
            : ""}
          Each step below links to the institute&rsquo;s own document.
        </p>
      }
      faqs={faqs}
      sources={sources}
    >
      <Section id="exams" title={`Which exams does ${inst.shortName} accept?`}>
        <ul className="flex flex-wrap gap-2">
          {exams.map((id) => (
            <li key={id}>
              {isPublished(examPath(id)) ? (
                <Link
                  to={examPath(id)}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13.5px] font-medium text-[#2F43F2] hover:border-[#2F43F2]"
                >
                  {examShort(id)}
                </Link>
              ) : (
                <span className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13.5px] font-medium">{examShort(id)}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2">
          <Cite source={inst.acceptedExamsSource} />
        </p>
      </Section>

      {dateRows.length > 0 && (
        <Section id="dates" title={`What are the ${inst.shortName} admission dates?`}>
          <TableWrap caption={`${inst.shortName} admission dates`} fit>
            <tbody>
              {dateRows.map(([label, value]) => (
                <tr key={label}>
                  <Td className="w-[45%] font-medium text-slate-600 sm:w-[190px]">{label}</Td>
                  <Td className="font-semibold">
                    {dayOrMonth(value)}
                    {kd!.tentative ? <span className="ml-2 text-[12px] font-normal text-amber-700">Tentative</span> : null}
                    {label === "Last date to apply" && applicationsClosed(value) ? (
                      <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-slate-600">Closed</span>
                    ) : null}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          {kd!.notes && <p className="mt-2 max-w-3xl text-[13.5px] leading-6 text-slate-600">{publicKeyDateNote(kd!.notes)}</p>}
          <p className="mt-2">
            <Cite source={kd!.source} />
          </p>
          {isPublished(MBA_PATHS.deadlines) && (
            <p className="mt-2 text-[13.5px]">
              <Link to={MBA_PATHS.deadlines} className="font-medium text-[#2F43F2] hover:underline">
                All MBA 2027 application deadlines
              </Link>
            </p>
          )}
        </Section>
      )}

      {inst.selectionProcess.length > 0 && (
        <Section id="selection" title={`How does ${inst.shortName} select students?`}>
          <SelectionSteps inst={inst} timeline={partner} />
        </Section>
      )}

      {eligibility.length > 0 && (
        <Section id="eligibility" title={`Who is eligible for ${inst.shortName}?`}>
          <ul className="space-y-3">
            {eligibility.map((f) => (
              <li key={f.label} className="rounded-2xl border border-slate-200 bg-white p-5 text-[14px] leading-7 text-slate-700">
                <span className="font-semibold text-slate-900">{f.label}:</span> {f.value}
                {f.note && <span className="mt-1 block text-[13px] text-slate-500">{f.note}</span>}
                <span className="mt-1 block">
                  <Cite source={f.source} />
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="apply" title={`How do you apply to ${inst.shortName}?`}>
        <p className="max-w-3xl text-[14.5px] leading-7 text-slate-700">
          Applications are made on {inst.shortName}&rsquo;s own website
          {exams.length ? `, after you register for ${listJoin(exams.map(examShort), "or")}` : ""}. A ProCounsel counsellor can check your
          eligibility and help you plan the application, free.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {partnerData && (inst.website || partnerData.applyLinks.length > 0) ? (
            <PartnerApplyTrigger
              slug={inst.slug}
              collegeName={inst.name}
              programme={partnerData.applyLinks.length === 1 ? partnerData.applyLinks[0].label : "All programmes"}
              target={
                partnerData.applyLinks.length === 1
                  ? { url: partnerData.applyLinks[0].url, sponsored: true }
                  : { url: inst.website ?? partnerData.applyLinks[0].url, sponsored: !inst.website }
              }
              deadline={kd?.applicationDeadline ?? null}
              formId="partner_admission_tab"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white shadow-sm hover:bg-[#2335d0]"
            >
              Apply now
              <ArrowRight className="h-4 w-4" aria-hidden />
            </PartnerApplyTrigger>
          ) : (
            inst.website && (
              <a
                href={inst.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-800 hover:border-[#2F43F2] hover:text-[#2F43F2]"
              >
                Official website <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            )
          )}
        </div>
      </Section>
    </TabLayout>
  );
}

// ── Route ───────────────────────────────────────────────────────────────────

function TabPage({ inst, tab }: { inst: MbaCollege; tab: Tab }) {
  const partner = usePartner(inst.slug) !== null;
  switch (tab) {
    case "fees":
      return <FeesPage inst={inst} partner={partner} />;
    case "placements":
      return <PlacementsPage inst={inst} partner={partner} />;
    case "cutoff":
      return <CutoffPage inst={inst} partner={partner} />;
    case "admission":
      return <AdmissionPage inst={inst} partner={partner} />;
  }
}

/** Key-date notes are public copy, but some carry the data team's field mapping, e.g. "(examDate = CAT)": drop those asides. */
function publicKeyDateNote(note: string): string {
  return note.replace(/\s*\([^()]*\bexamDate\b[^()]*\)/g, "").trim();
}

export default function CollegeTabPage() {
  const { slug, tab } = useParams<{ slug: string; tab: string }>();
  const inst = getInstitute(slug);
  if (!inst) return <Navigate to={MBA_PATHS.colleges} replace />;
  if (!tab || !(tab in TAB_LABEL) || !isPublished(collegeTabPath(inst.slug, tab))) {
    return <Navigate to={institutePath(inst.slug)} replace />;
  }
  return <TabPage inst={inst} tab={tab as Tab} />;
}
