import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import JeeMainPyqPage from "@/pages/exams/JeeMainPyqPage";
import JeeMainSyllabusPage from "@/pages/exams/JeeMainSyllabusPage";
import ExamGuidePage from "@/pages/exams/ExamGuidePage";
import FreeMockTestPage from "@/pages/free-mocks/FreeMockTestPage";
import { JEE_MAIN_PYQ_PATH, JEE_PYQ_CONTENT, JEE_PYQ_FAQS, JEE_PYQ_WEIGHTAGE, JEE_PYQ_YEARS } from "@/content/jeeMainPyq";
import { JEE_MAIN_SYLLABUS_PATH } from "@/content/jeeMainSyllabus";
import { extractBlogFaqs } from "@/lib/blogHtml";
import { searchSite } from "@/lib/siteSearch";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));
vi.mock("@/components/predictors/PredictorPartnerStrip", () => ({ default: () => null }));

const ldBlocks = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

const allShifts = JEE_PYQ_YEARS.flatMap((y) => y.sessions.flatMap((s) => s.shifts));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={JEE_MAIN_PYQ_PATH} element={<JeeMainPyqPage />} />
          <Route path={JEE_MAIN_SYLLABUS_PATH} element={<JeeMainSyllabusPage />} />
          <Route path="/exams/:exam" element={<ExamGuidePage />} />
          <Route path="/free-jee-main-mock-test" element={<FreeMockTestPage slug="jee-main" />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("JEE Main previous year papers content", () => {
  it("covers 2026, 2025 and 2024 with dated shifts in order and no duplicates", () => {
    expect(JEE_PYQ_YEARS.map((y) => y.year)).toEqual([2026, 2025, 2024]);
    for (const y of JEE_PYQ_YEARS) {
      expect(y.sessions.length, String(y.year)).toBe(2);
      for (const s of y.sessions) {
        expect(s.shifts.length, `${y.year} ${s.name}`).toBeGreaterThan(0);
        const keys = s.shifts.map((x) => `${x.date}-${x.shift}`);
        expect(new Set(keys).size).toBe(keys.length);
        expect([...keys].sort()).toEqual(keys);
        for (const x of s.shifts) expect(x.date.startsWith(String(y.year)), x.date).toBe(true);
      }
    }
  });

  it("links question papers only over https, and never to an answer key or solution", () => {
    for (const s of allShifts) {
      if (!s.paperUrl) continue;
      expect(s.paperUrl).toMatch(/^https:\/\//);
      expect(s.paperUrl.toLowerCase()).not.toMatch(/solution|answer-?key/);
    }
  });

  it("has a weightage table for each subject and a short title", () => {
    expect(JEE_PYQ_WEIGHTAGE.subjects.map((s) => s.name)).toEqual(["Physics", "Chemistry", "Mathematics"]);
    for (const s of JEE_PYQ_WEIGHTAGE.subjects) expect(s.rows.length, s.name).toBeGreaterThanOrEqual(8);
    expect(`${JEE_PYQ_CONTENT.title} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(JEE_PYQ_CONTENT.description.length).toBeLessThanOrEqual(170);
    expect(JEE_PYQ_FAQS.length).toBeGreaterThanOrEqual(4);
  });
});

describe("/jee-main-previous-year-papers routes and SEO", () => {
  it("is prerendered and in the sitemap at priority 0.9", () => {
    expect(STATIC_ROUTES).toContain(JEE_MAIN_PYQ_PATH);
    expect(new Set(getPrerenderRoutes()).has(JEE_MAIN_PYQ_PATH)).toBe(true);
    expect(SITEMAP_EXCLUDED_ROUTES.has(JEE_MAIN_PYQ_PATH)).toBe(false);
    expect(routeToPriority(JEE_MAIN_PYQ_PATH)).toBe("0.9");
  });

  it("is routed in the app, in site search and in llms.txt", () => {
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${JEE_MAIN_PYQ_PATH}'`);
    const urls = searchSite("jee main previous year papers").flatMap((g) => g.hits.map((h) => h.url));
    expect(urls[0]).toBe(JEE_MAIN_PYQ_PATH);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${JEE_MAIN_PYQ_PATH}/`);
  });
});

describe("/jee-main-previous-year-papers page", () => {
  it("renders every year and shift, the paper links, weightage, CTAs and FAQ data", async () => {
    renderAt(JEE_MAIN_PYQ_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(JEE_PYQ_CONTENT.h1);

    for (const y of JEE_PYQ_YEARS) {
      const section = document.getElementById(`jee-main-${y.year}`)!;
      expect(section, String(y.year)).not.toBeNull();
      const shifts = y.sessions.reduce((n, s) => n + s.shifts.length, 0);
      expect(section.querySelectorAll("li time")).toHaveLength(shifts);
    }

    const paperLinks = screen.queryAllByRole("link", { name: /Question paper/ });
    expect(paperLinks.map((a) => a.getAttribute("href"))).toEqual(allShifts.filter((s) => s.paperUrl).map((s) => s.paperUrl));

    for (const s of JEE_PYQ_WEIGHTAGE.subjects) {
      const table = screen.getByRole("table", { name: `JEE Main ${s.name} chapter weightage` });
      for (const r of s.rows) expect(within(table).getByText(r.chapter)).toBeInTheDocument();
    }

    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    for (const to of ["/free-jee-main-mock-test", JEE_MAIN_SYLLABUS_PATH, "/exams/jee-main"]) expect(hrefs, to).toContain(to);

    await waitFor(() => expect(document.title).toBe(`${JEE_PYQ_CONTENT.title} | ProCounsel`));
    await waitFor(() => expect(ldBlocks().map((b) => b?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ldBlocks().find((b) => b?.["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(JEE_PYQ_FAQS.map((f) => f.q));
  });

  it("is linked from the syllabus page, the JEE Main guide and the free JEE Main mock page", () => {
    for (const path of [JEE_MAIN_SYLLABUS_PATH, "/exams/jee-main", "/free-jee-main-mock-test"]) {
      const { unmount } = renderAt(path);
      expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === JEE_MAIN_PYQ_PATH), path).toBe(true);
      unmount();
    }
  });
});

describe("blog FAQ extraction", () => {
  it("reads h3 questions and their answers from the FAQ section only", () => {
    const html =
      "<p>Intro</p><h2>Cut-offs</h2><h3>Not a question</h3><p>Body</p>" +
      "<h2>Frequently asked questions</h2><h3>What is X?</h3><p>X is <a href='/x'>this</a>.</p><h3>Is Y &amp; Z?</h3><p>Yes.</p>" +
      "<h2>Next</h2><h3>Outside</h3><p>No</p>";
    expect(extractBlogFaqs(html)).toEqual([
      { q: "What is X?", a: "X is this." },
      { q: "Is Y & Z?", a: "Yes." },
    ]);
    expect(extractBlogFaqs("<h2>Intro</h2><p>No FAQ here</p>")).toEqual([]);
  });
});
