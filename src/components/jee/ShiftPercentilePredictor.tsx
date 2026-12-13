import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { CANDIDATES } from "@/content/jeeMarksVsPercentile";
import { JEE_SHIFT_SESSIONS, type JeeShift } from "@/content/jeeShiftPercentile";
import { bandEstimates, formatPercentile, formatPercentileRange, formatRank, formatRankRange, MAX_MARKS, rankFromPercentile } from "@/lib/jeeMarksPercentile";
import {
  formatPointMarks,
  MIN_MARKS,
  overallEstimate,
  PAPER_LEVEL_LABEL,
  paperLevel,
  parseMarks,
  shiftEstimate,
  shiftLabel,
  type ShiftEstimate,
} from "@/lib/jeeShiftPercentile";
import { trackEvent } from "@/lib/analytics";

/**
 * Pick a JEE Main 2026 session and shift (or "not sure"), type marks from
 * −75 to 300 → percentile and rank ranges, plus that shift's published points.
 * Same markup on the server and the first client render (no URL or storage
 * reads), so prerendered HTML hydrates cleanly.
 */

type Mode = 1 | 2 | "overall";

const BANDS = bandEstimates();

const MODES: { value: Mode; label: string }[] = [
  { value: 1, label: "Session 1 · Jan" },
  { value: 2, label: "Session 2 · Apr" },
  { value: "overall", label: "Not sure of my shift" },
];

function formatEstimatePercentile(e: ShiftEstimate): string {
  return e.below ? `Below ${formatPercentile(e.percentile.high, "high")}` : formatPercentileRange(e.percentile);
}

const chip =
  "inline-flex min-h-11 items-center justify-center rounded-xl border px-3 text-[14.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/30";
const chipOn = "border-[#2F43F2] bg-[#2F43F2] text-white";
const chipOff = "border-slate-200 bg-white text-slate-700 hover:border-[#2F43F2]/40 hover:text-[#2F43F2]";

