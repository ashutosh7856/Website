import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import JeeMainSyllabusPage from "@/pages/exams/JeeMainSyllabusPage";
import ExamGuidePage from "@/pages/exams/ExamGuidePage";
import FreeMockTestPage from "@/pages/free-mocks/FreeMockTestPage";
import {
  JEE_MAIN_SYLLABUS_PATH,
  JEE_PATTERN,
  JEE_SYLLABUS_CONTENT,
  JEE_SYLLABUS_FAQS,
  JEE_SYLLABUS_SUBJECTS,
} from "@/content/jeeMainSyllabus";
import { searchSite } from "@/lib/siteSearch";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));
vi.mock("@/components/predictors/PredictorPartnerStrip", () => ({ default: () => null }));

const ldBlocks = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={JEE_MAIN_SYLLABUS_PATH} element={<JeeMainSyllabusPage />} />
          <Route path="/exams/:exam" element={<ExamGuidePage />} />
          <Route path="/free-jee-main-mock-test" element={<FreeMockTestPage slug="jee-main" />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("JEE Main syllabus content", () => {
  it("has the official unit counts: Physics 20, Chemistry 20, Mathematics 14", () => {
    const counts = Object.fromEntries(JEE_SYLLABUS_SUBJECTS.map((s) => [s.id, s.units.length]));
    expect(counts).toEqual({ physics: 20, chemistry: 20, mathematics: 14 });
    for (const s of JEE_SYLLABUS_SUBJECTS) {
      for (const u of s.units) expect(u.topics.length, u.name).toBeGreaterThan(0);
      expect(new Set(s.units.map((u) => u.name)).size).toBe(s.units.length);
    }
  });

  it("has the 75-question, 300-mark pattern", () => {
    const sum = (k: "mcq" | "numerical" | "marks") => JEE_PATTERN.rows.reduce((n, r) => n + r[k], 0);
    expect(sum("mcq") + sum("numerical")).toBe(JEE_PATTERN.total.questions);
    expect(JEE_PATTERN.total).toEqual({ mcq: sum("mcq"), numerical: sum("numerical"), questions: 75, marks: 300 });
    expect(sum("marks")).toBe(300);
  });

  it("keeps the title within 60 characters including the brand, and a short description", () => {
    expect(`${JEE_SYLLABUS_CONTENT.title} | ProCounsel`.length).toBeLessThanOrEqual(60);
    expect(JEE_SYLLABUS_CONTENT.description.length).toBeLessThanOrEqual(170);
    expect(JEE_SYLLABUS_FAQS.length).toBeGreaterThanOrEqual(4);
  });
});

describe("/jee-main-syllabus routes and SEO", () => {
  it("is prerendered and in the sitemap", () => {
    expect(STATIC_ROUTES).toContain(JEE_MAIN_SYLLABUS_PATH);
    expect(new Set(getPrerenderRoutes()).has(JEE_MAIN_SYLLABUS_PATH)).toBe(true);
    expect(SITEMAP_EXCLUDED_ROUTES.has(JEE_MAIN_SYLLABUS_PATH)).toBe(false);
    expect(routeToPriority(JEE_MAIN_SYLLABUS_PATH)).toBe("0.9");
  });

  it("is routed in the app, in site search and in llms.txt", () => {
    expect(readFileSync("src/routes/AppRoutes.tsx", "utf8")).toContain(`path='${JEE_MAIN_SYLLABUS_PATH}'`);
    const urls = searchSite("jee main syllabus").flatMap((g) => g.hits.map((h) => h.url));
    expect(urls[0]).toBe(JEE_MAIN_SYLLABUS_PATH);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://procounsel.co.in${JEE_MAIN_SYLLABUS_PATH}/`);
  });
});

describe("/jee-main-syllabus page", () => {
  it("renders the H1, answer, every subject with its units, the pattern and the CTAs", async () => {
    renderAt(JEE_MAIN_SYLLABUS_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(JEE_SYLLABUS_CONTENT.h1);
    expect(screen.getByText(JEE_SYLLABUS_CONTENT.answer)).toBeInTheDocument();

    for (const s of JEE_SYLLABUS_SUBJECTS) {
      const section = document.getElementById(s.id)!;
      expect(section, s.id).not.toBeNull();
      expect(within(section).getByRole("heading", { level: 2 })).toHaveTextContent(`${s.name} syllabus`);
      expect(section.querySelectorAll("details")).toHaveLength(s.units.length);
      for (const u of s.units) expect(within(section).getByText(u.name)).toBeInTheDocument();
    }

    expect(screen.getByRole("table", { name: /Paper 1 pattern/ })).toHaveTextContent("300");
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    for (const to of ["/free-jee-main-mock-test", "/jee-rank-predictor", "/jee-college-predictor", "/exams/jee-main"]) {
      expect(hrefs, to).toContain(to);
    }

    await waitFor(() => expect(document.title).toBe(`${JEE_SYLLABUS_CONTENT.title} | ProCounsel`));
    await waitFor(() => expect(ldBlocks().map((b) => b?.["@type"])).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage"])));
    const faq = ldBlocks().find((b) => b?.["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(JEE_SYLLABUS_FAQS.map((f) => f.q));
    for (const f of JEE_SYLLABUS_FAQS) expect(screen.getByRole("heading", { name: f.q })).toBeInTheDocument();
  });

  it("is linked from the JEE Main guide and the free JEE Main mock page", () => {
    const { unmount } = renderAt("/exams/jee-main");
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === JEE_MAIN_SYLLABUS_PATH)).toBe(true);
    unmount();
    renderAt("/free-jee-main-mock-test");
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === JEE_MAIN_SYLLABUS_PATH)).toBe(true);
  });
});
