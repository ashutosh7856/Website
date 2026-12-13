import { ORGANIZATION_REF } from "@/lib/organizationSchema";
import { useState } from "react";
import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Card,
  Container,
  FaqList,
  Hero,
  LinkChips,
  MbaConversion,
  MbaToolsNav,
  MinimumsCaveat,
  PageShell,
  RelatedMbaPages,
  Section,
  TableWrap,
  Td,
  Th,
  ThresholdCell,
} from "@/components/mba-public/MbaPublicUi";
import { MBA_CATEGORIES } from "@/api/mba";
import {
  CAT_LATEST,
  ELIGIBILITY_TOOL_PATH,
  IIM_CUTOFFS_PATH,
  INSTITUTES_ON_LATEST_BATCH,
  INSTITUTES_WITH_LATEST_POLICY,
  LATEST_POLICY_REPRINTS_MINIMUMS,
  LATEST_POLICY_WITHOUT_MINIMUMS,
  LAST_VERIFIED,
  LAST_VERIFIED_ISO,
  MBA_INSTITUTES,
  POLICY_BATCHES,
  breadcrumbJsonLd,
  cutoffSources,
  faqJsonLd,
  institutePath,
  isPublished,
  joinNames,
  mbaCrumbs,
  overallRange,
  programsWithCutoffs,
  thresholdRows,
  type Faq,
} from "@/lib/mbaPublic";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { MBA_PATHS, MBA_PERCENTILES, percentilePath } from "@/lib/mbaRoutes.mjs";

const COUNT = MBA_INSTITUTES.length;
const GENERAL = overallRange("General");
const SC = overallRange("SC");
const LATEST = joinNames(INSTITUTES_ON_LATEST_BATCH.map((i) => i.shortName));
/** Every IIM with a 2027-29 policy, and those whose new minimums this table does not have yet. */
const PUBLISHED = joinNames(INSTITUTES_WITH_LATEST_POLICY.map((i) => i.shortName));
const REPRINTS = LATEST_POLICY_REPRINTS_MINIMUMS.map((i) => i.shortName);
const PENDING = LATEST_POLICY_WITHOUT_MINIMUMS.filter((i) => !LATEST_POLICY_REPRINTS_MINIMUMS.includes(i)).map((i) => i.shortName);
const PENDING_NOTE =
  (PENDING.length
    ? ` ${joinNames(PENDING)} ${PENDING.length === 1 ? "has" : "have"} also published a 2027-29 policy; until its minimums are added here, ${PENDING.length === 1 ? "its row shows" : "their rows show"} the 2026-28 figures.`
    : "") +
  (REPRINTS.length
    ? ` ${joinNames(REPRINTS)}'s 2027-29 policy sets no CAT 2026 minimums in advance: it reprints the cut-offs applied to CAT 2025 (batch 2026-28), which ${REPRINTS.length === 1 ? "its row shows" : "their rows show"}.`
    : "");
const SOURCES = cutoffSources();
const NOTED = MBA_INSTITUTES.filter((i) => i.cutoffNotes);
const GENDERED = joinNames(MBA_INSTITUTES.filter((i) => i.cutoffs.some((c) => c.gender)).map((i) => i.shortName));

const CRUMBS = mbaCrumbs({ name: "MBA colleges", to: MBA_PATHS.colleges }, { name: "IIM CAT cut-offs" });
const PERCENTILE_LINKS = MBA_PERCENTILES.filter((p) => isPublished(percentilePath(p))).map((p) => ({
  to: percentilePath(p),
  label: `MBA colleges at ${p} percentile`,
}));

const YEAR = CAT_LATEST.year;
/** The batch CAT {YEAR} scores are used for; rows from any older policy are last year's. */
const CURRENT_BATCH = [...POLICY_BATCHES].sort().at(-1) ?? "";
const ON_CURRENT = INSTITUTES_ON_LATEST_BATCH.length;

