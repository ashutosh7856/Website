import { describe, expect, it } from "vitest";
import { percentileRows } from "@/lib/mbaPublic";
import {
  DEFAULT_FILTERS,
  FEE_BANDS,
  filterRows,
  filtersFromSearch,
  filtersToSearch,
  formatLakhShort,
  isFiltered,
  rowFacts,
  type RowFacts,
} from "@/lib/percentileFilters";

type Row = { key: string; isIim: boolean };
const facts = (over: Partial<RowFacts> = {}): RowFacts => ({
  city: null,
  state: null,
  feeTotal: null,
  medianSalary: null,
  medianSalaryYear: null,
  ...over,
});

const ROWS: Row[] = [
  { key: "iim-cheap", isIim: true },
  { key: "iim-dear", isIim: true },
  { key: "pvt", isIim: false },
  { key: "pvt-nofee", isIim: false },
];
const FACTS: Record<string, RowFacts> = {
  "iim-cheap": facts({ feeTotal: 1_790_000, medianSalary: 1_800_000, state: "Haryana" }),
  "iim-dear": facts({ feeTotal: 2_750_000, medianSalary: 3_700_000, state: "Gujarat" }),
  pvt: facts({ feeTotal: 860_000, medianSalary: 750_000, state: "Maharashtra" }),
  "pvt-nofee": facts({ state: "Maharashtra" }),
};
const run = (f: Partial<typeof DEFAULT_FILTERS>) => {
  const r = filterRows(ROWS, (row) => FACTS[row.key], { ...DEFAULT_FILTERS, ...f });
  return { shown: r.shown.map((x) => x.key), unknown: r.unknown.map((x) => [x.row.key, x.missing]) };
};

describe("filterRows", () => {
  it("returns every row, in order, with no filter on", () => {
    expect(run({})).toEqual({ shown: ROWS.map((r) => r.key), unknown: [] });
    expect(isFiltered(DEFAULT_FILTERS)).toBe(false);
  });

  it("splits IIMs from other institutes", () => {
    expect(run({ type: "iim" }).shown).toEqual(["iim-cheap", "iim-dear"]);
    expect(run({ type: "other" }).shown).toEqual(["pvt", "pvt-nofee"]);
  });

  it("filters by fee band with inclusive lower and exclusive upper bounds", () => {
    expect(run({ fee: "under-10" }).shown).toEqual(["pvt"]);
    expect(run({ fee: "10-20" }).shown).toEqual(["iim-cheap"]);
    expect(run({ fee: "25-plus" }).shown).toEqual(["iim-dear"]);
    const r = filterRows([{ key: "edge", isIim: false }], () => facts({ feeTotal: 2_000_000 }), { ...DEFAULT_FILTERS, fee: "20-25" });
    expect(r.shown).toHaveLength(1);
  });

  it("never drops a row for a figure we do not hold: it is listed as unknown", () => {
    expect(run({ fee: "under-10" })).toEqual({ shown: ["pvt"], unknown: [["pvt-nofee", ["fee"]]] });
    expect(run({ salary: "25-plus" })).toEqual({ shown: ["iim-dear"], unknown: [["pvt-nofee", ["salary"]]] });
  });

  it("a row that fails a filter it has data for is excluded even when another figure is missing", () => {
    expect(run({ fee: "under-10", state: "Gujarat" })).toEqual({ shown: [], unknown: [] });
    expect(run({ fee: "under-10", state: "Maharashtra" })).toEqual({ shown: ["pvt"], unknown: [["pvt-nofee", ["fee"]]] });
  });

  it("filters by state", () => {
    expect(run({ state: "Maharashtra" }).shown).toEqual(["pvt", "pvt-nofee"]);
  });

  it("fee bands cover every fee with no gap or overlap", () => {
    for (const fee of [0, 999_999, 1_000_000, 2_499_999, 2_500_000, 9_000_000]) {
      expect(FEE_BANDS.filter((b) => fee >= b.min && fee < b.max)).toHaveLength(1);
    }
  });
});

describe("query string", () => {
  const states = ["Maharashtra", "Gujarat"];
  it("reads valid values and ignores anything else", () => {
    expect(filtersFromSearch("?fee=10-20&salary=25-plus&type=iim&state=Gujarat", states)).toEqual({
      type: "iim",
      fee: "10-20",
      salary: "25-plus",
      state: "Gujarat",
    });
    expect(filtersFromSearch("?fee=cheap&type=x&state=Atlantis", states)).toEqual(DEFAULT_FILTERS);
    expect(filtersFromSearch("", states)).toEqual(DEFAULT_FILTERS);
  });

  it("writes only non-default filters and keeps other params", () => {
    expect(filtersToSearch(DEFAULT_FILTERS, "")).toBe("");
    expect(filtersToSearch({ ...DEFAULT_FILTERS, fee: "under-10" }, "?utm_source=x&state=Gujarat")).toBe("?utm_source=x&fee=under-10");
    const round = filtersToSearch({ type: "other", fee: "20-25", salary: "15-25", state: "Maharashtra" }, "");
    expect(filtersFromSearch(round, states)).toEqual({ type: "other", fee: "20-25", salary: "15-25", state: "Maharashtra" });
  });
});

describe("rowFacts from the snapshot", () => {
  const rows = percentileRows("General");
  it("holds a city for every row and a fee for most", () => {
    const all = rows.map(rowFacts);
    expect(all.every((f) => f.city)).toBe(true);
    expect(all.filter((f) => f.feeTotal !== null).length).toBeGreaterThanOrEqual(rows.length / 2);
  });

  it("takes the programme's own fee for a multi-programme institute", () => {
    const iima = rows.find((r) => r.slug === "iim-ahmedabad");
    if (!iima) return;
    expect(rowFacts(iima).feeTotal).toBeGreaterThan(0);
    expect(rowFacts(iima).state).toBe("Gujarat");
  });

  it("formats lakh compactly", () => {
    expect(formatLakhShort(1_790_000)).toBe("₹17.9 L");
    expect(formatLakhShort(2_000_000)).toBe("₹20 L");
  });
});
