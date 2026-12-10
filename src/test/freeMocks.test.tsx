import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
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

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={FREE_MOCK_TESTS_PATH} element={<FreeMockTestsHub />} />
            <Route path="/free-jee-main-mock-test" element={<FreeMockTestPage slug="jee-main" />} />
            <Route path="/free-neet-mock-test" element={<FreeMockTestPage slug="neet-ug" />} />
            <Route path="/mock-test/:testId" element={<div>player</div>} />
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
    expect(m.tests[0]).toMatchObject({ testId: `${page.paperId}-full`, kind: "full" });
    for (const t of m.tests.slice(1)) expect(t.testId).toMatch(new RegExp(`^${page.paperId}-[a-z]+$`));
    // The full mock is the sum of its subject tests.
    const subjects = m.tests.slice(1);
    expect(subjects.reduce((n, t) => n + t.questions, 0)).toBe(m.tests[0].questions);
    expect(subjects.reduce((n, t) => n + t.marks, 0)).toBe(m.tests[0].marks);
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
    expect(screen.getByRole("button", { name: /Start full mock/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Start$/ })).toHaveLength(3);
    expect(screen.getAllByText(/not NTA papers/).length).toBeGreaterThan(0);
    await waitFor(() => expect(ldTypes()).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "FAQPage", "HowTo"])));
    expect(get).not.toHaveBeenCalled();
  });

  it("signed out: Start opens the login, which then goes to the test", async () => {
    const user = userEvent.setup();
    const toggleLogin = vi.fn();
    useAuthStore.setState({ toggleLogin });
    renderAt("/free-jee-main-mock-test");
    await user.click(screen.getByRole("button", { name: /Start full mock/ }));
    expect(toggleLogin).toHaveBeenCalledWith(expect.any(Function));
    toggleLogin.mock.calls[0][0]();
    expect(await screen.findByText("player")).toBeInTheDocument();
  });

  it("signed in: Start goes straight to the player", async () => {
    const user = userEvent.setup();
    useAuthStore.setState({ isAuthenticated: true, role: "user" as never });
    renderAt("/free-jee-main-mock-test");
    const physics = screen.getByRole("heading", { name: "Physics test" }).closest("li")!;
    await user.click(within(physics).getByRole("button", { name: "Start" }));
    expect(screen.getByText("player")).toBeInTheDocument();
    expect(mockTestPath("pc-jee-main-mock-01-phy")).toBe("/mock-test/pc-jee-main-mock-01-phy");
  });
});

describe("/free-neet-mock-test and /free-mock-tests", () => {
  it("NEET: four subject tests and the 720-mark pattern", () => {
    renderAt("/free-neet-mock-test");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Free NEET Mock Test 20\d\d$/);
    expect(screen.getAllByRole("button", { name: /^Start$/ })).toHaveLength(4);
    expect(screen.getByRole("table", { name: /NEET UG pattern/ })).toHaveTextContent("720");
  });

  it("hub: links every free mock page and the CAT mocks", () => {
    renderAt(FREE_MOCK_TESTS_PATH);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    for (const to of ["/free-jee-main-mock-test", "/free-neet-mock-test", "/free-cat-mock-test"]) {
      expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === to), to).toBe(true);
    }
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
