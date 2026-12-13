import { Link, Navigate } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Card,
  Container,
  FaqList,
  Hero,
  LinkCards,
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
import {
  IIM_CUTOFFS_PATH,
  MBA_INSTITUTES,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  formatDay,
  isPublished,
  joinNames,
  mbaCrumbs,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS, shortlistingPath } from "@/lib/mbaRoutes.mjs";
import { COMPOSITE_POLICIES, STATUS_LABEL, compositeFor, weightLabel } from "@/lib/iimCallPredictor";
import type { CompositeInput, CompositePolicy } from "@/data/mbaSnapshotTypes";

const PATH = MBA_PATHS.shortlistingCriteria;
const CRUMBS = mbaCrumbs({ name: "Resources", to: MBA_PATHS.resources }, { name: "IIM shortlisting criteria" });

/** The factors a formula uses, grouped the way students think about them. */
const FACTORS: { label: string; inputs: CompositeInput[] }[] = [
  { label: "CAT", inputs: ["catOverall", "catVarc", "catDilr", "catQa", "catScaledOverall", "catScaledVarc", "catScaledDilr", "catScaledQa"] },
  { label: "Class 10", inputs: ["class10"] },
  { label: "Class 12", inputs: ["class12"] },
  { label: "Graduation", inputs: ["graduation"] },
  { label: "Work-ex", inputs: ["workexMonths"] },
  { label: "Gender", inputs: ["gender"] },
  { label: "Discipline", inputs: ["discipline"] },
];

function usesFactor(policy: CompositePolicy, inputs: CompositeInput[]): boolean {
  return policy.parts.some((p) => p.components.some((c) => inputs.includes(c.input)));
}

const POLICIES = COMPOSITE_POLICIES;
const byStatus = (s: CompositePolicy["status"]) => POLICIES.filter((c) => c.status === s);
const PUBLISHED = byStatus("published");
const CAT_ONLY = POLICIES.filter((c) => c.parts.length === 1 && c.parts[0].components.every((x) => x.input === "catOverall"));
const NO_WEIGHTS = byStatus("not_published");
const WORKEX = POLICIES.filter((c) => usesFactor(c, ["workexMonths"]));
const GENDER = POLICIES.filter((c) => usesFactor(c, ["gender"]));
const UPDATED = formatDay(POLICIES.map((c) => c.source.retrievedAt).sort().pop());
const names = (list: CompositePolicy[]) => joinNames(list.map((c) => c.shortName));

const FAQS: Faq[] = [
  {
    q: "How do IIMs shortlist candidates for the interview after CAT?",
    a: "Each IIM first applies its minimum overall and sectional CAT percentiles for your category. Candidates who clear them are ranked on a composite score that mixes CAT with some of Class 10, Class 12, graduation, work experience and gender or academic diversity, in weights the IIM sets in its own admission policy. Calls go down that ranking, category by category.",
  },
  {
    q: "Which IIMs shortlist on CAT alone?",
    a: `${names(CAT_ONLY)} rank candidates for the interview on CAT alone once the minimums are cleared. Academics, work experience and diversity count only in their final merit list after the interview.`,
  },
  {
    q: "Which IIMs give marks for work experience at the shortlisting stage?",
    a: `${names(WORKEX)}. The tables differ a lot: some cap the points after three years, and some (IIM Shillong, IIM Sambalpur, IIM Kozhikode, IIM Visakhapatnam) give fewer points again for long experience.`,
  },
  {
    q: "Which IIMs give gender diversity points?",
    a: `${names(GENDER)} include gender in the shortlisting score. The points and who gets them are in each IIM's table; IIM Lucknow's 2027-29 policy names only female candidates.`,
  },
  {
    q: "Are these the 2027-29 policies?",
    a: `${names(PUBLISHED)} had published their 2027-29 policy (CAT 2026) when we last checked. The others are shown from the 2026-28 policy and labelled, because it is the latest official one. ${names(NO_WEIGHTS)} publish no shortlisting weights.`,
  },
  {
    q: "Can I calculate my own composite score?",
    a: "For some IIMs, fully: their tables use only your own marks. Others divide your CAT scaled score by a top score or normalise Class 10 and 12 marks within your board, which no student can know. The IIM call predictor computes what can be computed for every IIM and says what cannot.",
  },
];

