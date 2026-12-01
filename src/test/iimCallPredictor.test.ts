import { describe, expect, it } from "vitest";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import {
  COMPOSITE_POLICIES,
  EXAMPLE_PROFILE,
  checkMinimum,
  compositeFor,
  countByStatus,
  evaluateComposite,
  leadSummary,
  policyScale,
  predictCalls,
  scoreRule,
  shareSummary,
  validateProfile,
  EMPTY_PROFILE_DRAFT,
  type Profile,
} from "@/lib/iimCallPredictor";

/**
 * The composite math, checked by hand against each policy's own tables (no
 * policy prints a numerical worked example, so the expected figures below are
 * worked out from the quoted tables in procounsel-neet-api data/mba/composite).
 */

const inst = (slug: string) => MBA_SNAPSHOT.institutes.find((i) => i.slug === slug)!;

const BASE: Profile = {
  overall: 99,
  varc: 98,
  dilr: 98,
  qa: 98,
  category: "General",
  pwd: false,
  gender: "Male",
  class10: 92,
  class12: 85,
  graduation: 75,
  discipline: "engineering",
  workexMonths: 24,
};

describe("data coverage", () => {
  it("has one formula for each of the 21 IIMs, and no quotes in the bundle", () => {
    expect(COMPOSITE_POLICIES).toHaveLength(MBA_SNAPSHOT.institutes.length);
    for (const i of MBA_SNAPSHOT.institutes) expect(compositeFor(i.slug), i.slug).toBeDefined();
    expect(JSON.stringify(COMPOSITE_POLICIES)).not.toMatch(/"quotes?"/);
  });

  it("every formula cites an official source with a URL", () => {
    for (const c of COMPOSITE_POLICIES) {
      expect(c.source.kind).toBe("official");
      expect(c.source.url).toMatch(/^https?:\/\//);
    }
  });

  it("a policy with no published weights gives no composite, never a guess", () => {
    for (const slug of ["iim-nagpur", "iim-rohtak", "iim-udaipur"]) {
      expect(compositeFor(slug)!.status).toBe("not_published");
      expect(evaluateComposite(compositeFor(slug), BASE).kind).toBe("none");
    }
  });
});

describe("rules", () => {
  it("bands respect the policy's > and >= exactly", () => {
    const bands = { type: "bands" as const, bands: [{ lte: 55, points: 1 }, { gt: 55, lte: 60, points: 2 }, { gt: 90, points: 10 }] };
    expect(scoreRule(bands, 55)).toBe(1);
    expect(scoreRule(bands, 55.01)).toBe(2);
    expect(scoreRule(bands, 75)).toBeNull(); // not covered by these bands: no points invented
    expect(scoreRule(bands, 90.01)).toBe(10);
  });
});

describe("IIM Ahmedabad 2027-29: 0.65 × CAT/100 + 0.35 × AR/38", () => {
  it("scores the application rating from Tables 1-2 and the gender points", () => {
    // AR = 10 (X 92) + 8 (XII 85) + 5 (grad 75) + 0.2 × (24 − 11) = 2.6 + 0 (male) = 25.6
    const r = evaluateComposite(compositeFor("iim-ahmedabad"), BASE);
    expect(r.kind).toBe("full");
    if (r.kind !== "full") return;
    expect(r.scores.map((s) => s.points)).toEqual([99, 10, 8, 5, 2.6, 0]);
    // 65 × 0.99 + 35 × 25.6 / 38
    expect(r.score).toBeCloseTo(87.93, 2);
    expect(r.scale).toBe(100);
    expect(r.assumesMaximum).toBe(true);
  });

  it("a non-male candidate gets 3 more AR points", () => {
    const male = evaluateComposite(compositeFor("iim-ahmedabad"), BASE);
    const female = evaluateComposite(compositeFor("iim-ahmedabad"), { ...BASE, gender: "Female" });
    if (male.kind !== "full" || female.kind !== "full") throw new Error("expected full");
    expect(female.score - male.score).toBeCloseTo((35 * 3) / 38, 2);
  });

  it("work experience: 0 below 12 months, capped at 5 above 36", () => {
    const ar = (months: number) => {
      const r = evaluateComposite(compositeFor("iim-ahmedabad"), { ...BASE, workexMonths: months });
      return r.kind === "full" ? r.scores.find((s) => s.component.id === "workex")!.points : null;
    };
    expect(ar(11)).toBe(0);
    expect(ar(12)).toBe(0.2);
    expect(ar(36)).toBe(5);
    expect(ar(60)).toBe(5);
  });

  it("the illustrative profile on the criteria page scores 86.09", () => {
    // AR = 8 (X 90) + 8 (XII 88) + 5 (grad 78) + 2.6 + 0 = 23.6 → 64.35 + 35 × 23.6 / 38
    const r = evaluateComposite(compositeFor("iim-ahmedabad"), EXAMPLE_PROFILE);
    expect(r.kind === "full" && r.score).toBeCloseTo(86.09, 2);
  });
});

describe("IIM Shillong 2026-28: 65% CAT + 35% NARS (ARS out of 44)", () => {
  it("scores Tables 2-3", () => {
    // ARS = 9 (X 92) + 8 (XII 85) + 4 (grad 75) + 10 (24 months) = 31
    const r = evaluateComposite(compositeFor("iim-shillong"), BASE);
    expect(r.kind).toBe("full");
    if (r.kind !== "full") return;
    expect(r.score).toBeCloseTo(64.35 + (35 * 31) / 44, 2);
  });
});

describe("IIM Sambalpur 2026-28: pre-PI score out of 75", () => {
  it("adds CAT (0.31 overall + 0.03 per section), academics, interpolated work-ex and gender", () => {
    const p: Profile = { ...BASE, overall: 95, varc: 90, dilr: 92, qa: 94, gender: "Female" };
    // CAT 29.45 + 2.7 + 2.76 + 2.82 = 37.73; X 92 → 3; XII 85 → 2.25; grad 75 → 1; 24 months → 15; female → 5
    const r = evaluateComposite(compositeFor("iim-sambalpur"), p);
    expect(r.kind).toBe("full");
    if (r.kind !== "full") return;
    expect(r.score).toBeCloseTo(63.98, 2);
    expect(r.scale).toBe(75);
    expect(r.assumesMaximum).toBe(false);
  });

  it("without sectional percentiles the composite is not computed", () => {
    const r = evaluateComposite(compositeFor("iim-sambalpur"), { ...BASE, varc: null });
    expect(r.kind).toBe("partial");
  });
});

describe("IIM Calcutta 2027-29: out of 85, CAT part not computable", () => {
  it("gives the academic and gender points, never a total", () => {
    const r = evaluateComposite(compositeFor("iim-calcutta"), BASE);
    expect(r.kind).toBe("partial");
    if (r.kind !== "partial") return;
    const pts = Object.fromEntries(r.scores.map((s) => [s.component.id, s.points]));
    expect(pts).toEqual({ cat_scaled: null, class10: 10, class12: 15, gender: 0 });
    expect(policyScale(r.policy)).toBe(85);
  });
});

describe("CAT-only shortlists (CAP, JAP, IIM Mumbai)", () => {
  it.each(["iim-bodh-gaya", "iim-jammu", "iim-sirmaur", "iim-kashipur", "iim-raipur", "iim-ranchi", "iim-tiruchirappalli", "iim-mumbai"])(
    "%s ranks on the CAT percentile alone",
    (slug) => {
      expect(evaluateComposite(compositeFor(slug), BASE)).toMatchObject({ kind: "catOnly", overall: 99 });
    },
  );
});

describe("minimum check (mirrors the API's POST /eligibility)", () => {
  it("meets, below on a section, and can't tell without sectionals", () => {
    const a = inst("iim-ahmedabad");
    const meets = checkMinimum(a, { ...BASE, overall: 96, varc: 90, dilr: 90, qa: 90 });
    expect(meets.status).toBe("meets");
    expect(meets.record?.overall).toBe(95);
    expect(checkMinimum(a, { ...BASE, overall: 96, varc: 80, dilr: 90, qa: 90 })).toMatchObject({ status: "below", failedOn: ["VARC"] });
    expect(checkMinimum(a, { ...BASE, varc: null, dilr: null, qa: null })).toMatchObject({
      status: "unknown",
      notChecked: ["VARC", "DILR", "QA"],
    });
  });

  it("uses the gender row where the policy splits minimums by gender", () => {
    const jammu = inst("iim-jammu");
    const genders = new Set(jammu.cutoffs.filter((c) => c.category === "General" && !c.pwd).map((c) => c.gender));
    expect(genders.has("Female")).toBe(true);
    expect(checkMinimum(jammu, { ...BASE, gender: "Female" }).record?.gender).toBe("Female");
    expect(checkMinimum(jammu, { ...BASE, gender: "Male" }).record?.gender).toBe("Male");
  });

  it("IIM Sambalpur: General men need 85 with 12+ months of relevant work experience, else 90 (same rule as the API)", () => {
    const s = inst("iim-sambalpur");
    const at = (overall: number, workexMonths: number, gender: Profile["gender"] = "Male") =>
      checkMinimum(s, { ...BASE, overall, workexMonths, gender });
    expect(at(86, 12)).toMatchObject({ status: "meets", record: { overall: 85, minWorkExMonths: 12 } });
    expect(at(86, 11)).toMatchObject({ status: "below", failedOn: ["overall"], record: { overall: 90 } });
    expect(at(90, 0).status).toBe("meets");
    expect(at(85, 0, "Female")).toMatchObject({ status: "meets", record: { overall: 85, gender: "Female" } });
    // The policy's wording covers men and women only.
    expect(at(99, 24, "Transgender").status).toBe("unknown");
  });

  it("says can't tell where the policy has no row for the category", () => {
    const r = checkMinimum(inst("iim-shillong"), { ...BASE, category: "NC-OBC" });
    expect(r.status).toBe("unknown");
    expect(r.reason).toMatch(/publishes no minimum for NC-OBC/);
  });
});

describe("prediction", () => {
  it("lists every IIM in NIRF Management rank order, never by how far a minimum is cleared", () => {
    const rows = predictCalls({ ...BASE, overall: 97 });
    expect(rows).toHaveLength(21);
    const ranks = rows.map((r) => r.nirfRank ?? Infinity);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(rows[0].inst.slug).toBe("iim-ahmedabad");
    // IIM Visakhapatnam's minimum (82) is far below IIM Ahmedabad's (95); it still comes after it.
    const at = (slug: string) => rows.findIndex((r) => r.inst.slug === slug);
    expect(at("iim-ahmedabad")).toBeLessThan(at("iim-visakhapatnam"));
    const c = countByStatus(rows);
    expect(c.meets + c.unknown + c.below).toBe(21);
  });

  it("the lead summary carries the profile and the count; the share line carries no figures", () => {
    const rows = predictCalls(BASE);
    const s = leadSummary(BASE, rows);
    expect(s).toMatch(/^CAT 99 %ile \(VARC 98, DILR 98, QA 98\), General, Male; X 92%, XII 85%, grad 75% \(Engineering \/ Technology\); 24 months work-ex → clears official minimums at \d+ of 21 IIMs \(estimate\)$/);
    expect(shareSummary(rows)).not.toMatch(/99|92%|85%/);
  });
});

describe("form validation", () => {
  it("requires the overall percentile, academics, gender, discipline and work-ex; sectionals are optional", () => {
    const { profile, errors } = validateProfile(EMPTY_PROFILE_DRAFT);
    expect(profile).toBeUndefined();
    expect(Object.keys(errors).sort()).toEqual(["class10", "class12", "discipline", "gender", "graduation", "overall", "workexMonths"]);
    const ok = validateProfile({
      ...EMPTY_PROFILE_DRAFT,
      overall: "98.5",
      gender: "Female",
      class10: "90",
      class12: "88",
      graduation: "75",
      discipline: "commerce",
      workexMonths: "0",
    });
    expect(ok.profile).toMatchObject({ overall: 98.5, varc: null, workexMonths: 0, gender: "Female" });
    expect(validateProfile({ ...EMPTY_PROFILE_DRAFT, overall: "101" }).errors.overall).toMatch(/between 0 and 100/);
  });
});
