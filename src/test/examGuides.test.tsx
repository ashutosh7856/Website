import { describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
vi.mock("@/api/leads", () => ({ captureLead }));
vi.mock("@/api/academic", async (original) => {
  const actual = await original<typeof import("@/api/academic")>();
  return { ...actual, academicApi: { ...actual.academicApi, getColleges: vi.fn(() => new Promise(() => {})) } };
});
vi.mock("lottie-react", () => ({ default: () => null }));

import ExamGuidePage from "@/pages/exams/ExamGuidePage";
import ExamsHub from "@/pages/exams/ExamsHub";
import OtherPredictors from "@/components/predictors/OtherPredictors";
import { EXAM_GUIDES, type ExamGuide } from "@/content/examGuides";
import { EXAM_DATES } from "@/data/homeExams";
import { ADMISSION_YEAR } from "@/lib/admissionYear";
import { engineeringCollegesAccepting } from "@/lib/examGuideColleges";
import { EXAM_GUIDE_ROUTES, EXAM_GUIDE_SLUGS, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { SITEMAP_EXCLUDED_ROUTES, STATIC_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

/**
 * The exam guides (/exams and /exams/<slug>): real indexable pages for NEET
 * UG, JEE Main, JEE Advanced and MHT-CET, prerendered and in the sitemap,
 * with FAQPage + BreadcrumbList schema, honest dates (only announced ones, and
 * always the official site), and links to the predictors and colleges.
 */

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/exams" element={<ExamsHub />} />
            <Route path="/exams/:exam" element={<ExamGuidePage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

const jsonLd = () =>
  [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? "{}"));
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute("content");

/** All copy of a guide, with the announced dates (which come from EXAM_DATES) taken out. */
function copyOf(g: ExamGuide): string {
  let text = [
    g.title, g.description, g.h1, g.answer, ...g.overview, ...g.facts.map((f) => f.value),
    g.eligibility.intro, ...g.eligibility.points, g.pattern.intro, ...g.pattern.notes,
    ...g.dates.usual, ...g.acceptedBy, ...g.cutoffs, ...g.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  for (const d of g.dates.announced) {
    text = text.split(d.when).join("").split(d.when.replace(/^Session 1: /, "")).join("");
  }
  return text;
}

describe("exam guide routes", () => {
  it("has one guide per route slug", () => {
    expect(EXAM_GUIDES.map((g) => g.slug)).toEqual([...EXAM_GUIDE_SLUGS]);
  });

  it("prerenders the hub and every guide and submits them in the sitemap", () => {
    const prerendered = new Set(getPrerenderRoutes());
    for (const route of EXAM_GUIDE_ROUTES) {
      expect(STATIC_ROUTES).toContain(route);
      expect(prerendered.has(route), route).toBe(true);
      expect(SITEMAP_EXCLUDED_ROUTES.has(route), route).toBe(false);
    }
    expect(routeToPriority("/exams/neet-ug")).toBe("0.9");
  });
});

describe("exam guide copy", () => {
  // A day or month with a year ("20 January 2027", "April 2027"). Rules such as
  // "17 years on 31 December" are not exam dates and carry no year.
  const SPECIFIC_DATE = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+20\d\d\b/i;

  it.each(EXAM_GUIDES.map((g) => [g.slug, g] as const))("%s states no dated event outside the announced dates", (_slug, g) => {
    expect(copyOf(g)).not.toMatch(SPECIFIC_DATE);
  });

  it("only shows announced dates that are in EXAM_DATES or quoted from a linked official notice", () => {
    for (const g of EXAM_GUIDES) {
      for (const d of g.dates.announced) {
        if (d.source) expect(d.source, d.event).toMatch(/^https:\/\//);
        else expect(EXAM_DATES.some((e) => e.long === d.when), d.event).toBe(true);
      }
    }
  });

  it.each(EXAM_GUIDES.map((g) => [g.slug, g] as const))("%s links to an https official site and has FAQs", (_slug, g) => {
    expect(g.officialSite.url).toMatch(/^https:\/\//);
    expect(g.faqs.length).toBeGreaterThanOrEqual(5);
    expect(g.title.length).toBeLessThanOrEqual(65);
    expect(g.description.length).toBeLessThanOrEqual(230);
  });

  it("gives every guide a unique title, description and H1", () => {
    for (const key of ["title", "description", "h1"] as const) {
      expect(new Set(EXAM_GUIDES.map((g) => g[key])).size).toBe(EXAM_GUIDES.length);
    }
  });
});

describe("exam guide page", () => {
  it.each(EXAM_GUIDES.map((g) => [g.slug, g] as const))("/exams/%s renders an indexable guide with schema", async (slug, g) => {
    renderAt(examGuidePath(g.slug));
    expect(await screen.findByRole("heading", { level: 1, name: g.h1 })).toBeInTheDocument();
    await waitFor(() => expect(canonical()).toBe(`https://procounsel.co.in/exams/${slug}/`));
    expect(robots()).toMatch(/^index/);

    const ld = jsonLd();
    const faq = ld.find((s) => s["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(g.faqs.length);
    expect(faq.mainEntity[0].name).toBe(g.faqs[0].q);
    const crumbs = ld.find((s) => s["@type"] === "BreadcrumbList");
    expect(crumbs.itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Entrance exams", g.name]);

    for (const id of ["overview", "eligibility", "pattern", "dates", "colleges", "cutoffs", "faq"]) {
      expect(document.getElementById(id), id).not.toBeNull();
    }
    // Dates point at the official site in one short line.
    const dates = document.getElementById("dates")!;
    expect(dates).toHaveTextContent(/Check the official website for the latest dates/);
    expect(dates).not.toHaveTextContent(/last checked|as announced/i);
    expect(within(dates).getAllByRole("link", { name: new RegExp(g.officialSite.label) })[0]).toHaveAttribute("href", g.officialSite.url);

    // Every predictor/tool for the exam is a real link.
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const tool of g.tools) expect(hrefs).toContain(tool.to);
  });

  it("shows the announced JEE Main session dates from our data", async () => {
    const entry = EXAM_DATES.find((e) => e.name === `JEE Main ${ADMISSION_YEAR}`);
    renderAt("/exams/jee-main");
    await screen.findByRole("heading", { level: 1 });
    const dates = document.getElementById("dates")!;
    if (entry?.start) expect(dates).toHaveTextContent(entry.long);
    else expect(dates).toHaveTextContent(/not announced yet/);
  });

  it("says NEET UG dates are not announced and gives the usual timeline instead", async () => {
    renderAt("/exams/neet-ug");
    await screen.findByRole("heading", { level: 1 });
    const dates = document.getElementById("dates")!;
    expect(dates).toHaveTextContent(/not announced yet/);
    expect(dates).toHaveTextContent(/Usual timeline, based on recent years/);
  });

  it("links JEE Main and MHT-CET to the directory colleges that accept them", async () => {
    for (const [slug, examId] of [["jee-main", "JEE_MAIN"], ["mht-cet", "MHT_CET"]] as const) {
      const { unmount } = renderAt(examGuidePath(slug));
      await screen.findByRole("heading", { level: 1 });
      const colleges = engineeringCollegesAccepting(examId);
      expect(colleges.length).toBeGreaterThan(0);
      const section = document.getElementById("colleges")!;
      const hrefs = [...section.querySelectorAll("a")].map((a) => a.getAttribute("href"));
      for (const c of colleges) expect(hrefs).toContain(c.href);
      unmount();
    }
  });

  it("the CUET guides show the free counselling strip; guides without a strip show none", async () => {
    renderAt("/exams/cuet-ug");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByTestId("predictor-partner-strip")).toHaveAttribute("data-exam", "cuetug");
    cleanup();
    renderAt("/exams/cuet-pg");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByTestId("predictor-partner-strip")).toHaveAttribute("data-exam", "cuetpg");
    cleanup();
    renderAt("/exams/clat");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByTestId("predictor-partner-strip")).not.toBeInTheDocument();
  });

  it("sends an unknown exam to the hub", async () => {
    renderAt("/exams/not-an-exam");
    expect(await screen.findByRole("heading", { level: 1, name: /Entrance Exams/ })).toBeInTheDocument();
  });
});

describe("links into the exam guides", () => {
  it("the hub links every guide and the CAT guide", async () => {
    renderAt("/exams");
    await screen.findByRole("heading", { level: 1 });
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const slug of EXAM_GUIDE_SLUGS) expect(hrefs).toContain(examGuidePath(slug));
    expect(hrefs).toContain("/mba-entrance-exams/cat");
  });

  it("every predictor page's 'other predictors' block is real links, including the exam guides", () => {
    render(
      <MemoryRouter>
        <OtherPredictors currentPath="/jee-rank-predictor" />
      </MemoryRouter>,
    );
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/jee-college-predictor");
    for (const slug of EXAM_GUIDE_SLUGS) expect(hrefs).toContain(examGuidePath(slug));
  });
});
