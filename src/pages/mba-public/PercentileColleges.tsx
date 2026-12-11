import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Cite,
  Container,
  FaqList,
  Hero,
  LinkChips,
  MbaConversion,
  MbaToolsNav,
  MinimumsCaveat,
  PageShell,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
  ThresholdCell,
} from "@/components/mba-public/MbaPublicUi";
import { MBA_CATEGORIES, type MbaCategory } from "@/api/mba";
import {
  CAT_PATTERN_PATH,
  IIM_CUTOFFS_PATH,
  MBA_INSTITUTES,
  MBA_SNAPSHOT_NOT_PUBLISHED,
  bandStatus,
  breadcrumbJsonLd,
  faqJsonLd,
  formatDay,
  institutePath,
  isPublished,
  itemListJsonLd,
  joinNames,
  mbaCrumbs,
  percentileRows,
  type Faq,
  CUTOFF_KIND_LABEL,
  type PercentileRow,
} from "@/lib/mbaPublic";
import { MBA_PATHS, MBA_PERCENTILES, percentilePath } from "@/lib/mbaRoutes.mjs";
import { CALL_PREDICTOR, GDPI_PLAN_PATH, LOW_ACADEMICS_PATH } from "@/content/mbaInterviewGuides";
import PercentileFilterBar from "@/components/mba-public/PercentileFilterBar";
import { trackEvent } from "@/lib/analytics";
import {
  DEFAULT_FILTERS,
  filterRows,
  filtersFromSearch,
  filtersToSearch,
  formatLakhShort,
  isFiltered,
  rowFacts,
  type FilterField,
  type PercentileFilters,
  type RowFacts,
} from "@/lib/percentileFilters";

const KIND_LABEL = CUTOFF_KIND_LABEL;

function RowName({ row }: { row: PercentileRow }) {
  return row.slug ? (
    <Link to={institutePath(row.slug)} className="font-semibold text-[#2F43F2] hover:underline">
      {row.name}
    </Link>
  ) : (
    <span className="font-semibold">{row.name}</span>
  );
}

