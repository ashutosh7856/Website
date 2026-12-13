import { describe, expect, it } from "vitest";
import {
  fromStateCategory,
  isWomenQuota,
  stateItemsToCutoffRows,
  stateRoundLabel,
  stateRoundNumber,
  toStateCategory,
  type StateCutoffItem,
} from "@/lib/neetStateCutoffs";
import { groupCutoffRows } from "@/lib/neetCutoffGroups";

function item(over: Partial<StateCutoffItem>): StateCutoffItem {
  return {
    year: 2026,
    state: "Maharashtra",
    round: "R1",
    quota: "OPEN",
    category: "OPEN",
    course: "MBBS",
    collegeName: "GMC MUMBAI",
    collegeCode: "1101",
    openingRank: 1431,
    closingRank: 6376,
    allottedRows: 35,
    ...over,
  };
}

describe("state cut-off categories", () => {
  it("maps page codes to Maharashtra categories", () => {
    expect(toStateCategory("GN")).toBe("OPEN");
    expect(toStateCategory("OBC")).toBe("OBC");
    expect(toStateCategory("EWS")).toBe("EWS");
    expect(toStateCategory("GN-PH")).toBe("PWD-OPEN");
    expect(toStateCategory("OBC-PH")).toBe("PWD-OBC");
    expect(toStateCategory("SC-PH")).toBe("PWD-SC");
    expect(toStateCategory("SEBC")).toBe("SEBC");
    expect(toStateCategory("NTB")).toBe("NTB");
  });

  it("maps Maharashtra categories back to page codes", () => {
    expect(fromStateCategory("OPEN")).toBe("GN");
    expect(fromStateCategory("PWD-OPEN")).toBe("GN-PH");
    expect(fromStateCategory("PWD-ST")).toBe("ST-PH");
    expect(fromStateCategory("VJA")).toBe("VJA");
  });
});

describe("state cut-off rounds", () => {
  it("orders R1–R3, then stray, then special stray rounds", () => {
    const rounds = ["SSVR2", "R3", "SVR1", "R1", "SSVR1", "SVR3", "R2", "SVR2", "SSVR5"];
    const sorted = [...rounds].sort((a, b) => stateRoundNumber(a) - stateRoundNumber(b));
    expect(sorted).toEqual(["R1", "R2", "R3", "SVR1", "SVR2", "SVR3", "SSVR1", "SSVR2", "SSVR5"]);
    expect(sorted.map((r) => stateRoundLabel(stateRoundNumber(r)))).toEqual([
      "Round 1",
      "Round 2",
      "Round 3",
      "Stray 1",
      "Stray 2",
      "Stray 3",
      "Special stray 1",
      "Special stray 2",
      "Special stray 5",
    ]);
    expect(stateRoundNumber("r2")).toBe(2);
    expect(stateRoundNumber("Mop-up")).toBe(99);
  });
});

describe("state cut-off rows and groups", () => {
  it("maps rows, drops rows without a closing rank, keeps code and women's quota", () => {
    const rows = stateItemsToCutoffRows([
      item({}),
      item({ quota: "OPEN (W)", openingRank: 2077, closingRank: 6335 }),
      item({ round: "R2", closingRank: null }),
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      college: "GMC MUMBAI",
      college_code: "1101",
      quota: "OPEN",
      category: "GN",
      round: 1,
      round_label: "Round 1",
      opening_rank: 1431,
      closing_rank: 6376,
    });
    expect(isWomenQuota(rows[1].quota)).toBe(true);
    expect(isWomenQuota("SC (W)")).toBe(true);
    expect(isWomenQuota("OPEN")).toBe(false);
  });

  it("groups by college code + quota and puts the women's line after the main one", () => {
    const rows = stateItemsToCutoffRows([
      item({ quota: "OPEN (W)", closingRank: 6335 }),
      item({}),
      item({ round: "R3", closingRank: 9872 }),
      item({ round: "SVR1", closingRank: 12000 }),
      // Same college code, slightly different name in a later round: same line.
      item({ round: "R2", collegeName: "GMC  MUMBAI ", closingRank: 8317 }),
      item({ collegeName: "BJMC PUNE", collegeCode: "1110", closingRank: 5364 }),
      item({ collegeName: "BJMC PUNE", collegeCode: "1110", quota: "OPEN (W)", closingRank: 6161 }),
      item({ collegeName: "GMC NAGPUR", collegeCode: "1103", closingRank: 10502 }),
    ]);
    const groups = groupCutoffRows(rows);
    expect(groups.map((g) => [g.college, g.women])).toEqual([
      ["BJMC PUNE", false],
      ["BJMC PUNE", true],
      ["GMC MUMBAI", false],
      ["GMC MUMBAI", true],
      ["GMC NAGPUR", false],
    ]);
    const gmc = groups[2];
    expect([...gmc.byRound.keys()].sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
    expect(gmc.byRound.get(4)?.round_label).toBe("Stray 1");
  });
});
