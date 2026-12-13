import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { useAuthStore } from "@/store/AuthStore";
import { procounselApi } from "@/api/procounselApi";
import { resetHydratedForTests } from "@/lib/loginGate";
import { FREE_MOCKS } from "@/content/freeMocks";
import { FREE_MOCK_PAGES, FREE_MOCK_ROUTES, FREE_MOCK_TESTS_PATH, mockTestPath } from "@/lib/freeMockRoutes.mjs";
import { searchSite } from "@/lib/siteSearch";
import { SafeHtml } from "@/components/mba/ui";
import FreeMockTestPage from "@/pages/free-mocks/FreeMockTestPage";
import FreeMockTestsHub from "@/pages/free-mocks/FreeMockTestsHub";
import { STATIC_ROUTES, SITEMAP_EXCLUDED_ROUTES, getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));

const ldTypes = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
    (n) => JSON.parse(n.textContent || "null")?.["@type"],
  );

function Player() {
  return <div>player {useParams().testId}</div>;
}

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={FREE_MOCK_TESTS_PATH} element={<FreeMockTestsHub />} />
            <Route path="/free-jee-main-mock-test" element={<FreeMockTestPage slug="jee-main" />} />
            <Route path="/free-neet-mock-test" element={<FreeMockTestPage slug="neet-ug" />} />
            <Route path="/mock-test/:testId" element={<Player />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

beforeEach(() => {
  resetHydratedForTests();
  useAuthStore.setState({ isAuthenticated: false, role: null as never, isLoginToggle: false });
});

describe("free mock routes and SEO", () => {
  it("prerenders the hub and both exam pages and lists them in the sitemap at priority 0.9", () => {
    const prerendered = new Set(getPrerenderRoutes());
    expect([...FREE_MOCK_ROUTES]).toEqual([FREE_MOCK_TESTS_PATH, "/free-jee-main-mock-test", "/free-neet-mock-test"]);
    for (const route of FREE_MOCK_ROUTES) {
      expect(STATIC_ROUTES).toContain(route);
      expect(prerendered.has(route), route).toBe(true);
      expect(SITEMAP_EXCLUDED_ROUTES.has(route), route).toBe(false);
      expect(routeToPriority(route)).toBe("0.9");
    }
  });

  it("keeps the signed-in player out of search engines", () => {
    expect(readFileSync("public/robots.txt", "utf8")).toMatch(/^Disallow: \/mock-test\/$/m);
    expect(readFileSync("public/_headers", "utf8")).toMatch(/^\/mock-test\/\*\n {2}X-Robots-Tag: noindex, nofollow$/m);
    for (const route of FREE_MOCK_ROUTES) expect(route.startsWith("/mock-test/")).toBe(false);
  });

  it("is in site search and llms.txt", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("jee main mock test")[0]).toBe("/free-jee-main-mock-test");
    expect(urls("neet mock test")[0]).toBe("/free-neet-mock-test");
    const llms = readFileSync("public/llms.txt", "utf8");
    for (const route of FREE_MOCK_ROUTES) expect(llms).toContain(`https://procounsel.co.in${route}/`);
  });

  it.each(FREE_MOCKS.map((m) => [m.slug, m] as const))("%s: title, description, FAQs and test ids fit the rules", (_slug, m) => {
    expect(m.title.length).toBeLessThanOrEqual(65);
    expect(m.description.length).toBeLessThanOrEqual(230);
    expect(m.faqs.length).toBeGreaterThanOrEqual(5);
    expect(m.source.url).toMatch(/^https:\/\//);
    const page = FREE_MOCK_PAGES.find((p) => p.slug === m.slug)!;
    expect(m.path).toBe(page.path);
    // One block per published paper, in the routes' order, each with unique labels.
    expect(m.papers.map((p) => [p.paperId, p.label])).toEqual(page.papers.map((p) => [p.paperId, p.label]));
    expect(new Set(m.papers.map((p) => p.label)).size).toBe(m.papers.length);
    for (const paper of m.papers) {
      const [full, ...subjects] = paper.tests;
      expect(full).toMatchObject({ testId: `${paper.paperId}-full`, kind: "full" });
      for (const t of subjects) {
        expect(t.kind).toBe("subject");
        expect(t.testId).toMatch(new RegExp(`^${paper.paperId}-[a-z]+$`));
      }
      // The full mock is the sum of its subject tests.
      expect(subjects.reduce((n, t) => n + t.questions, 0)).toBe(full.questions);
      expect(subjects.reduce((n, t) => n + t.marks, 0)).toBe(full.marks);
    }
    // No test id is listed twice across papers.
    const ids = m.papers.flatMap((p) => p.tests.map((t) => t.testId));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists the three JEE Main papers and the two NEET papers", () => {
    const papers = (slug: string) => FREE_MOCK_PAGES.find((p) => p.slug === slug)!.papers;
    expect(papers("jee-main")).toEqual([
      { paperId: "pc-jee-main-mock-01", label: "Mock 01" },
      { paperId: "pc-jee-main-mock-02", label: "Mock 02" },
      { paperId: "pc-jee-main-mock-03", label: "Mock 03" },
    ]);
    expect(papers("neet-ug")).toEqual([
      { paperId: "pc-neet-ug-mock-01", label: "Mock 01" },
      { paperId: "pc-neet-ug-mock-02", label: "Mock 02" },
    ]);
    const neet = FREE_MOCKS.find((m) => m.slug === "neet-ug")!;
    expect(neet.papers[1].tests.map((t) => t.testId)).toEqual([
      "pc-neet-ug-mock-02-full",
      "pc-neet-ug-mock-02-phy",
      "pc-neet-ug-mock-02-chem",
      "pc-neet-ug-mock-02-bot",
      "pc-neet-ug-mock-02-zoo",
    ]);
    const jee = FREE_MOCKS.find((m) => m.slug === "jee-main")!;
    expect(jee.papers[1].tests.map((t) => t.testId)).toEqual([
      "pc-jee-main-mock-02-full",
      "pc-jee-main-mock-02-phy",
      "pc-jee-main-mock-02-chem",
      "pc-jee-main-mock-02-math",
    ]);
    expect(jee.papers[1].tests[0]).toMatchObject({ questions: 75, minutes: 180, marks: 300 });
    for (const t of jee.papers[1].tests.slice(1)) expect(t).toMatchObject({ questions: 25, minutes: 60, marks: 100 });
    // The copy no longer talks about a single JEE mock.
    expect(jee.description).toMatch(/^Take three free full-length/);
    expect(jee.answer).toMatch(/three full-length/);
  });

  it("gives each page a unique title, description and H1", () => {
    for (const key of ["title", "description", "h1"] as const) {
      expect(new Set(FREE_MOCKS.map((m) => m[key])).size).toBe(FREE_MOCKS.length);
    }
  });
});

