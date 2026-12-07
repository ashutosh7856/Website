import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Cat2026Result from "@/pages/mba-public/Cat2026Result";
import IimShortlists2027 from "@/pages/mba-public/IimShortlists2027";
import MbaResourcesHub from "@/pages/mba-public/MbaResourcesHub";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import { MBA_PATHS, mbaPublishedRoutes } from "@/lib/mbaRoutes.mjs";
import { STATIC_ROUTES, routeToChangeFreq } from "../../scripts/site-routes.mjs";
import { CAT_2026_TIMELINE, milestoneStatus } from "@/content/cat2026Result";
import { IIM_SHORTLIST_ROWS, OTHER_SHORTLIST_ROWS, shortlistFormat } from "@/content/iimShortlists2027";
import { compositeFor } from "@/lib/iimCallPredictor";

/**
 * /cat-2026-result and /iim-shortlists-2027: status pages the team updates from
 * one data file each. These pin the SEO contract (title, canonical, FAQ schema
 * that matches the visible FAQ), the links the pages exist to send traffic to,
 * and that the data never claims a date it has no source for.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

function renderAt(path: string, el: ReactNode) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>{el}</MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
const hrefs = () => Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? "");
const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

/** FAQPage entries must be exactly the visible FAQ: same questions, same answers, same order. */
function expectFaqSchemaMatchesPage() {
  const faq = ld().find((n) => n?.["@type"] === "FAQPage");
  expect(faq).toBeTruthy();
  const section = screen.getByRole("heading", { name: "Frequently asked questions" }).closest("section")!;
  const qs = within(section).getAllByRole("heading", { level: 3 });
  expect(faq.mainEntity.map((e: { name: string }) => e.name)).toEqual(qs.map((h) => h.textContent));
  for (const [i, h] of qs.entries()) {
    expect(h.nextElementSibling?.textContent).toBe(faq.mainEntity[i].acceptedAnswer.text);
  }
  expect(qs.length).toBeGreaterThanOrEqual(6);
  expect(qs.length).toBeLessThanOrEqual(8);
}

afterEach(() => cleanup());

describe("registration", () => {
  it("both pages are published MBA routes, prerendered, and updated daily in the sitemap", () => {
    const published = mbaPublishedRoutes(MBA_SNAPSHOT);
    for (const p of [MBA_PATHS.catResult, MBA_PATHS.shortlists2027]) {
      expect(published).toContain(p);
      expect(STATIC_ROUTES).toContain(p);
      expect(routeToChangeFreq(p)).toBe("daily");
    }
  });

  it("the MBA resources hub links both pages", () => {
    renderAt(MBA_PATHS.resources, <MbaResourcesHub />);
    expect(hrefs()).toEqual(expect.arrayContaining([MBA_PATHS.catResult, MBA_PATHS.shortlists2027]));
  });
});