/** City, total fee and median salary under the name, so a filtered row shows why it is there. */
function RowMeta({ facts }: { facts: RowFacts | undefined }) {
  if (!facts) return null;
  const parts = [
    facts.city,
    facts.feeTotal !== null ? `Fee ${formatLakhShort(facts.feeTotal)}` : null,
    facts.medianSalary !== null ? `Median salary ${formatLakhShort(facts.medianSalary)}` : null,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return <span className="mt-0.5 block text-[12px] text-slate-500">{parts.join(" · ")}</span>;
}

function BandTable({ rows, caption, facts }: { rows: PercentileRow[]; caption: string; facts: ReadonlyMap<string, RowFacts> }) {
  return (
    <TableWrap caption={caption}>
      <thead>
        <tr>
          <Th>Institute</Th>
          <Th>Overall · VARC / DILR / QA</Th>
          <Th>What the figure is</Th>
          <Th>Batch</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key}>
            <Td>
              <RowName row={r} />
              <RowMeta facts={facts.get(r.key)} />
            </Td>
            <Td>
              <ThresholdCell records={r.records} />
            </Td>
            <Td className="text-[13px]">
              <strong className="font-semibold text-slate-700">{KIND_LABEL[r.kind]}</strong>
              {/* r.notes holds the data team's research notes: not rendered. */}
              <span className="block">
                <Cite source={r.source} />
              </span>
            </Td>
            <Td className="text-[13px]">{r.batch || "—"}</Td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}

const MISSING_WORD: Record<FilterField, string> = { fee: "fee", salary: "median salary", state: "state" };

/**
 * One band's table after filtering. With no filter on it is exactly the full
 * table. Rows we cannot judge (no fee, salary or state in our data) are listed
 * under the table, never silently dropped.
 */
function FilteredBand({
  rows,
  caption,
  facts,
  filters,
}: {
  rows: PercentileRow[];
  caption: string;
  facts: ReadonlyMap<string, RowFacts>;
  filters: PercentileFilters;
}) {
  if (!isFiltered(filters)) return <BandTable rows={rows} caption={caption} facts={facts} />;
  const { shown, unknown } = filterRows(rows, (r) => facts.get(r.key)!, filters);
  const missing = joinNames([...new Set(unknown.flatMap((u) => u.missing))].map((m) => MISSING_WORD[m]));
  return (
    <>
      {shown.length > 0 ? (
        <BandTable rows={shown} caption={caption} facts={facts} />
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-4 py-3 text-[13.5px] text-slate-600">
          No programme in this group matches your filters.
        </p>
      )}
      {unknown.length > 0 && (
        <div className="mt-3 text-[13px] leading-6 text-slate-600">
          <p>
            <span className="font-medium text-slate-700">{missing.charAt(0).toUpperCase() + missing.slice(1)} not published</span>{" "}
            for these, so check them yourself:
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-2">
            {unknown.map(({ row }) => (
              <li key={row.key}>
                {row.slug ? (
                  <Link
                    to={institutePath(row.slug)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium text-[#2F43F2] hover:border-[#2F43F2]/40"
                  >
                    {row.name}
                  </Link>
                ) : (
                  <span className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-white px-3 text-slate-700">{row.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** A filter group is offered only when at least half the rows carry the figure it filters on. */
const ENOUGH_DATA = 0.5;

const pctWord = (p: number) => `${p} percentile`;
/** When this page's copy last changed (the figures carry their own verified date). */
const CONTENT_UPDATED = "2026-12-01";

export default function PercentileColleges({ p }: { p: number }) {
  const path = percentilePath(p);
  const crumbs = mbaCrumbs({ name: "MBA colleges", to: MBA_PATHS.colleges }, { name: `At ${pctWord(p)}` });

  const general = useMemo(() => percentileRows("General"), []);
  const facts = useMemo(() => new Map(general.map((r) => [r.key, rowFacts(r)] as const)), [general]);
  const factList = [...facts.values()];
  const showFee = factList.filter((f) => f.feeTotal !== null).length >= general.length * ENOUGH_DATA;
  const showSalary = factList.filter((f) => f.medianSalary !== null).length >= general.length * ENOUGH_DATA;
  const states = useMemo(() => {
    const count = new Map<string, number>();
    for (const f of facts.values()) if (f.state) count.set(f.state, (count.get(f.state) ?? 0) + 1);
    return [...count].map(([name, n]) => ({ name, count: n })).sort((a, b) => a.name.localeCompare(b.name));
  }, [facts]);

  // Filters are client state. The prerender and the first client render are
  // always the full, unfiltered list; a shared ?fee=…&state=… link is applied
  // only after mount, so hydration matches.
  const [filters, setFilters] = useState<PercentileFilters>(DEFAULT_FILTERS);
  useEffect(() => {
    const fromUrl = filtersFromSearch(window.location.search, states.map((s) => s.name));
    setFilters({ ...fromUrl, fee: showFee ? fromUrl.fee : "any", salary: showSalary ? fromUrl.salary : "any" });
  }, [p, states, showFee, showSalary]);
  const filtered = filterRows(general, (r) => facts.get(r.key)!, filters);

  const applyFilters = useCallback(
    (next: PercentileFilters, filter: "type" | "fee" | "salary" | "state" | "clear", value: string) => {
      setFilters(next);
      // Reflect the filters in the address bar without a router navigation:
      // the canonical stays the bare page URL, and no new URL is linked anywhere.
      const search = filtersToSearch(next, window.location.search);
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`);
      trackEvent("mba_percentile_filter", {
        percentile: p,
        filter,
        value,
        results: filterRows(general, (r) => facts.get(r.key)!, next).shown.length,
      });
    },
    [p, general, facts],
  );
  const onFilterChange = (key: "type" | "fee" | "salary" | "state", value: string) =>
    applyFilters({ ...filters, [key]: value }, key, value || "all");
  const onClear = () => applyFilters(DEFAULT_FILTERS, "clear", "all");

  const meets =general.filter((r) => bandStatus(r, p) === "meets");
  const below = general.filter((r) => bandStatus(r, p) === "below");
  const noOverall = general.filter((r) => bandStatus(r, p) === "no-overall");
  const iimMeets = meets.filter((r) => r.isIim);
  const iimNames = [...new Set(iimMeets.map((r) => r.name.replace(/ \(.*\)$/, "")))];
  const otherMeets = meets.filter((r) => !r.isIim);
  const iimCount = MBA_INSTITUTES.length;
  const institutesMeeting = new Set(meets.map((r) => r.slug ?? r.key.split(":")[0])).size;

  const byCategory = MBA_CATEGORIES.map((c) => {
    const rows = percentileRows(c.id as MbaCategory);
    const ok = rows.filter((r) => bandStatus(r, p) === "meets");
    return { category: c.label, total: rows.length, ok };
  });

  /** IIMs (not other programmes) whose minimum for each reserved category is at or below p. */
  const iimByCategory = MBA_CATEGORIES.filter((c) => c.id !== "General").map((c) => {
    const ok = percentileRows(c.id as MbaCategory).filter((r) => r.isIim && bandStatus(r, p) === "meets");
    return { category: c.label, count: new Set(ok.map((r) => r.slug ?? r.name)).size };
  });
  const iimsWithOverall = new Set(general.filter((r) => r.isIim && bandStatus(r, p) !== "no-overall").map((r) => r.slug ?? r.name)).size;
  const sectionalOnlyIims = [...new Set(noOverall.filter((r) => r.isIim).map((r) => r.name.replace(/ \(.*\)$/, "")))];
  const reservedHits = iimByCategory.filter((c) => c.count > 0);
  const reservedLine = reservedHits.length
    ? joinNames(
        reservedHits.map((c, i) =>
          i === 0
            ? `an ${c.category} candidate clears the published overall minimum at ${c.count} IIM${c.count === 1 ? "" : "s"}`
            : `an ${c.category} candidate at ${c.count}`,
        ),
      )
    : "";
  const verdict =
    iimNames.length === 0
      ? `Not in the General category: no IIM publishes a General overall minimum at or below ${p}.${reservedLine ? ` Reserved-category minimums are lower: at ${p}, ${reservedLine}.` : ""}`
      : iimNames.length >= Math.ceil(iimsWithOverall * 0.75)
        ? `Yes, you can be considered: as a General-category candidate, ${p} percentile clears the published overall minimum at ${iimNames.length} of the ${iimCount} IIMs, if your sectional percentiles clear too.`
        : `Possibly, at some IIMs: as a General-category candidate, ${p} percentile clears the published overall minimum at ${iimNames.length} of the ${iimCount} IIMs${iimNames.length <= 6 ? ` (${joinNames(iimNames)})` : ""}, if your sectional percentiles clear too.`;
  const notACall =
    "A minimum is not a call: each IIM ranks eligible applicants on a composite of CAT, academics, work experience and diversity, and the percentile at which calls go out is usually higher.";

  const siblings = MBA_PERCENTILES.filter((x) => x !== p && isPublished(percentilePath(x)));
  const sources = [...meets, ...below, ...noOverall].map((r) => r.source);

  const answer = (
    <>
    <p>
      <strong className="font-semibold text-[#0E1629]">Can you get an IIM with {pctWord(p)}?</strong> {verdict}
      {sectionalOnlyIims.length > 0 ? ` ${joinNames(sectionalOnlyIims)} ${sectionalOnlyIims.length > 1 ? "set" : "sets"} sectional minimums only, with no overall figure.` : ""} {notACall}
    </p>
    <p className="mt-3">
      At {pctWord(p)} in CAT, a General-category, non-PwD candidate is at or above the published overall minimum of{" "}
      {iimMeets.length === 0 ? "none" : `${iimNames.length}`} of the {iimCount} IIMs
      {iimNames.length > 0 && iimNames.length <= 6 ? ` (${joinNames(iimNames)})` : ""}
      {otherMeets.length > 0 ? `, and the published figure of ${otherMeets.length} other programme${otherMeets.length === 1 ? "" : "s"}` : ""}{" "}
      — {institutesMeeting} institutes in all. Sectional minimums still apply, and a published minimum or shortlisting
      figure is not admission: final selection uses a composite of academics, work experience and WAT/PI.
    </p>
    </>
  );

  const faqs: Faq[] = [
    {
      q: `Can I get an IIM with ${pctWord(p)}?`,
      a: `${verdict}${iimNames.length > 0 && iimNames.length <= 12 ? ` The IIMs: ${joinNames(iimNames)}.` : ""} ${notACall} Check your overall and sectional percentiles and category in the ${CALL_PREDICTOR.label}.`,
    },
    {
      q: `Can I get an IIM call with ${pctWord(p)} in the EWS, NC-OBC, SC or ST category?`,
      a: reservedLine
        ? `Reserved-category minimums are lower. At ${p}, the number of IIMs whose published overall minimum a non-PwD candidate clears is: ${iimByCategory.map((c) => `${c.category} ${c.count}`).join(", ")}. PwD minimums are lower still. Sectional minimums and composite scores still apply.`
        : `At ${p}, no IIM's published overall minimum is cleared in any category in our data. Check the full category tables on the IIM cut-offs page.`,
    },
    {
      q: `Can I get an IIM with ${pctWord(p)} and low 10th or 12th marks?`,
      a: "It depends on the IIM. Some set hard minimums for Class 10 and 12 marks; others score them in the shortlist, so lower marks cost points that a higher CAT score must make up; a few state no Class 10 or 12 minimum. Our guide to IIM calls with low academics sets out each policy.",
    },
    {
      q: `Is ${pctWord(p)} a good CAT score?`,
      a: `A ${p} percentile means you scored higher than about ${p}% of the candidates who took the test. Whether it is "good" depends on your category, sectional scores and the colleges you want: compare it with the official minimums below and with your academic and work-experience profile rather than with a single number.`,
    },
    {
      q: `Which MBA colleges accept ${pctWord(p)} in CAT?`,
      a: meets.length
        ? `In our verified data, ${institutesMeeting} institutes have a published General overall figure at or below ${p}: ${joinNames([...new Set(meets.map((r) => r.name.replace(/ \(.*\)$/, "")))].slice(0, 12))}${meets.length > 12 ? " and others listed on this page" : ""}. "Accept" here means your percentile clears their published figure; sectional minimums, academics and the interview still decide admission.`
        : `None of the institutes in our verified data publishes a General overall figure at or below ${p}. Reserved-category figures are lower, and many colleges outside this list use other exams or publish no CAT cut-off.`,
    },
    {
      q: `What should I do next with ${pctWord(p)}?`,
      a: "Check your exact overall and sectional percentiles in the CAT college predictor, shortlist programmes you clear with room to spare, then compare their fees and placements. If your list is thin, XAT, SNAP, NMAT, CMAT or MAH-CET open more colleges, and some of their dates are still ahead.",
    },
    {
      q: "Are these the actual cut-offs for an interview call?",
      a: "No. Most figures here are minimum eligibility thresholds that institutes publish in their admission policies. Institutes say the percentile needed for a call is usually higher and changes every year with the applicant pool. Where a source calls a figure a shortlisting or closing cut-off, the table says so.",
    },
  ];

  const description = `Can you get an IIM with ${pctWord(p)} in CAT? Which IIMs' and other MBA colleges' official minimums ${p} clears, by category, with sources.`;

  return (
    <>
      <PageSEO
        title={`MBA Colleges Accepting ${p} Percentile in CAT`}
        description={description}
        canonical={path}
        jsonLd={[
          breadcrumbJsonLd(crumbs, path),
          itemListJsonLd(
            `Programmes whose General overall CAT minimum is at or below ${p}`,
            meets.map((r) => ({ name: r.name, path: r.slug ? institutePath(r.slug) : null })),
          ),
          faqJsonLd(faqs),
        ]}
      />
      <PageShell>
        <Hero
          crumbs={crumbs}
          eyebrow="CAT percentile · college options"
          title={`MBA Colleges Accepting ${p} Percentile in CAT`}
          answer={answer}
          updated={formatDay(CONTENT_UPDATED)}
        >
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={CALL_PREDICTOR.to}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F43F2] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
            >
              Check your IIM chances: {CALL_PREDICTOR.label}
            </Link>
            <span className="text-[12.5px] text-slate-500">Your exact overall and sectional percentiles and category, against every IIM.</span>
          </div>
          {/* The sibling bands and the compare tool near the top, so a reader at
              a different percentile (and a crawler) reaches them in one step. */}
          {(siblings.length > 0 || isPublished(MBA_PATHS.compare)) && (
            <nav aria-label="Other CAT percentiles" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px]">
              <span className="text-slate-500">Other percentiles:</span>
              {siblings.map((x) => (
                <Link key={x} to={percentilePath(x)} className="font-medium text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]">
                  {x} percentile
                </Link>
              ))}
              {isPublished(MBA_PATHS.compare) && (
                <Link to={MBA_PATHS.compare} className="font-medium text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]">
                  Compare MBA colleges
                </Link>
              )}
            </nav>
          )}
        </Hero>

        <Container className="mt-8 space-y-12">
          {general.length > 1 && (
            <div className="space-y-4">
              <PercentileFilterBar
                filters={filters}
                onChange={onFilterChange}
                onClear={onClear}
                states={states}
                showFee={showFee}
                showSalary={showSalary}
                shownCount={filtered.shown.length}
                totalCount={general.length}
              />
              {isFiltered(filters) && filtered.shown.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-8 text-center sm:px-8">
                  <p className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">No programme matches all of these filters</p>
                  <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-6 text-slate-600">
                    Try a wider fee or salary band, or another state.
                    {filtered.unknown.length > 0 ? " Programmes whose figures we don’t hold are listed in each section below." : ""}
                  </p>
                  <button
                    type="button"
                    onClick={onClear}
                    className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#2F43F2] px-5 text-[14px] font-semibold text-white hover:bg-[#2335d0]"
                  >
                    Show all {general.length} programmes
                  </button>
                </div>
              )}
            </div>
          )}
          <Section
            id="meets"
            title={`Which MBA programmes' minimums does ${pctWord(p)} clear?`}
            lead={
              <p>
                General category, non-PwD. Each row is the latest official figure we hold; the overall value is in bold,
                then the sectional minimums. You must clear every one of them, not only the overall.
              </p>
            }
          >
            {meets.length ? (
              <FilteredBand rows={meets} facts={facts} filters={filters} caption={`Programmes whose General overall CAT figure is at or below ${p}`} />
            ) : (
              <p className="text-[14px] text-slate-700">
                None of the programmes we hold official figures for sets a General overall minimum at or below {p}.
              </p>
            )}
          </Section>

          {below.length > 0 && (
            <Section
              id="above"
              title={`Which programmes need more than ${pctWord(p)}?`}
              lead={<p>Their published General overall figure is above {p}, so this percentile is below their minimum.</p>}
            >
              <FilteredBand rows={below} facts={facts} filters={filters} caption={`Programmes whose General overall CAT figure is above ${p}`} />
            </Section>
          )}

          {noOverall.length > 0 && (
            <Section
              id="sectional-only"
              title="Which programmes set only sectional minimums?"
              lead={<p>These publish no General overall minimum, so eligibility depends on your sectional percentiles.</p>}
            >
              <FilteredBand rows={noOverall} facts={facts} filters={filters} caption="Programmes with sectional minimums only" />
            </Section>
          )}

          <Section id="how-to-read" title="What do these percentiles mean for your admission?">
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-[14px] leading-7 text-slate-700">
              <li>
                <strong>A published minimum or shortlisting figure is not admission.</strong> It decides only whether your
                application is considered or called for the next round.
              </li>
              <li>
                <strong>Final selection uses a composite score.</strong> Institutes combine the CAT score with Class X/XII
                and graduation marks, work experience, diversity factors and the written test (WAT) and personal
                interview (PI), each with its own published weights.
              </li>
              <li>
                <strong>Sectional minimums apply.</strong> Where an institute sets VARC, DILR or QA minimums, you must
                clear each one as well as the overall figure.
              </li>
              <li>
                <strong>The stage matters.</strong> Each row says whether the figure is a minimum to apply, a
                shortlisting cut-off or last year&rsquo;s final cut-off; they are not interchangeable.
              </li>
            </ul>
          </Section>

          {MBA_SNAPSHOT_NOT_PUBLISHED.length > 0 && (
            <Section
              id="no-official-cutoff"
              title="Which well-known schools publish no official CAT cut-off?"
              lead={
                <p>
                  We checked these institutes&rsquo; own documents and found no published CAT percentile cut-off, so they
                  are not placed in any band. They shortlist on their own composite criteria.
                </p>
              }
            >
              <ul className="flex flex-wrap gap-2 text-[13px]">
                {MBA_SNAPSHOT_NOT_PUBLISHED.map((x) => (
                  <li key={x.slug}>
                    {x.profileSlug && isPublished(institutePath(x.profileSlug)) ? (
                      <Link
                        to={institutePath(x.profileSlug)}
                        className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#2F43F2] hover:border-[#2F43F2]/40"
                      >
                        {x.name}
                      </Link>
                    ) : (
                      <span className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600">{x.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section
            id="by-category"
            title={`How does ${pctWord(p)} compare for reserved categories?`}
            lead={<p>Count of programmes whose overall minimum for the category (non-PwD) is at or below {p}.</p>}
          >
            <TableWrap caption={`Programmes within reach at ${p} percentile, by category`}>
              <thead>
                <tr>
                  <Th>Category</Th>
                  <Th className="text-right">Programmes at or below {p}</Th>
                  <Th>Institutes</Th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((c) => (
                  <tr key={c.category}>
                    <Td className="font-medium">{c.category}</Td>
                    <Td className="text-right tabular-nums">
                      {c.ok.length} of {c.total}
                    </Td>
                    <Td className="text-[13px]">{c.ok.length ? c.ok.map((r) => r.name).join(", ") : "—"}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-3 text-[13.5px] text-slate-600">
              Full category and PwD tables for every IIM:{" "}
              <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
                IIM CAT cut-offs
              </Link>
              .
            </p>
            <div className="mt-4">
              <MinimumsCaveat />
            </div>
          </Section>

          <Section id="next-steps" title="What should you do next at this percentile?">
            <LinkChips
              label="Next steps after CAT"
              items={[
                { to: CALL_PREDICTOR.to, label: `Check every IIM: ${CALL_PREDICTOR.label}` },
                ...(p <= 85 ? [{ to: MBA_PATHS.catPercentileOptions, label: "Options for a 50 to 85 percentile" }] : []),
                { to: LOW_ACADEMICS_PATH, label: "IIM calls with low 10th/12th marks or no work experience" },
                { to: GDPI_PLAN_PATH, label: "How to prepare for GDPI after CAT" },
                { to: MBA_PATHS.mockInterview, label: "Free AI mock interview" },
              ].filter((x) => isPublished(x.to))}
            />
          </Section>

          <Section id="other-percentiles" title="What about other percentiles?">
            <LinkChips
              label="Other percentile bands"
              items={siblings.map((x) => ({ to: percentilePath(x), label: `MBA colleges at ${x} percentile` }))}
            />
            <p className="mt-4 text-[13.5px] text-slate-600">
              Still preparing? The{" "}
              <Link to={CAT_PATTERN_PATH} className="font-medium text-[#2F43F2] underline">
                CAT exam pattern
              </Link>{" "}
              and the{" "}
              <Link to={MBA_PATHS.colleges} className="font-medium text-[#2F43F2] underline">
                list of MBA colleges
              </Link>{" "}
              are good next reads.
            </p>
          </Section>

          <Section id="faq" title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Section>

          <SourcesList sources={sources} />

          <MbaToolsNav current={path} />

          <MbaConversion intent={`MBA colleges at ${p} percentile`} formId="mba_percentile_page" />
        </Container>
      </PageShell>
    </>
  );
}
