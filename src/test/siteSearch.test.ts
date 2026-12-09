import { describe, expect, it } from "vitest";
import { getPrerenderRoutes } from "../../scripts/site-routes.mjs";
import { searchSite, siteIndex, type SiteCategory } from "@/lib/siteSearch";
import { POPULAR_SEARCHES } from "@/components/layout/searchKeyboard";
import { buildDirectory, matchesQuery, queryTokens } from "@/lib/collegeDirectory";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import type { DirectorySource } from "@/lib/collegeDirectory";

const titles = (query: string, category: SiteCategory) => searchSite(query).find((g) => g.category === category)?.hits.map((h) => h.title) ?? [];
const urls = (query: string) => searchSite(query).flatMap((g) => g.hits.map((h) => h.url));

describe("site search index", () => {
  it("links only to pages the site publishes", () => {
    const published = new Set(getPrerenderRoutes());
    const missing = [...new Set(siteIndex().map((e) => e.url))].filter((u) => !published.has(u));
    expect(missing).toEqual([]);
  });

  it("has no duplicate entry in a category", () => {
    const keys = siteIndex().map((e) => `${e.category} ${e.url} ${e.title}`);
    expect(keys.length).toBe(new Set(keys).size);
  });
});

describe("searchSite", () => {
  it("JEE shows JEE Main and JEE Advanced first among exams", () => {
    expect(titles("JEE", "exam").slice(0, 2).sort()).toEqual(["JEE Advanced", "JEE Main"]);
    expect(searchSite("jee")[0].category).toBe("exam");
  });

  it("NEET shows the NEET exam and its admission pages", () => {
    expect(titles("neet", "exam")[0]).toBe("NEET UG");
    expect(urls("neet")).toEqual(expect.arrayContaining(["/neet-cutoffs", "/neet-counselling", "/neet-college-predictor"]));
  });

  it("CAT shows the CAT exam and MBA tools", () => {
    const groups = searchSite("CAT");
    expect(groups[0].category).toBe("exam");
    expect(groups[0].hits[0].url).toBe("/mba-entrance-exams/cat");
    expect(urls("cat")).toEqual(expect.arrayContaining(["/cat-college-predictor", "/cat-percentile-predictor"]));
  });

  it("matches partial and mixed-case words", () => {
    expect(titles("Mht", "exam")[0]).toBe("MHT-CET");
    expect(titles("mhtcet", "exam")[0]).toBe("MHT-CET");
    expect(urls("neet cutoffs")).toContain("/neet-cutoffs");
    expect(urls("neet cut off")).toContain("/neet-cutoffs");
  });

  it("finds colleges by name, acronym and nickname", () => {
    expect(urls("coep")[0]).toMatch(/^\/(college-details|mba-colleges)\//);
    expect(titles("iim ahmedabad", "college")[0]).toMatch(/IIM Ahmedabad/i);
    expect(urls("spjain")).toEqual(expect.arrayContaining([expect.stringMatching(/^\/mba-colleges\/spjimr/)]));
  });

  it("ignores filler words such as 'colleges in'", () => {
    expect(urls("MBA colleges in Pune")[0]).toBe("/mba-colleges-in/pune");
    expect(urls("best mba colleges in bangalore")).toContain("/mba-colleges-in/bangalore");
  });

  it("finds admission topics", () => {
    expect(urls("mba fees")).toContain("/mba-fees");
    expect(urls("scholarship")).toContain("/mba-resources/mba-scholarships");
    expect(urls("deadlines")).toEqual(expect.arrayContaining(["/admissions/deadlines", "/mba-admission-deadlines"]));
    expect(urls("eligibility")).toContain("/mba-eligibility");
  });

  it("finds courses", () => {
    expect(urls("mbbs")).toContain("/mbbs-colleges");
    expect(urls("llb")).toContain("/law-counselling");
    expect(urls("btech")).toContain("/engineering-counselling");
  });

  it("returns nothing for nonsense and for an empty query", () => {
    expect(searchSite("zzqqxx")).toEqual([]);
    expect(searchSite("   ")).toEqual([]);
  });

  it("every popular search finds something", () => {
    for (const q of POPULAR_SEARCHES) expect(searchSite(q).length, q).toBeGreaterThan(0);
  });
});

describe("/colleges search words", () => {
  const all = buildDirectory(COLLEGES_SNAPSHOT as unknown as DirectorySource[]);

  it("drops filler words, but keeps them when nothing else is typed", () => {
    expect(queryTokens("Best MBA colleges in Pune")).toEqual(["mba", "pune"]);
    expect(queryTokens("colleges")).toEqual(["colleges"]);
  });

  it("'MBA colleges in Pune' (a See all link) lists Pune MBA colleges", () => {
    const hits = all.filter((c) => matchesQuery(c, "MBA colleges in Pune"));
    expect(hits.length).toBeGreaterThan(3);
    expect(hits.every((c) => c.stream === "mba" && /pune/i.test(`${c.city}`))).toBe(true);
  });
});
