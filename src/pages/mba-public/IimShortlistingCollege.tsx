import { Link, Navigate, useParams } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import CompositeFormula from "@/components/mba-public/CompositeFormula";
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
  ThresholdCell,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  formatDay,
  getInstitute,
  isPublished,
  mbaCrumbs,
  thresholdRows,
  type Faq,
} from "@/lib/mbaPublic";
import { MBA_PATHS, collegePath, shortlistingPath } from "@/lib/mbaRoutes.mjs";
import {
  EXAMPLE_PROFILE,
  EXAMPLE_PROFILE_TEXT,
  STATUS_LABEL,
  compositeFor,
  evaluateComposite,
  isCatOnly,
} from "@/lib/iimCallPredictor";
import type { MbaCategory } from "@/api/mba";
import type { CompositePolicy, MbaCollege } from "@/data/mbaSnapshotTypes";

const CATEGORIES: MbaCategory[] = ["General", "EWS", "NC-OBC", "SC", "ST"];

const fmt = (n: number) => String(Math.round(n * 100) / 100);

function usesInput(policy: CompositePolicy, input: string) {
  return policy.parts.flatMap((p) => p.components).filter((c) => c.input === input);
}

function faqsFor(inst: MbaCollege, policy: CompositePolicy): Faq[] {
  const name = inst.shortName;
  const batch = policy.policyBatch;
  const workex = usesInput(policy, "workexMonths");
  const general = thresholdRows(inst, "General", false)[0]?.records.find(
    (r) => (!r.gender || r.gender === "Male") && r.minWorkExMonths == null,
  );
  const blocked = policy.parts.flatMap((p) => p.components).filter((c) => !c.computable);
  return [
    { q: `What is the ${name} shortlisting formula?`, a: policy.formulaSummary },
    {
      q: `Does ${name} count work experience when shortlisting for the interview?`,
      a: workex.length
        ? `Yes. Under the ${batch} policy work experience carries up to ${workex.map((c) => c.maxPoints ?? "an unstated number of").join(" + ")} points. ${workex[0].note ?? ""}`.trim()
        : `Not at the shortlisting stage under the ${batch} policy. ${isCatOnly(policy) ? "The interview shortlist is ranked on CAT alone; work experience can count later, in the final merit list." : ""}`.trim(),
    },
    ...(general
      ? [
          {
            q: `What is the minimum CAT percentile for ${name}?`,
            a: `For General candidates (non-PwD) the minimum is ${general.overall ?? "not set"} overall${
              [general.varc, general.dilr, general.qa].some((v) => v !== null)
                ? `, with ${[general.varc, general.dilr, general.qa].map((v) => v ?? "no minimum").join(" / ")} in VARC / DILR / QA`
                : ""
            }, under the ${general.policyBatch} policy. It is a minimum to be considered, not the percentile at which calls stopped.`,
          },
        ]
      : []),
    {
      q: `Is this ${name}'s 2027-29 policy?`,
      a:
        policy.status === "published"
          ? `Yes. It is from ${name}'s admission policy for the 2027-29 batch, which admits through CAT 2026.`
          : `No. ${policy.statusReason ?? ""} The 2026-28 formula is shown until the new one is published, and may change.`,
    },
    {
      q: `Can I calculate my own ${name} composite score?`,
      a: blocked.length
        ? `Partly. These parts need figures ${name} does not publish: ${blocked.map((c) => c.label).join(", ")}. The IIM call predictor computes every other part from your marks.`
        : `Yes. Every part uses only your own figures. The IIM call predictor does it for you${
            policy.parts.some((p) => p.poolNormalisation) ? ", treating the pool normalisation as the maximum possible score" : ""
          }.`,
    },
  ];
}