describe("/free-jee-main-mock-test", () => {
  it("renders the tests, pattern and schema without calling the API", async () => {
    const get = vi.spyOn(procounselApi, "get");
    renderAt("/free-jee-main-mock-test");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Free JEE Main Mock Test 20\d\d$/);
    expect(screen.getByRole("table", { name: /JEE Main pattern/ })).toHaveTextContent("75");
    // One labelled block per paper, each with its full mock first, then three subject tests.
    for (const label of ["Mock 01", "Mock 02", "Mock 03"]) {
      const block = screen.getByRole("region", { name: `JEE Main ${label}` });
      const buttons = within(block).getAllByRole("button");
      expect(buttons.map((b) => b.textContent)).toEqual(["Start full mock", "Start", "Start", "Start"]);
      expect(within(block).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual([
        "JEE Main full mock test",
        "Physics test",
        "Chemistry test",
        "Mathematics test",
      ]);
    }
    expect(screen.getAllByRole("button", { name: /Start full mock/ })).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: /^Start$/ })).toHaveLength(9);
    expect(screen.getAllByText(/not NTA papers/).length).toBeGreaterThan(0);
    await waitFor(() => expect(ldTypes()).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage", "HowTo"])));
    expect(get).not.toHaveBeenCalled();
  });

  it("signed out: Start opens the login, which then goes to the test", async () => {
    const user = userEvent.setup();
    const toggleLogin = vi.fn();
    useAuthStore.setState({ toggleLogin });
    renderAt("/free-jee-main-mock-test");
    const mock02 = screen.getByRole("region", { name: "JEE Main Mock 02" });
    await user.click(within(mock02).getByRole("button", { name: /Start full mock/ }));
    expect(toggleLogin).toHaveBeenCalledWith(expect.any(Function));
    act(() => toggleLogin.mock.calls[0][0]());
    expect(await screen.findByText("player pc-jee-main-mock-02-full")).toBeInTheDocument();
  });

  it("signed in: Start goes straight to the player", async () => {
    const user = userEvent.setup();
    useAuthStore.setState({ isAuthenticated: true, role: "user" as never });
    renderAt("/free-jee-main-mock-test");
    const mock01 = screen.getByRole("region", { name: "JEE Main Mock 01" });
    const physics = within(mock01).getByRole("heading", { name: "Physics test" }).closest("li")!;
    await user.click(within(physics).getByRole("button", { name: "Start" }));
    expect(screen.getByText("player pc-jee-main-mock-01-phy")).toBeInTheDocument();
    expect(mockTestPath("pc-jee-main-mock-01-phy")).toBe("/mock-test/pc-jee-main-mock-01-phy");
  });
});

