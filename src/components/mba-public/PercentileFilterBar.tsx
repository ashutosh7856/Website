import { useId } from "react";
import {
  FEE_BANDS,
  SALARY_BANDS,
  TYPE_OPTIONS,
  isFiltered,
  type FeeBand,
  type PercentileFilters,
  type SalaryBand,
} from "@/lib/percentileFilters";

type Key = "type" | "fee" | "salary" | "state";

/** One labelled row of toggle chips; exactly one is pressed. */
function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span id={id} className="w-28 shrink-0 text-[13px] font-medium text-slate-600">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.id)}
              className={`inline-flex min-h-11 items-center rounded-lg border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/40 ${
                on
                  ? "border-[#2F43F2] bg-[#2F43F2]/[0.07] text-[#2F43F2]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The filter bar above the percentile tables. It renders the same buttons in
 * the prerender and on the client; only the pressed state changes after a
 * student uses it.
 */
export default function PercentileFilterBar({
  filters,
  onChange,
  onClear,
  states,
  showFee,
  showSalary,
  shownCount,
  totalCount,
}: {
  filters: PercentileFilters;
  onChange: (key: Key, value: string) => void;
  onClear: () => void;
  states: { name: string; count: number }[];
  showFee: boolean;
  showSalary: boolean;
  shownCount: number;
  totalCount: number;
}) {
  const stateId = useId();
  const active = isFiltered(filters);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="font-[Poppins] text-[16px] font-semibold">Narrow the list</h2>
      <div className="mt-4 space-y-4">
        <ChipGroup label="Institute" options={TYPE_OPTIONS} value={filters.type} onChange={(v) => onChange("type", v)} />
        {showFee && (
          <ChipGroup<FeeBand>
            label="Total fee"
            options={[{ id: "any", label: "Any" }, ...FEE_BANDS]}
            value={filters.fee}
            onChange={(v) => onChange("fee", v)}
          />
        )}
        {showSalary && (
          <ChipGroup<SalaryBand>
            label="Median salary"
            options={[{ id: "any", label: "Any" }, ...SALARY_BANDS]}
            value={filters.salary}
            onChange={(v) => onChange("salary", v)}
          />
        )}
        {states.length > 1 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <label htmlFor={stateId} className="w-28 shrink-0 text-[13px] font-medium text-slate-600">
              State
            </label>
            <select
              id={stateId}
              value={filters.state}
              onChange={(e) => onChange("state", e.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13.5px] text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F43F2]/40 sm:w-72"
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.count})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-[13px] text-slate-500">
        <p aria-live="polite">
          {active ? `Showing ${shownCount} of ${totalCount} programmes` : `All ${totalCount} programmes`}
        </p>
        {active && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-11 items-center font-medium text-[#2F43F2] underline decoration-[#2F43F2]/30 underline-offset-2 hover:decoration-[#2F43F2]"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