function WorkedExample({ policy }: { policy: CompositePolicy }) {
  const result = evaluateComposite(policy, EXAMPLE_PROFILE);
  if (result.kind === "catOnly") {
    return (
      <p className="text-[14px] leading-7 text-slate-700">
        A candidate with {EXAMPLE_PROFILE_TEXT} who clears the minimums is ranked on 99 alone: academics and work experience do not
        change their place in the interview shortlist.
      </p>
    );
  }
  if (result.kind === "none") return null;
  const scored = result.scores;
  return (
    <>
      <p className="text-[14px] leading-7 text-slate-700">
        An illustrative candidate, not a real one: {EXAMPLE_PROFILE_TEXT}.
      </p>
      <TableWrap caption={`${policy.shortName} worked example`}>
        <thead>
          <tr>
            <Th>Component</Th>
            <Th className="text-right">Points</Th>
            <Th className="text-right">Max</Th>
          </tr>
        </thead>
        <tbody>
          {scored.map((s) => (
            <tr key={s.component.id}>
              <Td>{s.component.label}</Td>
              <Td className="text-right tabular-nums">
                {s.points !== null ? fmt(s.points) : <span className="text-slate-500">{s.missing === "not_computable" ? "Not computable" : "Not covered"}</span>}
              </Td>
              <Td className="text-right tabular-nums">{s.component.maxPoints ?? "—"}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {result.kind === "full" ? (
        <p className="mt-3 text-[14px] leading-7 text-slate-700">
          Estimated composite: <strong className="text-[#2F43F2]">{fmt(result.score)} out of {result.scale}</strong>.{" "}
          {result.assumesMaximum &&
            "Where the policy divides by a figure from the applicant pool, this divides by the maximum possible points instead, so the real figure can only be lower or equal."}
          {policy.poolNormalisation ? ` ${policy.poolNormalisation}` : ""}
        </p>
      ) : (
        <p className="mt-3 text-[14px] leading-7 text-slate-700">
          The parts marked &ldquo;not computable&rdquo; need figures {policy.shortName} does not publish, so no total can be
          given for this candidate.
        </p>
      )}
    </>
  );
}

export default function IimShortlistingCollege() {
  const { slug } = useParams<{ slug: string }>();
  const inst = getInstitute(slug);
  const policy = compositeFor(slug);
  const path = slug ? shortlistingPath(slug) : "";
  if (!inst || !policy || !isPublished(path)) {
    return <Navigate to={inst && isPublished(collegePath(inst.slug)) ? collegePath(inst.slug) : MBA_PATHS.shortlistingCriteria} replace />;
  }
  const name = inst.shortName;
  const batch = policy.policyBatch;
  const updated = formatDay(policy.source.retrievedAt);
  const crumbs = mbaCrumbs({ name: "Colleges", to: MBA_PATHS.colleges }, { name, to: collegePath(inst.slug) }, { name: "Shortlisting criteria" });
  const faqs = faqsFor(inst, policy);
  const cutoffRows = CATEGORIES.map((category) => ({
    category,
    nonPwd: thresholdRows(inst, category, false)[0],
    pwd: thresholdRows(inst, category, true)[0],
  }));
  const cutoffSource = cutoffRows.find((r) => r.nonPwd)?.nonPwd?.source;
  const seoTitle = policy.status === "published" ? `${name} Shortlisting Criteria ${batch}` : `${name} Shortlisting Criteria`;
  const jsonLd = [
    articleJsonLd({
      headline: `${name} shortlisting criteria: composite score formula (${batch} policy)`,
      description: policy.formulaSummary.slice(0, 300),
      path,
      dateModified: policy.source.retrievedAt,
    }),
    faqJsonLd(faqs),
    breadcrumbJsonLd(crumbs, path),
  ];

  return (
    <>
      <PageSEO
        title={seoTitle}
        description={`${name}'s official interview-shortlisting formula (${batch} policy): weights, point tables, CAT minimums by category and a worked example.`}
        canonical={path}
        jsonLd={jsonLd}
      />
      <PageShell>
        <Hero
          crumbs={crumbs}
          eyebrow={`Shortlisting criteria · ${STATUS_LABEL[policy.status]}`}
          title={`${name} Shortlisting Criteria: Composite Score Formula`}
          updated={updated}
          answer={
            <>
              <p>{policy.formulaSummary}</p>
              {policy.status !== "published" && (
                <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[13.5px] leading-6 text-amber-900">
                  This is the {batch} policy (CAT {policy.catYear}). {name}&rsquo;s 2027-29 policy was not published when we last
                  checked on {updated}; the formula may change.
                </p>
              )}
            </>
          }
        />
        <Container className="mt-8 space-y-12">
          <Section
            id="formula"
            title={`${name} shortlisting weights and point tables`}
            lead={<p>{policy.stageLabel}. Every weight below is from the policy linked under the table.</p>}
          >
            <CompositeFormula policy={policy} />
            <p className="mt-2">
              <Cite source={policy.source} />
            </p>
            {policy.extraSources.map((s) => (
              <p key={s.url} className="mt-1">
                <Cite source={s} prefix="Also" />
              </p>
            ))}
            {(policy.poolNormalisation || policy.conflicts.length > 0) && (
              <Card className="mt-4">
                {policy.poolNormalisation && (
                  <p className="text-[13.5px] leading-6 text-slate-700">
                    <strong>After the formula:</strong> {policy.poolNormalisation}
                  </p>
                )}
                {policy.conflicts.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-6 text-slate-600">
                    {policy.conflicts.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                )}
              </Card>
            )}
          </Section>

          <Section id="example" title="Worked example">
            <WorkedExample policy={policy} />
            <Card className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] leading-7 text-slate-700">
                Work out your own {name} composite, and every other IIM&rsquo;s, from your percentiles and marks.
              </p>
              <Link
                to={MBA_PATHS.callPredictor}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
              >
                Open the IIM call predictor
              </Link>
            </Card>
          </Section>

          <Section
            id="minimums"
            title={`${name} minimum CAT percentiles by category`}
            lead={<p>Overall, then VARC / DILR / QA. Candidates below these are not scored at all.</p>}
          >
            <TableWrap caption={`${name} minimum CAT percentiles`}>
              <thead>
                <tr>
                  <Th>Category</Th>
                  <Th>Non-PwD</Th>
                  <Th>PwD</Th>
                </tr>
              </thead>
              <tbody>
                {cutoffRows.map((r) => (
                  <tr key={r.category}>
                    <Td className="font-semibold">{r.category}</Td>
                    <Td>
                      <ThresholdCell records={r.nonPwd?.records ?? []} />
                    </Td>
                    <Td>
                      <ThresholdCell records={r.pwd?.records ?? []} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            {cutoffSource && (
              <p className="mt-2">
                <Cite source={cutoffSource} />
              </p>
            )}
            {inst.cutoffNotes && <p className="mt-2 text-[13px] leading-6 text-slate-600">{inst.cutoffNotes}</p>}
            <div className="mt-4">
              <MinimumsCaveat />
            </div>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Section>

          <Section id="more" title="More on IIM shortlisting">
            <p className="text-[14px] leading-7 text-slate-700">
              Compare every IIM&rsquo;s formula in the{" "}
              <Link to={MBA_PATHS.shortlistingCriteria} className="font-medium text-[#2F43F2] underline">
                IIM shortlisting criteria guide
              </Link>
              , or read the{" "}
              <Link to={collegePath(inst.slug)} className="font-medium text-[#2F43F2] underline">
                {name} profile
              </Link>{" "}
              for fees, intake and placements.
            </p>
          </Section>

          <MbaToolsNav />

          <RelatedMbaPages current={path} />

          <MbaConversion intent={`${name} shortlisting criteria enquiry`} formId="iim_shortlisting_criteria_college" />

          <SourcesList
            sources={[policy.source, ...policy.extraSources, ...(cutoffSource ? [cutoffSource] : [])]}
            intro={<>Official documents used on this page, last checked on {updated}.</>}
          />
        </Container>
      </PageShell>
    </>
  );
}