describe("/free-neet-mock-test and /free-mock-tests", () => {
  it("NEET: two papers, each with four subject tests, and the 720-mark pattern", () => {
    renderAt("/free-neet-mock-test");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Free NEET Mock Test 20\d\d$/);
    expect(screen.getAllByRole("button", { name: /^Start$/ })).toHaveLength(8);
    expect(screen.getAllByRole("button", { name: /Start full mock/ })).toHaveLength(2);
    for (const label of ["Mock 01", "Mock 02"]) {
      expect(screen.getByRole("region", { name: `NEET UG ${label}` })).toBeInTheDocument();
    }
    expect(screen.getByRole("table", { name: /NEET UG pattern/ })).toHaveTextContent("720");
  });

  it("hub: links every free mock page and the CAT mocks", () => {
    renderAt(FREE_MOCK_TESTS_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    for (const to of ["/free-jee-main-mock-test", "/free-neet-mock-test", "/free-cat-mock-test"]) {
      expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === to), to).toBe(true);
    }
    const card = (to: string) => screen.getAllByRole("link").find((a) => a.getAttribute("href") === to)!;
    expect(card("/free-jee-main-mock-test")).toHaveTextContent(
      "3 full mocks of 75 questions in 3 hours for 300 marks, each with 3 subject tests (Physics, Chemistry, Mathematics).",
    );
    expect(card("/free-neet-mock-test")).toHaveTextContent(
      "2 full mocks of 180 questions in 3 hours for 720 marks, each with 4 subject tests (Physics, Chemistry, Botany, Zoology).",
    );
  });
});

describe("maths in question HTML", () => {
  it("typesets \\( \\) LaTeX with KaTeX", async () => {
    const { container } = render(<SafeHtml html={"<p>Find \\(x^2 + \\frac{1}{2}\\).</p>"} />);
    await waitFor(() => expect(container.querySelector(".katex")).not.toBeNull());
  });

  it("leaves HTML without maths alone", () => {
    const { container } = render(<SafeHtml html="<p>Plain text</p>" />);
    expect(container.querySelector(".katex")).toBeNull();
    expect(container).toHaveTextContent("Plain text");
  });
});