const FAQS: Faq[] = [
  {
    q: `What is the IIM cut-off for CAT ${YEAR}?`,
    a: `CAT ${YEAR} scores are used for the 2027-29 batch. This table has 2027-29 minimum percentiles for ${LATEST}.${PENDING_NOTE} Every other IIM's latest official figures are from its 2026-28 policy (CAT 2025), shown here with the batch. These are minimum eligibility thresholds. No IIM publishes, in advance, the percentile at which its interview calls will close.`,
  },
  {
    q: "What is the difference between an IIM minimum percentile and the final cut-off?",
    a: "The minimum is the lowest percentile an IIM will consider. Everyone above it is ranked on a composite score (CAT plus academics, work experience and diversity factors, with weights set in the policy), and interview calls go out from the top of that list. The percentile of the last person called is the effective cut-off; it changes every year and is usually well above the minimum.",
  },
  {
    q: "How do I check which IIMs' minimums my percentile clears?",
    a: "Enter your overall and sectional percentiles, category and gender in the CAT college predictor. It runs the same official figures as this table and marks each IIM as meets, below or can't tell yet.",
  },
  {
    q: "Which IIM has the lowest cutoff, and which the highest?",
    a: `Among the ${COUNT} IIMs listed, the highest overall minimum for a General, non-PwD candidate is ${GENERAL.max} (${joinNames(GENERAL.maxNames)}) and the lowest is ${GENERAL.min} (${joinNames(GENERAL.minNames)}). A higher minimum does not mean a harder interview call, because each IIM shortlists on its own composite score after this stage.`,
  },
  {
    q: "Are these the percentiles needed for an IIM interview call?",
    a: "No. They are the minimum eligibility thresholds each IIM publishes for its first, CAT-based shortlisting stage. Interview-call percentiles are usually much higher and are not officially published in a comparable form.",
  },
  {
    q: "Why do some IIMs show separate rows for men and women?",
    a: `${GENDERED} publish gender-specific minimums in their policies, so those rows carry the gender they apply to. Where a policy has no row for a group, the table says so rather than guessing.`,
  },
  {
    q: "How current is this table?",
    a: `Every row comes from the IIM's own policy and links to it; the table was last updated on ${LAST_VERIFIED}. ${PUBLISHED} have published 2027-29 policies; rows for ${LATEST} use them, the others show the latest official 2026-28 policy, and the batch is printed in every row.`,
  },
];

