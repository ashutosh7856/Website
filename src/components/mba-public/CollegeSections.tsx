import { Link } from "react-router-dom";
import { Cite, MinimumsCaveat, TableWrap, Td, Th, ThresholdCell } from "@/components/mba-public/MbaPublicUi";
import { SelectionTimeline } from "@/components/mba-public/PartnerCollegeUi";
import { MBA_CATEGORIES, type ProgramDetail } from "@/api/mba";
import type { CatCutoffRecord, ExamCutoff, MbaCollege } from "@/data/mbaSnapshotTypes";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import {
  IIM_CUTOFFS_PATH,
  formatDuration,
  formatInr,
  institutePath,
  isPublished,
  programsWithCutoffs,
  thresholdRows,
} from "@/lib/mbaPublic";
import { TAB_ROW, bandFor, examShort } from "@/lib/mbaCollegeText";
import { DEFAULT_COMPARE, comparePath } from "@/lib/mbaCompare";
import {
  COLLEGE_TABS,
  MBA_PATHS,
  collegeTabPath,
  collegeTabsFor,
  percentilePath,
  shortlistingPath,
} from "@/lib/mbaRoutes.mjs";

/**
 * Pieces shared by an MBA college's profile page and its tab pages
 * (/mba-colleges/<slug>/fees, /cutoff, /placements, /admission).
 */

// ── Tabs and "On this page" ─────────────────────────────────────────────────



/**
 * The row of a college's pages: Overview, then each tab its data supports, then
 * the IIM shortlisting page and Compare where published. Scrolls sideways on
 * phones. Every link is a real <a href>, so each tab page is crawlable.
 */
