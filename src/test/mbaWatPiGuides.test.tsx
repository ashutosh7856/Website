import { describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MbaGuidePage from "@/pages/mba-public/MbaGuidePage";
import MbaResourcesHub from "@/pages/mba-public/MbaResourcesHub";
import { MBA_GUIDES } from "@/content/mbaGuides";
import { GDPI_PLAN_PATH, TELL_ME_PATH, WHY_MBA_PATH } from "@/content/mbaInterviewGuides";
import {
  IIM_CAP_PATH,
  QUESTION_BANK_PATH,
  QUESTION_COUNT,
  WAT_PI_GUIDES,
  WAT_TOPICS_PATH,
  WAT_TOPIC_COUNT,
} from "@/content/mbaWatPiGuides";
import { PUBLISHED_MBA_ROUTES } from "@/lib/mbaPublic";
import { MBA_GUIDE_PATHS, MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { STATIC_ROUTES } from "../../scripts/site-routes.mjs";
import ROUTES_JSON from "../../scripts/mba-routes.json";

/**
 * The MBA interview question bank, WAT topics 2027 and IIM CAP 2027 pages
 * (src/content/mbaWatPiGuides.ts): published, prerendered and listed on the
 * resources hub, with FAQ schema that matches the visible FAQ, every sample
 * labelled as an illustration, and the links the pages promise.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/mba-resources" element={<MbaResourcesHub />} />
            <Route path="/mba-resources/:guide" element={<MbaGuidePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
const hrefs = () => Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? "");
const jsonLd = () => Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

const PATHS = [QUESTION_BANK_PATH, WAT_TOPICS_PATH, IIM_CAP_PATH];

describe("registration", () => {
  it("the three guides are in the guide registry, the route list and the prerender list", () => {
    expect(WAT_PI_GUIDES.map((g) => g.path)).toEqual(PATHS);
    for (const p of PATHS) {
      expect(MBA_GUIDES.map((g) => g.path)).toContain(p);
      expect(MBA_GUIDE_PATHS).toContain(p);
      expect(ROUTES_JSON).toContain(p);
      expect(PUBLISHED_MBA_ROUTES.has(p)).toBe(true);
      expect(STATIC_ROUTES).toContain(p);
    }
  });

  it("each has a unique title, description and H1 that fit a results page", () => {
    for (const key of ["seoTitle", "description", "h1"] as const) {
      const values = MBA_GUIDES.map((g) => g[key]);
      for (const g of WAT_PI_GUIDES) expect(values.filter((v) => v === g[key]), g.path).toHaveLength(1);
    }
    for (const g of WAT_PI_GUIDES) {
      expect(`${g.seoTitle} | ProCounsel`.length, g.path).toBeLessThanOrEqual(60);
      expect(g.description.length, g.path).toBeLessThanOrEqual(155);
      const words = g.answer.split(/\s+/).length;
      expect(words, g.path).toBeGreaterThanOrEqual(40);
      expect(words, g.path).toBeLessThanOrEqual(60);
      expect(g.faqs.length, g.path).toBeGreaterThanOrEqual(6);
      expect(g.faqs.length, g.path).toBeLessThanOrEqual(8);
      expect(g.sources.length, g.path).toBeGreaterThan(0);
      for (const s of g.sources) expect(s.url, g.path).toMatch(/^https:\/\//);
    }
  });

  it("the resources hub lists all three", () => {
    renderAt(MBA_PATHS.resources);
    const links = hrefs();
    for (const p of PATHS) expect(links).toContain(p);
    cleanup();
  }, 30_000);
});

describe.each(WAT_PI_GUIDES.map((g) => [g.path, g] as const))("%s", (path, g) => {
  it("renders with its title, a self-canonical and Article, BreadcrumbList and FAQPage schema", async () => {
    renderAt(path);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(g.h1);
    await waitFor(() => expect(canonical()).toBe(`https://procounsel.co.in${path}/`));
    expect(document.title).toBe(`${g.seoTitle} | ProCounsel`);
    const types = jsonLd().map((n) => n?.["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Article", "BreadcrumbList", "FAQPage"]));
    const article = jsonLd().find((n) => n?.["@type"] === "Article");
    expect(article.dateModified).toBe(g.updated);
    cleanup();
  }, 30_000);

  it("FAQ schema says exactly what the visible FAQ says", async () => {
    renderAt(path);
    await waitFor(() => expect(jsonLd().some((n) => n?.["@type"] === "FAQPage")).toBe(true));
    const faq = jsonLd().find((n) => n?.["@type"] === "FAQPage");
    const section = document.getElementById("faq")!;
    const visible = within(section)
      .getAllByRole("heading", { level: 3 })
      .map((h) => ({ q: h.textContent, a: h.nextElementSibling?.textContent }));
    expect(faq.mainEntity.map((e: { name: string; acceptedAnswer: { text: string } }) => ({ q: e.name, a: e.acceptedAnswer.text }))).toEqual(visible);
    expect(visible).toEqual(g.faqs.map((f) => ({ q: f.q, a: f.a })));
    cleanup();
  }, 30_000);

  it("labels every sample answer or essay as an illustration", () => {
    const samples = g.sections.flatMap((s) => s.samples ?? []);
    for (const x of samples) expect(x.label, x.label).toMatch(/^Illustrative example/);
    renderAt(path);
    const captions = Array.from(document.querySelectorAll("figcaption")).map((c) => c.textContent ?? "");
    expect(captions).toHaveLength(samples.length);
    for (const c of captions) expect(c).toMatch(/^Illustrative example/);
    cleanup();
  }, 30_000);
});

describe("page content", () => {
  it("the question bank has the 60 questions its title promises, eight illustrative outlines and the promised links", () => {
    expect(QUESTION_COUNT).toBe(60);
    const g = WAT_PI_GUIDES[0];
    expect(g.seoTitle).toMatch(/^60 /);
    expect(g.sections.flatMap((s) => s.samples ?? [])).toHaveLength(8);
    renderAt(QUESTION_BANK_PATH);
    const links = hrefs();
    for (const to of [MBA_PATHS.mockInterview, TELL_ME_PATH, WHY_MBA_PATH, GDPI_PLAN_PATH, WAT_TOPICS_PATH, MBA_PATHS.callPredictor, MBA_PATHS.counselling]) {
      expect(links, to).toContain(to);
    }
    expect(screen.getByText(/They are not a list of questions any institute has announced or will ask in 2027/)).toBeInTheDocument();
    cleanup();
  }, 30_000);

  it("the WAT page has 40 practice topics labelled as practice, two worked essays, a GD section and the promised links", () => {
    expect(WAT_TOPIC_COUNT).toBe(40);
    const g = WAT_PI_GUIDES[1];
    const essays = g.sections.flatMap((s) => s.samples ?? []);
    expect(essays).toHaveLength(2);
    for (const e of essays) {
      const words = e.text.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(270);
      expect(words).toBeLessThanOrEqual(360);
    }
    renderAt(WAT_TOPICS_PATH);
    expect(screen.getByText(/They are not topics any IIM has announced or set for 2027/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How is a GD different from a WAT?" })).toBeInTheDocument();
    // Format is stated only as the policies state it.
    expect(screen.getByText(/states the time limit, word limit, or whether you write by hand or type/)).toBeInTheDocument();
    const links = hrefs();
    for (const to of [GDPI_PLAN_PATH, QUESTION_BANK_PATH, MBA_PATHS.mockInterview]) expect(links, to).toContain(to);
    cleanup();
  }, 30_000);

  it("the CAP page says plainly that CAP 2027 is unpublished and links the cut-off, criteria, predictor and IIM pages", () => {
    const g = WAT_PI_GUIDES[2];
    expect(g.answer).toMatch(/No CAP 2027 notice had been published/);
    renderAt(IIM_CAP_PATH);
    expect(screen.getByRole("heading", { name: "Has CAP 2027 been announced?" })).toBeInTheDocument();
    const links = hrefs();
    for (const to of [
      MBA_PATHS.shortlistingCriteria,
      MBA_PATHS.iimCutoffs,
      MBA_PATHS.callPredictor,
      "/mba-colleges/iim-bodh-gaya",
      "/mba-colleges/iim-jammu",
      "/mba-colleges/iim-sirmaur",
      "/mba-colleges/iim-tiruchirappalli",
    ]) {
      expect(links, to).toContain(to);
    }
    // Every source is linked, the CAP 2026 notice among them.
    for (const s of g.sources) expect(links).toContain(s.url);
    expect(links).toContain("https://drive.google.com/file/d/18yXx3AiYHVPpiwwSLIM0FBgOuWGFWL8g/view");
    cleanup();
  }, 30_000);
});
