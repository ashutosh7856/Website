import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LAW_COLLEGES, LAW_TEST_GUIDES, flagship, lawDegrees } from "@/data/lawColleges";
import { EXAM_GUIDE_SLUGS, examGuidePath } from "@/lib/examGuideRoutes.mjs";
import { LAW_COLLEGE_ROUTES, LAW_COLLEGE_SLUGS, lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { DEFAULT_FILTERS, buildDirectory, filterColleges } from "@/lib/collegeDirectory";
import { feeLine, feeTotalLine } from "@/lib/lawFees";
import { rupees } from "@/lib/partnerFacts";
import { searchSite } from "@/lib/siteSearch";
import { getPrerenderRoutes } from "../../scripts/site-routes.mjs";
import LawCollegePage from "@/pages/law/LawCollegePage";
import LawCollegesHub from "@/pages/law/LawCollegesHub";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderAt(path: string) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/law-colleges" element={<LawCollegesHub />} />
            <Route path="/law-colleges/:slug" element={<LawCollegePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const bySlug = (slug: string) => LAW_COLLEGES.find((c) => c.slug === slug)!;

describe("law colleges data", () => {
  it("has one verified profile per route slug", () => {
    expect(LAW_COLLEGES.map((c) => c.slug).sort()).toEqual([...LAW_COLLEGE_SLUGS].sort());
  });

  it("every college cites https sources, a checked date and at least one programme and test", () => {
    for (const c of LAW_COLLEGES) {
      expect(c.sources.length, c.slug).toBeGreaterThan(0);
      for (const s of c.sources) expect(s.url, c.slug).toMatch(/^https:\/\//);
      for (const p of c.programmes) if (p.feeSourceUrl) expect(p.feeSourceUrl, p.name).toMatch(/^https:\/\//);
      expect(c.website).toMatch(/^https:\/\//);
      expect(c.admissionsUrl).toMatch(/^https:\/\//);
      expect(c.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(c.programmes.length, c.slug).toBeGreaterThan(0);
      expect(c.exams.length, c.slug).toBeGreaterThan(0);
      expect(flagship(c).level, c.slug).toBe("UG");
    }
  });

  it("fees are positive rupee amounts or left out, and every programme explains its fee", () => {
    for (const c of LAW_COLLEGES)
      for (const p of c.programmes) {
        if (p.fee !== null) expect(p.fee, p.name).toBeGreaterThan(1000);
        if (p.feeTotal !== null) expect(p.feeTotal, p.name).toBeGreaterThanOrEqual(p.fee ?? 0);
        expect(p.feeNote.length, `${c.slug} ${p.name}`).toBeGreaterThan(10);
      }
  });

  it("logo files exist in public/", () => {
    for (const c of LAW_COLLEGES) if (c.logo) expect(existsSync(`public${c.logo}`), c.logo).toBe(true);
  });

  it("the hub and every college page are prerendered and in the sitemap list", () => {
    const routes = new Set(getPrerenderRoutes());
    for (const r of LAW_COLLEGE_ROUTES) expect(routes.has(r), r).toBe(true);
  });

  it("fee text reads as rupees, a year or first year, with the course total when known", () => {
    expect(rupees(6350)).toBe("₹6,350");
    expect(rupees(400000)).toBe("₹4 lakh");
    const glc = flagship(bySlug("glc-mumbai"));
    expect(feeLine(glc)).toBe("₹6,350 first year");
    expect(feeTotalLine(glc)).toBe("₹29,770 for the whole course");
    expect(feeLine(flagship(bySlug("manipal-law-school-bengaluru")))).toBe("₹18.4 lakh in total");
    expect(feeLine(flagship(bySlug("bits-law-school-mumbai")))).toBe("See the college website");
    expect(lawDegrees(bySlug("ils-law-college-pune"))).toBe("Law: 5-year LLB, 3-year LLB, LLM");
  });
});

describe("law colleges in the directory and search", () => {
  const directory = buildDirectory([]);

  it("every law college is in the /colleges directory under Law, linking its profile", () => {
    const law = filterColleges(directory, { ...DEFAULT_FILTERS, stream: "law" }, new Set());
    expect(law.map((c) => c.href).sort()).toEqual(LAW_COLLEGE_SLUGS.map(lawCollegePath).sort());
    expect(filterColleges(directory, { ...DEFAULT_FILTERS, stream: "mba" }, new Set()).some((c) => c.stream === "law")).toBe(false);
  });

  it("directory search finds law colleges by nickname, city and test", () => {
    const hrefs = (q: string) => filterColleges(directory, { ...DEFAULT_FILTERS, q }, new Set()).map((c) => c.href);
    expect(hrefs("firodia")).toContain("/law-colleges/des-navalmal-firodia-law-college-pune");
    expect(hrefs("glc")).toContain("/law-colleges/glc-mumbai");
    expect(hrefs("law pune")).toEqual(expect.arrayContaining(["/law-colleges/symbiosis-law-school-pune", "/law-colleges/ils-law-college-pune"]));
    expect(hrefs("clat nagpur")).toContain("/law-colleges/mnlu-nagpur");
  });

  it("site search finds law colleges and the hub", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("jindal")).toContain("/law-colleges/jindal-global-law-school");
    expect(urls("rmlnlu")).toContain("/law-colleges/rmlnlu-lucknow");
    expect(urls("symbiosis law")).toContain("/law-colleges/symbiosis-law-school-pune");
    expect(urls("law colleges")).toContain("/law-colleges");
  });
});

describe("law college pages", () => {
  it("a profile shows the name, courses with fees and seats, the tests and its sources", () => {
    const c = bySlug("mnlu-mumbai");
    renderAt(lawCollegePath(c.slug));
    expect(screen.getByRole("heading", { level: 1, name: c.name })).toBeInTheDocument();
    expect(screen.getByText("₹2.93 lakh first year")).toBeInTheDocument();
    expect(screen.getByText("₹13.95 lakh for the whole course")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText(/31st in NIRF 2024 Law/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /NIRF 2024 certificate/ })).toHaveAttribute("href", "https://www.mnlumumbai.edu.in/pdf/NIRF%20Rank31.pdf");
    expect(screen.getByRole("link", { name: /Official admissions page/ })).toHaveAttribute("href", c.admissionsUrl);
  });

  it("a college without a published fee says so, and its source caveat is shown", () => {
    renderAt(lawCollegePath("bits-law-school-mumbai"));
    expect(screen.getAllByText("See the college website").length).toBeGreaterThan(0);
    expect(screen.getByText(/could not be opened by our checks/)).toBeInTheDocument();
  });

  it("an unknown slug goes back to the hub", () => {
    renderAt("/law-colleges/nope");
    expect(screen.getByRole("heading", { level: 1, name: "Law colleges in India" })).toBeInTheDocument();
  });

  it("the hub links every college and filters by entrance test", async () => {
    renderAt("/law-colleges");
    const list = screen.getAllByRole("list")[0];
    expect(within(list).getAllByRole("listitem")).toHaveLength(LAW_COLLEGES.length);
    for (const c of LAW_COLLEGES) expect(within(list).getByRole("link", { name: new RegExp(c.name.replace(/[.()]/g, "\\$&")) })).toHaveAttribute("href", lawCollegePath(c.slug));
    await userEvent.click(screen.getByRole("button", { name: /^SLAT/ }));
    const slat = LAW_COLLEGES.filter((c) => c.exams.includes("SLAT"));
    expect(within(screen.getAllByRole("list")[0]).getAllByRole("listitem")).toHaveLength(slat.length);
  });

  it("links each entrance test that has a guide: on the hub and on the profiles' test chips", () => {
    const guides = new Set(EXAM_GUIDE_SLUGS.map((s) => examGuidePath(s)));
    for (const to of Object.values(LAW_TEST_GUIDES)) expect(guides.has(to), to).toBe(true);

    renderAt("/law-colleges");
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/exams/clat");
    expect(hrefs).toContain("/exams/mh-cet-law");
    cleanup();

    renderAt(lawCollegePath("glc-mumbai"));
    expect(screen.getAllByRole("link", { name: "MH-CET Law" })[0]).toHaveAttribute("href", "/exams/mh-cet-law");
    cleanup();
    renderAt(lawCollegePath("mnlu-mumbai"));
    expect(screen.getAllByRole("link", { name: "CLAT" })[0]).toHaveAttribute("href", "/exams/clat");
  });
});