export default function IimShortlistingCriteria() {
  if (!isPublished(PATH)) return <Navigate to={MBA_PATHS.resources} replace />;
  const sources = POLICIES.flatMap((c) => [c.source, ...c.extraSources]);
  const pages = MBA_INSTITUTES.filter((i) => isPublished(shortlistingPath(i.slug))).map((i) => ({
    to: shortlistingPath(i.slug),
    label: `${i.shortName} shortlisting criteria`,
    detail: STATUS_LABEL[compositeFor(i.slug)!.status],
  }));
  const jsonLd = [
    articleJsonLd({
      headline: "IIM Shortlisting Criteria for CAT 2026: Composite Score Weights of All IIMs",
      description: "Every IIM's interview-shortlisting formula from its official admission policy, compared.",
      path: PATH,
      dateModified: POLICIES.map((c) => c.source.retrievedAt).sort().pop(),
    }),
    faqJsonLd(FAQS),
    breadcrumbJsonLd(CRUMBS, PATH),
  ];
  return (
    <>
      <PageSEO
        title={`IIM Shortlisting Criteria 2026: All ${MBA_INSTITUTES.length} IIMs`}
        description="Every IIM's official interview-shortlisting formula compared: weights for CAT, Class 10, 12, graduation, work experience and diversity, with sources."
        canonical={PATH}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          crumbs={CRUMBS}
          eyebrow="IIM admissions"
          title="IIM Shortlisting Criteria for CAT 2026: How Each IIM Builds Its Composite Score"
          updated={UPDATED}
          answer={
            <p>
              After the minimum percentiles, every IIM ranks candidates for the interview on its own composite score.
              {" "}
              {CAT_ONLY.length} of them use CAT alone; the rest add Class 10, Class 12, graduation, work experience and
              diversity in very different weights. The table compares all {MBA_INSTITUTES.length}, each from its official
              admission policy.
            </p>
          }
        />
        <Container className="mt-8 space-y-12">
          <Section
            id="compare"
            title="IIM shortlisting weights compared"
            lead={
              <p>
                The interview-shortlisting score of each IIM, part by part, and which factors it uses. Open an IIM for its full
                point tables, category-wise minimums and a worked example.
              </p>
            }
          >
            <TableWrap caption="IIM shortlisting composite score weights">
              <thead>
                <tr>
                  <Th>IIM</Th>
                  <Th>Shortlisting score</Th>
                  <Th>Factors used</Th>
                  <Th>Policy</Th>
                </tr>
              </thead>
              <tbody>
                {MBA_INSTITUTES.map((inst) => {
                  const c = compositeFor(inst.slug);
                  const page = shortlistingPath(inst.slug);
                  return (
                    <tr key={inst.slug}>
                      <Td className="font-semibold">
                        {isPublished(page) ? (
                          <Link to={page} className="text-[#2F43F2] hover:underline">
                            {inst.shortName}
                          </Link>
                        ) : (
                          inst.shortName
                        )}
                      </Td>
                      <Td className="text-[13px]">
                        {c && c.parts.length > 0
                          ? c.parts.map((p) => `${p.label} ${weightLabel(c, p)}`).join(" + ")
                          : c?.statusReason
                            ? "No shortlisting weights published."
                            : "Not checked"}
                      </Td>
                      <Td className="text-[12.5px] text-slate-600">
                        {c && c.parts.length > 0 ? FACTORS.filter((f) => usesFactor(c, f.inputs)).map((f) => f.label).join(", ") : "—"}
                      </Td>
                      <Td className="text-[12.5px]">
                        {c ? (
                          <a href={c.source.url} target="_blank" rel="noopener noreferrer" className="text-slate-600 underline decoration-dotted underline-offset-2 hover:text-[#2F43F2]">
                            {STATUS_LABEL[c.status]}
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

          <Section id="calculate" title="Work out your own composite at every IIM">
            <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-[14px] leading-7 text-slate-700">
                The IIM call predictor applies these formulas to your percentiles, academics and work experience, and checks
                each IIM&rsquo;s minimums for your category. Free, with a one-time-code login for the result.
              </p>
              <Link
                to={MBA_PATHS.callPredictor}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
              >
                Open the IIM call predictor
              </Link>
            </Card>
          </Section>

          {NO_WEIGHTS.length > 0 && (
            <Section id="not-published" title="Which IIMs publish no shortlisting weights?">
              <ul className="space-y-3">
                {NO_WEIGHTS.map((c) => (
                  <li key={c.slug} className="rounded-2xl border border-slate-200 bg-white p-4 text-[13.5px] leading-6 text-slate-700">
                    <strong className="text-slate-900">{c.shortName}:</strong> {c.statusReason}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section id="each-iim" title="Shortlisting criteria for each IIM">
            <LinkCards label="Shortlisting criteria by IIM" items={pages} />
            <p className="mt-3 text-[14px] leading-7 text-slate-700">
              Minimum percentiles for every category are in the{" "}
              <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
                IIM cut-offs table
              </Link>
              .
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={FAQS} />
          </Section>

          <MbaToolsNav />

          <RelatedMbaPages current={PATH} />

          <MbaConversion intent="IIM shortlisting criteria enquiry" formId="iim_shortlisting_criteria_hub" />

          <SourcesList sources={sources} intro={<>Each IIM&rsquo;s admission policy, last checked on {UPDATED}.</>} />
        </Container>
      </PageShell>
    </>
  );
}
