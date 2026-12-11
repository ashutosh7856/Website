import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FreeExamMockTest from "@/pages/mba-public/FreeExamMockTest";
import FreeCatMockTest from "@/pages/mba-public/FreeCatMockTest";
import ExamPage from "@/pages/mba-public/ExamPage";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import { EXAM_MOCKS, FREE_MOCK_EXAMS } from "@/content/examFreeMocks";
import { PUBLISHED_MOCKS, freeMockPath, mbaPublishedRoutes } from "@/lib/mbaRoutes.mjs";
import { STATIC_ROUTES } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

afterEach(cleanup);

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/free-cat-mock-test" element={<FreeCatMockTest />} />
            {FREE_MOCK_EXAMS.map((id) => (
              <Route key={id} path={freeMockPath(id)} element={<FreeExamMockTest examId={id} />} />
            ))}
            <Route path="/mba-entrance-exams/:exam" element={<ExamPage />} />
            <Route path="*" element={<div data-testid="elsewhere" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? "");
const ldTypes = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null")?.["@type"]);
const PUBLISHED = mbaPublishedRoutes(MBA_SNAPSHOT);

describe("free XAT / SNAP / NMAT / CMAT mock test pages", () => {
  it("each exam with published mocks gets a prerendered page at /free-<exam>-mock-test", () => {
    for (const id of FREE_MOCK_EXAMS) {
      expect(PUBLISHED_MOCKS[id]).toBeGreaterThan(0);
      expect(PUBLISHED).toContain(`/free-${id}-mock-test`);
      expect(STATIC_ROUTES).toContain(`/free-${id}-mock-test`);
    }
  });

  it("the mock figures add up to the exam's pattern", () => {
    for (const id of FREE_MOCK_EXAMS) {
      const m = EXAM_MOCKS[id];
      expect(m.sections.reduce((n, s) => n + s.questions, 0)).toBe(m.questions);
      const official = MBA_SNAPSHOT.exams.find((e) => e.id === id);
      expect(official?.sections.reduce((n, s) => n + (s.questionCount ?? 0), 0)).toBe(m.questions);
    }
  });

  it.each(FREE_MOCK_EXAMS)("/free-%s-mock-test answers first, links to the exam page and starts the mock", async (id) => {
    renderAt(`/free-${id}-mock-test`);
    const name = MBA_SNAPSHOT.exams.find((e) => e.id === id)!.shortName;
    const h1 = await screen.findByRole("heading", { level: 1 });
    expect(h1.textContent).toContain(`Free ${name} Mock Test`);
    expect(document.body.textContent).toContain(`${EXAM_MOCKS[id].questions} original questions`);
    const n = PUBLISHED_MOCKS[id];
    expect(document.body.textContent).toContain(n === 1 ? `a full-length ${name} mock` : `${n} full-length ${name} mocks`);
    expect(screen.getAllByRole("button", { name: `Start a free ${name} mock` }).length).toBeGreaterThan(0);
    expect(hrefs()).toContain(`/mba-entrance-exams/${id}`);
    expect(hrefs()).toContain("/free-cat-mock-test");
    expect(ldTypes()).toEqual(expect.arrayContaining(["FAQPage", "HowTo", "BreadcrumbList"]));
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toContain(`/free-${id}-mock-test`);
    // Original questions, never past papers.
    expect(document.body.textContent).toMatch(/not past .* papers/);
  });

  it("the CAT mock page and each exam page link to the new pages", async () => {
    renderAt("/free-cat-mock-test");
    await screen.findByRole("heading", { level: 1 });
    for (const id of FREE_MOCK_EXAMS) expect(hrefs()).toContain(`/free-${id}-mock-test`);
    cleanup();
    renderAt("/mba-entrance-exams/xat");
    await screen.findByRole("heading", { level: 1 });
    expect(hrefs()).toContain("/free-xat-mock-test");
  });
});