describe("/cat-2026-result", () => {
  it("has a short title, self-canonical, Article with real dates, BreadcrumbList and FAQ schema matching the page", async () => {
    renderAt(MBA_PATHS.catResult, <Cat2026Result />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await waitFor(() => expect(canonical()).toBe("https://procounsel.co.in/cat-2026-result/"));
    expect(document.title).toBe("CAT 2026 Result: Date, Scorecard & Next Steps | ProCounsel");
    const article = ld().find((n) => n?.["@type"] === "Article");
    expect(article.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(article.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ld().map((n) => n?.["@type"])).toContain("BreadcrumbList");
    expectFaqSchemaMatchesPage();
  });

  it("opens with a 40-60 word answer that says the result is awaited and where it will appear", () => {
    renderAt(MBA_PATHS.catResult, <Cat2026Result />);
    const answer = screen.getByText(/The CAT 2026 result has not been declared yet/);
    const words = answer.textContent!.trim().split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(40);
    expect(words).toBeLessThanOrEqual(60);
    expect(answer.textContent).toMatch(/iimcat\.ac\.in/);
  });

  it("shows every timeline step with a status, and the result itself as awaited", () => {
    renderAt(MBA_PATHS.catResult, <Cat2026Result />);
    const table = screen.getByRole("table", { name: /CAT 2026 result timeline/ });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(CAT_2026_TIMELINE.length);
    for (const row of rows) expect(row.textContent).toMatch(/Done|Open now|Awaited/);
    expect(within(table).getByText("CAT 2026 result").closest("tr")!.textContent).toMatch(/Awaited/);
  });

  it("links to the tools and pages for the first 72 hours", () => {
    renderAt(MBA_PATHS.catResult, <Cat2026Result />);
    expect(hrefs()).toEqual(
      expect.arrayContaining([
        "/cat-percentile-predictor",
        "/iim-call-predictor",
        "/mba-colleges/iim-cutoffs",
        "/mba-colleges/mba-colleges-at-90-percentile",
        "/mba-resources/how-to-prepare-for-gdpi-after-cat",
        "/mba-mock-interview",
        "/cat-2026-answer-key",
        "/iim-shortlists-2027",
        MBA_PATHS.counselling,
      ]),
    );
  });

  it("works out a dated window's status from the day: awaited, open, done", () => {
    const objections = CAT_2026_TIMELINE.find((m) => m.id === "objections")!;
    expect(milestoneStatus(objections, "2026-12-07")).toBe("awaited");
    expect(milestoneStatus(objections, "2026-12-08")).toBe("open");
    expect(milestoneStatus(objections, "2026-12-10")).toBe("open");
    expect(milestoneStatus(objections, "2026-12-11")).toBe("done");
  });

  it("every milestone cites a source and no future step claims a made-up date", () => {
    for (const m of CAT_2026_TIMELINE) {
      expect(m.source.url, m.id).toMatch(/^https:\/\//);
      if (m.id === "final-key") expect(m.when).toBe("Not announced");
    }
  });
});

describe("/iim-shortlists-2027", () => {
  it("has a short title, self-canonical, ItemList, BreadcrumbList and FAQ schema matching the page", async () => {
    renderAt(MBA_PATHS.shortlists2027, <IimShortlists2027 />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await waitFor(() => expect(canonical()).toBe("https://procounsel.co.in/iim-shortlists-2027/"));
    expect(document.title.length).toBeLessThanOrEqual(60);
    const types = ld().map((n) => n?.["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Article", "ItemList", "BreadcrumbList", "FAQPage"]));
    const list = ld().find((n) => n?.["@type"] === "ItemList");
    expect(list.numberOfItems).toBe(IIM_SHORTLIST_ROWS.length + OTHER_SHORTLIST_ROWS.length);
    expectFaqSchemaMatchesPage();
  });

  it("the data file covers every IIM in the snapshot, once", () => {
    expect(IIM_SHORTLIST_ROWS.map((r) => r.slug).sort()).toEqual(MBA_SNAPSHOT.institutes.map((i) => i.slug).sort());
    for (const r of [...IIM_SHORTLIST_ROWS, ...OTHER_SHORTLIST_ROWS]) {
      expect(r.updatedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (r.window) expect(r.window.source.url).toMatch(/^https:\/\//);
    }
  });

  it("lists all 21 IIMs with a status, an official policy link and a link to each profile", () => {
    renderAt(MBA_PATHS.shortlists2027, <IimShortlists2027 />);
    const table = screen.getByRole("table", { name: /IIM interview shortlist status/ });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(21);
    for (const row of rows) {
      expect(row.textContent).toMatch(/Awaited|Shortlist out|Interviews under way|Final offers out/);
      expect(row.querySelector('a[href^="https://"]')).not.toBeNull();
    }
    const links = hrefs();
    for (const i of MBA_SNAPSHOT.institutes) expect(links).toContain(`/mba-colleges/${i.slug}`);
    expect(links).toEqual(expect.arrayContaining([MBA_PATHS.shortlistingCriteria, MBA_PATHS.callPredictor, MBA_PATHS.counselling]));
  });

  it("an IIM without a 2027-29 policy says so instead of passing last year's process off as current", () => {
    renderAt(MBA_PATHS.shortlists2027, <IimShortlists2027 />);
    const table = screen.getByRole("table", { name: /IIM interview shortlist status/ });
    const lucknow = within(table).getByRole("link", { name: "IIM Lucknow" }).closest("tr")!;
    if (compositeFor("iim-lucknow")?.policyBatch !== "2027-29") {
      expect(lucknow.textContent).toMatch(/2027-29 policy not yet published/);
      expect(lucknow.textContent).toMatch(/2026-28 policy: WAT \+ PI/);
    }
    const ahmedabad = within(table).getByRole("link", { name: "IIM Ahmedabad" }).closest("tr")!;
    expect(ahmedabad.textContent).toMatch(/AWT \+ PI/);
    expect(ahmedabad.textContent).toMatch(/second week of January 2027/);
  });

  it("reads the interview format from each policy's stage, including common processes", () => {
    const fmt = (stageLabel: string, commonProcess: string | null = null) =>
      shortlistFormat({ stageLabel, commonProcess } as Parameters<typeof shortlistFormat>[0]);
    expect(fmt("Shortlist for the Analytical Writing Test (AWT) and Personal Interview (PI)")).toBe("AWT + PI");
    expect(fmt("Shortlisting for Personal Interview (PI) and Writing Ability Test (WAT)")).toBe("WAT + PI");
    expect(fmt("Shortlist for the common CAP Personal Interview (PI)", "CAP 2026")).toBe("PI through CAP 2026");
  });
});