export default function ShiftPercentilePredictor() {
  const id = useId();
  const [mode, setMode] = useState<Mode>("overall");
  const [shiftIds, setShiftIds] = useState<Record<1 | 2, string>>({
    1: JEE_SHIFT_SESSIONS[0].shifts[0].id,
    2: JEE_SHIFT_SESSIONS[1].shifts[0].id,
  });
  const [value, setValue] = useState("");

  const session = mode === "overall" ? null : JEE_SHIFT_SESSIONS.find((s) => s.session === mode)!;
  const shift: JeeShift | null = session ? (session.shifts.find((s) => s.id === shiftIds[session.session]) ?? session.shifts[0]) : null;

  const text = value.trim();
  const marks = text === "" ? null : parseMarks(text);
  const estimate = marks === null ? null : shift ? shiftEstimate(shift, marks) : overallEstimate(marks);
  const invalid = text !== "" && text !== "-" && !estimate;

  const onBlur = () => {
    if (!estimate) return;
    const bucket = Math.floor(estimate.marks / 20) * 20;
    trackEvent("jee_shift_percentile_calculated", {
      shift: shift?.id ?? "overall",
      marks_bucket: estimate.marks < 0 ? "below 0" : `${bucket}-${Math.min(bucket + 19, MAX_MARKS)}`,
    });
  };

  const flipSign = () => setValue((v) => (v.startsWith("-") ? v.slice(1) : `-${v}`));

  // Group a session's shifts by exam day for the picker.
  const days = session
    ? session.shifts.reduce<{ day: string; weekday: string; shifts: JeeShift[] }[]>((acc, s) => {
        const last = acc[acc.length - 1];
        if (last && last.day === s.day) last.shifts.push(s);
        else acc.push({ day: s.day, weekday: s.weekday, shifts: [s] });
        return acc;
      }, [])
    : [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#2F43F2]/25 bg-white p-5 shadow-[0_1px_2px_rgba(14,22,41,0.04),0_8px_24px_-12px_rgba(47,67,242,0.25)] sm:p-7">
        <fieldset>
          <legend className="text-[15px] font-semibold text-slate-800">When did you write the exam?</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {MODES.map((m) => (
              <button
                key={String(m.value)}
                type="button"
                aria-pressed={mode === m.value}
                onClick={() => setMode(m.value)}
                className={`${chip} ${mode === m.value ? chipOn : chipOff} ${m.value === "overall" ? "col-span-2 sm:col-span-1" : ""}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </fieldset>

        {session && (
          <fieldset className="mt-5">
            <legend className="text-[15px] font-semibold text-slate-800">Your shift</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {days.map((d) => (
                <div key={d.day} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2">
                  <span className="w-[68px] shrink-0 pl-1 text-[13.5px] leading-tight text-slate-600">
                    <span className="block font-semibold text-slate-800">{d.day}</span>
                    {d.weekday}
                  </span>
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    {[1, 2].map((n) => {
                      const s = d.shifts.find((x) => x.shift === n);
                      if (!s) return <span key={n} aria-hidden />;
                      const on = shift?.id === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={on}
                          aria-label={`${d.day} Shift ${n}`}
                          onClick={() => setShiftIds((prev) => ({ ...prev, [session.session]: s.id }))}
                          className={`${chip} ${on ? chipOn : chipOff}`}
                        >
                          Shift {n}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-start">
          <div>
            <label htmlFor={`${id}-marks`} className="block text-[15px] font-semibold text-slate-800">
              Your marks out of {MAX_MARKS}
            </label>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={flipSign}
                aria-label={text.startsWith("-") ? "Make marks positive" : "Make marks negative"}
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-[18px] font-semibold text-slate-700 transition-colors hover:border-[#2F43F2]/50 hover:text-[#2F43F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/30"
              >
                ±
              </button>
              <input
                id={`${id}-marks`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="done"
                maxLength={4}
                placeholder="e.g. 150"
                value={value}
                onChange={(e) => {
                  const raw = e.target.value.replace(/^[−–]/, "-");
                  const negative = raw.trimStart().startsWith("-");
                  setValue(`${negative ? "-" : ""}${raw.replace(/[^\d]/g, "").slice(0, 3)}`);
                }}
                onBlur={onBlur}
                aria-invalid={invalid || undefined}
                aria-describedby={`${id}-help`}
                className="block h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 text-[18px] tabular-nums text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/20"
              />
            </div>
            <p id={`${id}-help`} className={`mt-2 text-[13.5px] ${invalid ? "text-rose-700" : "text-slate-500"}`}>
              {invalid ? `Enter whole marks from −${Math.abs(MIN_MARKS)} to ${MAX_MARKS}.` : "+4 right, −1 wrong. Use ± for a negative score."}
            </p>
          </div>

          <div aria-live="polite" className="min-h-[132px] rounded-xl bg-[#F5F7FF] p-4 sm:p-5">
            {estimate ? (
              <>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-[13px] font-medium text-slate-500">Estimated percentile</dt>
                    <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                      {formatEstimatePercentile(estimate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[13px] font-medium text-slate-500">Approximate rank</dt>
                    <dd className="mt-1 font-[Poppins] text-[22px] font-semibold tabular-nums text-[#0E1629]">
                      {formatRankRange(estimate.rank)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-[14px] leading-6 text-slate-600">
                  {shift
                    ? `What ${estimate.marks} marks reached in the ${shift.day} Shift ${shift.shift} paper of 2026. A 2027 shift of similar difficulty should land close to this.`
                    : `What ${estimate.marks} marks reached across all shifts of 2025 and 2026. Pick your shift for a narrower range.`}{" "}
                  <Link to="/jee-college-predictor" className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] hover:underline">
                    See colleges for this rank
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </p>
              </>
            ) : (
              <p className="text-[15px] leading-7 text-slate-600">
                {shift
                  ? `Enter your marks to see the percentile they reached in the ${shift.day} Shift ${shift.shift} paper and the rank that points to.`
                  : "Enter your marks to see the percentile range they reached in past sessions and the rank that points to."}
              </p>
            )}
          </div>
        </div>
      </div>

      {shift ? <ShiftTable shift={shift} marks={estimate?.marks ?? null} /> : <OverallTable marks={estimate?.marks ?? null} />}
    </div>
  );
}

function ShiftTable({ shift, marks }: { shift: JeeShift; marks: number | null }) {
  const level = paperLevel(shift);
  // The row the typed marks surely reached.
  const hit = marks === null ? null : shift.points.find((p) => p.maxMarks <= marks)?.percentile ?? null;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">{shiftLabel(shift)}, 2026</h3>
        <p className="text-[14px] text-slate-600">
          Paper: <span className="font-semibold text-slate-800">{PAPER_LEVEL_LABEL[level]}</span>
        </p>
      </div>
      <TableWrap caption={`Marks vs percentile, ${shift.day} 2026 Shift ${shift.shift}`} fit>
        <thead>
          <tr>
            <Th>Percentile</Th>
            <Th>Marks</Th>
            <Th className="text-right">Rank (approx.)</Th>
          </tr>
        </thead>
        <tbody className="text-[14.5px]">
          {shift.points.map((p) => (
            <tr key={p.percentile} className={hit === p.percentile ? "bg-[#F5F7FF]" : undefined}>
              <Td className="font-semibold tabular-nums">{p.percentile}</Td>
              <Td className="tabular-nums">{formatPointMarks(p)}</Td>
              <Td className="text-right tabular-nums">{formatRank(rankFromPercentile(p.percentile))}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
        Marks that reached each percentile in this shift, from published analyses of the 2026 result. Rank uses{" "}
        {CANDIDATES.label} candidates.
      </p>
    </div>
  );
}

function OverallTable({ marks }: { marks: number | null }) {
  return (
    <div>
      <h3 className="mb-3 font-[Poppins] text-[17px] font-semibold text-[#0E1629]">All shifts, 2025 and 2026</h3>
      <TableWrap caption="JEE Main marks vs estimated percentile and rank, all shifts" fit>
        <thead>
          <tr>
            <Th>Marks</Th>
            <Th>Percentile</Th>
            <Th className="text-right">Rank (approx.)</Th>
          </tr>
        </thead>
        <tbody className="text-[14.5px]">
          {BANDS.map((b) => (
            <tr key={b.min} className={marks !== null && marks >= b.min && marks <= b.max ? "bg-[#F5F7FF]" : undefined}>
              <Td className="whitespace-nowrap font-semibold tabular-nums">
                {b.min}–{b.max}
              </Td>
              <Td className="tabular-nums">{formatPercentileRange(b.percentile)}</Td>
              <Td className="text-right tabular-nums">{formatRankRange(b.rank)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <p className="mt-3 max-w-3xl text-[14px] leading-6 text-slate-500">
        Wide on purpose: each row covers every shift. Rank uses {CANDIDATES.label} candidates.
      </p>
    </div>
  );
}