export default function IimCutoffs() {
  const [pwd, setPwd] = useState(false);

  const jsonLd = [
    breadcrumbJsonLd(CRUMBS, IIM_CUTOFFS_PATH),
    faqJsonLd(FAQS),
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: "Minimum CAT percentiles published by IIMs, by category",
      description: `Overall and sectional (VARC, DILR, QA) minimum CAT percentiles that ${COUNT} Indian Institutes of Management publish for their first shortlisting stage, by reservation category, PwD status and, where applicable, gender. Policy batches ${POLICY_BATCHES.join(" and ")}. Taken only from each institute's official admission policy.`,
      url: absoluteUrl(IIM_CUTOFFS_PATH),
      creator: ORGANIZATION_REF,
      isBasedOn: SOURCES.map((s) => s.url),
      ...(LAST_VERIFIED_ISO ? { dateModified: LAST_VERIFIED_ISO } : {}),
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      license: absoluteUrl("/terms"),
    },
  ];

  return (
    <>
      <PageSEO
        // "for CAT ${YEAR}" is the query; "latest official" because most IIMs
        // haven't published for CAT ${YEAR} yet. The description says how many have.
        title={`IIM Cutoff ${YEAR}: CAT Percentile by Category`}
        description={`Official minimum CAT percentiles of all ${COUNT} IIMs by category. CAT ${YEAR} cut-offs: ${ON_CURRENT} of ${COUNT} out so far; other rows are last year's, updated as IIMs publish.`}
        canonical={IIM_CUTOFFS_PATH}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="Official data · latest published policies"
          title={`IIM Cut-offs for CAT ${YEAR}: Minimum Percentiles by Category`}
          answer={
            <p>
              IIM minimum CAT percentiles range from {GENERAL.min} ({joinNames(GENERAL.minNames)}) to {GENERAL.max} (
              {joinNames(GENERAL.maxNames)}) overall for a General, non-PwD candidate, and from {SC.min} to {SC.max} for SC
              candidates. These are the published minimums of all {COUNT} IIMs for their first shortlisting stage
              {ON_CURRENT < COUNT ? ` (${ON_CURRENT} already for CAT ${YEAR}, the rest from last year's policy)` : ""}: entry
              thresholds, not closing cut-offs. Every row links to the policy it comes from.
            </p>
          }
        />

        {ON_CURRENT < COUNT && (
          <Container className="mt-6">
            <div
              role="note"
              className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[14px] leading-relaxed text-amber-950"
            >
              <strong className="font-semibold">
                Most IIMs have not released their CAT {YEAR} cut-offs yet.
              </strong>{" "}
              {ON_CURRENT > 0 ? (
                <>
                  This table has {CURRENT_BATCH} minimums for {LATEST}.{PENDING_NOTE}{" "}
                </>
              ) : null}
              The other rows show each IIM&rsquo;s previous policy (CAT {YEAR - 1}), marked &ldquo;last year&rdquo;: use
              them as a guide, not as this year&rsquo;s cut-off. We update each row as its IIM publishes.
            </div>
          </Container>
        )}

        <Container className="mt-8 space-y-12">
          <Section
            id="table"
            title="What is the minimum CAT percentile for each IIM, by category?"
            lead={
              <p>
                Each cell shows the overall minimum in bold, then the VARC / DILR / QA minimums (&ldquo;—&rdquo; = none
                set). Where an IIM sets separate minimums by gender, each gender has its own line. Want a yes/no answer
                for your own percentile? Use the{" "}
                <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                  CAT college predictor
                </Link>
                .
              </p>
            }
          >
            <div className="mb-3 inline-flex rounded-xl border border-slate-200 bg-white p-1" role="group" aria-label="PwD status">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={pwd === v}
                  onClick={() => setPwd(v)}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${pwd === v ? "bg-[#2F43F2] text-white" : "text-slate-600"}`}
                >
                  {v ? "PwD candidates" : "Non-PwD candidates"}
                </button>
              ))}
            </div>
            <TableWrap caption={`Minimum CAT percentiles by category, ${pwd ? "PwD" : "non-PwD"} candidates`}>
              <thead>
                <tr>
                  <Th>Institute</Th>
                  <Th>Batch</Th>
                  {MBA_CATEGORIES.map((c) => (
                    <Th key={c.id}>{c.label}</Th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MBA_INSTITUTES.flatMap((inst) =>
                  programsWithCutoffs(inst).map((code, i, codes) => {
                    const byCategory = MBA_CATEGORIES.map(
                      (c) => thresholdRows(inst, c.id, pwd).find((r) => r.programCode === code)!,
                    );
                    const first = byCategory[0];
                    return (
                      <tr key={`${inst.slug}-${code}`}>
                        <Td>
                          <Link to={institutePath(inst.slug)} className="font-semibold text-[#2F43F2] hover:underline">
                            {inst.shortName}
                          </Link>
                          {codes.length > 1 && <span className="block text-[12px] text-slate-500">{code}</span>}
                          {i === 0 && (
                            <a
                              href={first.source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={first.source.title}
                              className="mt-0.5 block text-[11.5px] text-slate-500 underline decoration-dotted underline-offset-2"
                            >
                              Official policy
                            </a>
                          )}
                        </Td>
                        <Td>
                          {first.policyBatch}
                          {first.policyBatch !== CURRENT_BATCH && (
                            <span className="mt-0.5 block text-[11.5px] font-medium text-amber-700">last year</span>
                          )}
                        </Td>
                        {byCategory.map((row, ci) => (
                          <Td key={MBA_CATEGORIES[ci].id}>
                            <ThresholdCell records={row.records} />
                          </Td>
                        ))}
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </TableWrap>
            {NOTED.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-[13px] leading-6 text-slate-600">
                {NOTED.map((i) => (
                  <li key={i.slug}>
                    <strong className="text-slate-700">{i.shortName}:</strong> {i.cutoffNotes}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4">
              <MinimumsCaveat>
                Academic minimums (Class X/XII, graduation) and the positive-raw-score rules some IIMs add are on each
                institute&rsquo;s page.
              </MinimumsCaveat>
            </div>
          </Section>

          <Section id="how-to-read" title="How do you read the IIM cut-off table?">
            <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-[14.5px] leading-7 text-slate-700">
              <li>
                <strong className="font-semibold">Overall and sectional.</strong> You need to clear the overall figure
                and every sectional figure (VARC, DILR, QA) the IIM sets; &ldquo;—&rdquo; means it sets none.
              </li>
              <li>
                <strong className="font-semibold">Check the batch.</strong> Each row says which policy it comes from.
                Figures can change when an IIM releases its next policy.
              </li>
              <li>
                <strong className="font-semibold">Minimum, not closing.</strong> Clearing a row makes you eligible to be
                considered; it does not predict an interview call.
              </li>
              <li>
                <strong className="font-semibold">Faster with your own numbers:</strong> the{" "}
                <Link to={ELIGIBILITY_TOOL_PATH} className="font-medium text-[#2F43F2] underline">
                  CAT college predictor
                </Link>{" "}
                checks your percentile against every row at once.
              </li>
              {isPublished(MBA_PATHS.shortlistingCriteria) && (
                <li>
                  <strong className="font-semibold">Then the composite.</strong> Candidates who clear a row are ranked on
                  that IIM&rsquo;s composite score; the{" "}
                  <Link to={MBA_PATHS.shortlistingCriteria} className="font-medium text-[#2F43F2] underline">
                    IIM shortlisting criteria
                  </Link>{" "}
                  compare the weights, and the{" "}
                  <Link to={MBA_PATHS.callPredictor} className="font-medium text-[#2F43F2] underline">
                    IIM call predictor
                  </Link>{" "}
                  works out yours.
                </li>
              )}
            </ul>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          {PERCENTILE_LINKS.length > 0 && (
            <Section id="by-percentile" title="Which colleges can you target at your percentile?">
              <LinkChips label="MBA colleges by CAT percentile" items={PERCENTILE_LINKS} />
            </Section>
          )}

          <Section id="sources" title="Sources">
            <Card>
              <p className="text-[14px] leading-7 text-slate-700">
                Only the IIMs&rsquo; own admission policies, checked on {LAST_VERIFIED}. No coaching or aggregator site
                is used.
              </p>
              <ul className="mt-3 space-y-1.5 text-[13px] leading-6">
                {SOURCES.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-slate-600 wrap-anywhere underline decoration-dotted underline-offset-2 hover:text-[#2F43F2]">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          </Section>

          <MbaToolsNav current={IIM_CUTOFFS_PATH} />

          <RelatedMbaPages current={IIM_CUTOFFS_PATH} />

          <MbaConversion intent="IIM CAT cut-offs enquiry" formId="iim_cutoffs_page" />
        </Container>
      </PageShell>
    </>
  );
}