export function CollegeTabNav({ inst, active }: { inst: MbaCollege; active: "overview" | string }) {
  const tabs = collegeTabsFor(MBA_SNAPSHOT, inst);
  const items: { id: string; label: string; to: string }[] = [
    { id: "overview", label: "Overview", to: institutePath(inst.slug) },
    ...COLLEGE_TABS.filter((t) => tabs.includes(t.id) && isPublished(collegeTabPath(inst.slug, t.id))).map((t) => ({
      id: t.id,
      label: t.label,
      to: collegeTabPath(inst.slug, t.id),
    })),
  ];
  if (isPublished(shortlistingPath(inst.slug))) {
    items.push({ id: "shortlisting", label: "Shortlisting criteria", to: shortlistingPath(inst.slug) });
  }
  if (isPublished(MBA_PATHS.compare)) {
    items.push({
      id: "compare",
      label: "Compare",
      to: comparePath([inst.slug, ...DEFAULT_COMPARE.filter((x) => x !== inst.slug)].slice(0, 3)),
    });
  }
  if (items.length < 2) return null;
  return (
    <nav aria-label={`${inst.shortName} pages`} className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        <ul className={TAB_ROW}>
          {items.map((t) => (
            <li key={t.id} className="shrink-0">
              <Link
                to={t.to}
                aria-current={t.id === active ? "page" : undefined}
                className={`inline-flex items-center border-b-2 px-3 py-3 text-[13.5px] font-semibold whitespace-nowrap ${
                  t.id === active
                    ? "border-[#2F43F2] text-[#2F43F2]"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** A short table of contents for long pages: anchors to the sections that are on the page. */
export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  if (items.length < 3) return null;
  return (
    <nav aria-label="On this page" className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-slate-500">On this page</p>
      <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-[14px] sm:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex gap-2">
            <span className="w-5 shrink-0 text-right tabular-nums text-slate-400">{i + 1}.</span>
            <a href={`#${it.id}`} className="font-medium text-[#2F43F2] hover:underline">
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// ── Programmes ──────────────────────────────────────────────────────────────

function FactRow({
  label,
  value,
  note,
  source,
}: {
  label: string;
  value: string;
  note: string | null;
  source: ProgramDetail["feeSource"];
}) {
  return (
    <tr>
      <Td className="w-[36%] font-medium text-slate-600 sm:w-[170px]">{label}</Td>
      <Td>
        <span className="font-semibold tabular-nums text-[#0E1629]">{value}</span>
        {note && <span className="mt-1 block text-[12.5px] leading-5 text-slate-500">{note}</span>}
        {source && (
          <span className="mt-1 block">
            <Cite source={source} />
          </span>
        )}
      </Td>
    </tr>
  );
}

export function ProgramFacts({ program }: { program: ProgramDetail }) {
  return (
    <div>
      <h3 className="mb-2 font-[Poppins] text-[16px] font-semibold">{program.name}</h3>
      <TableWrap caption={`${program.name} key facts`} fit>
        <tbody>
          <FactRow
            label="Duration"
            value={formatDuration(program.durationYears) ?? "Not published"}
            note={null}
            source={null}
          />
          <FactRow label="Total programme fee" value={formatInr(program.feeTotal)} note={program.feeNote} source={program.feeSource} />
          <FactRow
            label="Intake"
            value={program.intake === null ? "Not published" : `${program.intake} seats`}
            note={program.intakeNote}
            source={program.intakeSource}
          />
          <FactRow
            label={program.medianSalaryYear ? `Median salary (${program.medianSalaryYear})` : "Median salary"}
            value={program.medianSalary === null ? "Not published" : `${formatInr(program.medianSalary)} per year`}
            note={program.salaryNote}
            source={program.salarySource}
          />
        </tbody>
      </TableWrap>
    </div>
  );
}

// ── Cut-offs ────────────────────────────────────────────────────────────────

/** The minimum CAT percentiles by category from an IIM's admission policy (inst.cutoffs). */
export function CutoffMinimums({ inst }: { inst: MbaCollege }) {
  const codes = programsWithCutoffs(inst);
  const isIim = inst.group === "IIM";
  return (
    <div className="space-y-6">
      {codes.map((code) => {
        const nonPwd = MBA_CATEGORIES.map((c) => thresholdRows(inst, c.id, false).find((r) => r.programCode === code)!);
        const pwdRows = MBA_CATEGORIES.map((c) => thresholdRows(inst, c.id, true).find((r) => r.programCode === code)!);
        const program = inst.programs.find((p) => p.code === code);
        const latest = nonPwd[0];
        // Cut-off records' `notes` are the data team's research notes (how a row
        // was coded, conflicts between documents), not copy: they are never
        // rendered. What a reader needs is in the table and the cited policy.
        return (
          <div key={code}>
            {codes.length > 1 && <h3 className="mb-2 font-[Poppins] text-[16px] font-semibold">{program?.name ?? code}</h3>}
            <TableWrap caption={`${inst.shortName} ${code} minimum CAT percentiles by category`}>
              <thead>
                <tr>
                  <Th>Category</Th>
                  <Th>Non-PwD</Th>
                  <Th>PwD</Th>
                </tr>
              </thead>
              <tbody>
                {MBA_CATEGORIES.map((c, i) => (
                  <tr key={c.id}>
                    <Td className="font-medium">{c.label}</Td>
                    <Td>
                      <ThresholdCell records={nonPwd[i].records} />
                    </Td>
                    <Td>
                      <ThresholdCell records={pwdRows[i].records} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <p className="mt-2 text-[12.5px] text-slate-500">
              Policy batch {latest.policyBatch}. <Cite source={latest.source} />
            </p>
          </div>
        );
      })}
      {inst.cutoffNotes && <p className="text-[13px] leading-6 text-slate-600">{inst.cutoffNotes}</p>}
      <MinimumsCaveat />
      {isIim && (
        <p className="text-[13.5px] text-slate-600">
          Compare with every IIM in the{" "}
          <Link to={IIM_CUTOFFS_PATH} className="font-medium text-[#2F43F2] underline">
            IIM CAT cut-offs table
          </Link>
          .
        </p>
      )}
      {isIim && isPublished(MBA_PATHS.callPredictor) && (
        <p className="text-[13.5px] text-slate-600">
          Clearing the minimum gets you ranked on {inst.shortName}&rsquo;s composite score:{" "}
          {isPublished(shortlistingPath(inst.slug)) ? (
            <Link to={shortlistingPath(inst.slug)} className="font-medium text-[#2F43F2] underline">
              {inst.shortName} shortlisting criteria and weights
            </Link>
          ) : (
            <Link to={MBA_PATHS.shortlistingCriteria} className="font-medium text-[#2F43F2] underline">
              how each IIM shortlists
            </Link>
          )}
          . Estimate yours with the{" "}
          <Link to={MBA_PATHS.callPredictor} className="font-medium text-[#2F43F2] underline">
            IIM call predictor
          </Link>
          .
        </p>
      )}
    </div>
  );
}

const STAGE_LABEL: Record<CatCutoffRecord["kind"], string> = {
  minimum: "Minimum to apply",
  shortlisting: "Shortlisting",
  closing: "Closing",
  final: "Final admission",
};

const pct = (v: number | null) => (v === null ? "—" : v.toFixed(2).replace(/\.?0+$/, ""));

/** A college's published CAT cut-offs: stage, programme, category, overall and sectionals, each sourced. */
export function PublishedCutoffTable({ inst, records }: { inst: MbaCollege; records: CatCutoffRecord[] }) {
  const sectional = records.some((r) => r.varc !== null || r.dilr !== null || r.qa !== null);
  const sources = records.map((r) => r.source).filter((s, i, all) => all.findIndex((o) => o.url === s.url) === i);
  // records' `notes` are internal research notes and are not rendered (see CutoffMinimums).
  return (
    <div>
      <TableWrap caption={`${inst.shortName} CAT cut-offs, ${records[0]?.label ?? ""}`}>
        <thead>
          <tr>
            <Th>Stage</Th>
            <Th>Programme</Th>
            <Th>Category</Th>
            <Th className="text-right">Overall</Th>
            {sectional && (
              <>
                <Th className="text-right">VARC</Th>
                <Th className="text-right">DILR</Th>
                <Th className="text-right">QA</Th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {records.map((r, i) => (
            <tr key={`${r.kind}-${r.programme}-${r.category}-${r.pwd}-${r.gender}-${i}`}>
              <Td>{STAGE_LABEL[r.kind]}</Td>
              <Td>{r.programme ?? "—"}</Td>
              <Td>
                {r.category}
                {r.pwd ? " (PwD)" : ""}
                {r.gender ? ` · ${r.gender}` : ""}
              </Td>
              <Td className="text-right font-semibold tabular-nums">{pct(r.overall)}</Td>
              {sectional && (
                <>
                  <Td className="text-right tabular-nums">{pct(r.varc)}</Td>
                  <Td className="text-right tabular-nums">{pct(r.dilr)}</Td>
                  <Td className="text-right tabular-nums">{pct(r.qa)}</Td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <p className="mt-2 text-[12.5px] text-slate-500">
        {records[0]?.label}.{" "}
        {sources.map((s) => (
          <span key={s.url} className="mr-2">
            <Cite source={s} />
          </span>
        ))}
      </p>
    </div>
  );
}

const EXAM_STAGE: Record<string, string> = {
  final: "Closing (last admitted)",
  shortlisting: "Shortlisting cut-off",
  minimum: "Minimum to apply",
};

/**
 * Official cut-offs on an exam other than CAT (SNAP, MAH-CET CAP, XAT, NMAT, CMAT),
 * as the institute or the admission authority publishes them. Each figure is a
 * percentile on that exam's own scale, so the table says which exam it is on.
 * Notes are research notes and are not rendered (as in PublishedCutoffTable).
 */
export function ExamCutoffTable({ inst, records }: { inst: MbaCollege; records: ExamCutoff[] }) {
  const exams = [...new Set(records.map((r) => examShort(r.examId)))];
  const sources = records.map((r) => r.source).filter((s, i, all) => all.findIndex((o) => o.url === s.url) === i);
  return (
    <div>
      <TableWrap caption={`${inst.shortName} ${exams.join(" and ")} cut-offs`}>
        <thead>
          <tr>
            <Th>Exam</Th>
            <Th>Category / seats</Th>
            <Th>Batch</Th>
            <Th>Stage</Th>
            <Th className="text-right">Percentile</Th>
          </tr>
        </thead>
        <tbody>
          {records.map((r, i) => (
            <tr key={`${r.examId}-${r.category}-${r.batch}-${i}`}>
              <Td>{examShort(r.examId)}</Td>
              <Td>{r.category}</Td>
              <Td>{r.batch ?? "—"}</Td>
              <Td>{(r.stage && EXAM_STAGE[r.stage]) ?? "Published cut-off"}</Td>
              <Td className="text-right font-semibold tabular-nums">{pct(r.overall)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <p className="mt-2 text-[12.5px] text-slate-500">
        Percentiles on each exam&rsquo;s own scale, not CAT percentiles.{" "}
        {sources.map((s) => (
          <span key={s.url} className="mr-2">
            <Cite source={s} />
          </span>
        ))}
      </p>
    </div>
  );
}

/** The percentile band page a General overall figure falls in, as a sentence (or null). */
export function BandLink({ overall }: { overall: number | null }) {
  const band = bandFor(overall);
  if (band === null) return null;
  return (
    <p className="text-[13.5px] text-slate-600">
      See every MBA college whose minimum is within reach at{" "}
      <Link to={percentilePath(band)} className="font-medium text-[#2F43F2] underline">
        {band} percentile
      </Link>
      .
    </p>
  );
}

// ── Selection ───────────────────────────────────────────────────────────────

export function SelectionSteps({ inst, timeline = false }: { inst: MbaCollege; timeline?: boolean }) {
  return (
    <>
      {timeline ? (
        <SelectionTimeline stages={inst.selectionProcess} />
      ) : (
        <ol className="space-y-3">
          {inst.selectionProcess.map((st) => (
            <li key={st.stage} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-[Poppins] text-[15.5px] font-semibold">
                Stage {st.stage}: {st.name}
              </h3>
              {st.weightage && <p className="mt-1 text-[13px] font-medium text-slate-700">Weightage: {st.weightage}</p>}
              {st.detail && <p className="mt-1.5 text-[13.5px] leading-6 text-slate-600">{st.detail}</p>}
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2">
        <Cite source={inst.selectionSource} />
      </p>
    </>
  );
}

// ── Peers ───────────────────────────────────────────────────────────────────

export interface PeerRow {
  slug: string;
  name: string;
  value: number;
  /** "Total fee" or "Median salary (2025)". */
  detail: string | null;
  /** The peer's own tab page when published, else its profile. */
  to: string;
}

/** "How does X compare?": the college itself highlighted among its peers, sorted by the figure. */
export function PeerTable({
  inst,
  rows,
  caption,
  valueLabel,
  format,
}: {
  inst: MbaCollege;
  rows: PeerRow[];
  caption: string;
  valueLabel: string;
  format: (v: number) => string;
}) {
  return (
    <TableWrap caption={caption} fit>
      <thead>
        <tr>
          <Th>College</Th>
          <Th className="text-right">{valueLabel}</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.slug} className={r.slug === inst.slug ? "bg-[#EEF0FE]" : undefined}>
            <Td>
              {r.slug === inst.slug ? (
                <span className="font-semibold">{r.name}</span>
              ) : (
                <Link to={r.to} className="font-medium text-[#2F43F2] hover:underline">
                  {r.name}
                </Link>
              )}
              {r.detail && <span className="block text-[12px] text-slate-500">{r.detail}</span>}
            </Td>
            <Td className="text-right font-semibold tabular-nums">{format(r.value)}</Td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}
