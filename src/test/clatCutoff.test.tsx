import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CLAT_CUTOFFS_2026, CLAT_CUTOFFS_CHECKED } from "@/data/clatCutoffs2026";
import { LAW_COLLEGES } from "@/data/lawColleges";
import { CLAT_CUTOFF_PATH, LAW_COLLEGE_ROUTES, lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { searchSite } from "@/lib/siteSearch";
import { EXAM_GUIDES } from "@/content/examGuides";
import { getPrerenderRoutes } from "../../scripts/site-routes.mjs";
import ClatCutoffPage from "@/pages/law/ClatCutoffPage";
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
            <Route path="/clat-cutoff" element={<ClatCutoffPage />} />
            <Route path="/law-colleges" element={<LawCollegesHub />} />
            <Route path="/law-colleges/:slug" element={<LawCollegePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const PDF = /^https:\/\/s3\.ap-south-1\.amazonaws\.com\/files2026\.consortiumofnlus\.ac\.in\/list[15]\/UG-[A-Za-z]+-2026\.pdf$/;

describe("CLAT 2026 cut-off data", () => {
  it("every entry links its official 1st and 5th list and has a unique id", () => {
    const ids = CLAT_CUTOFFS_2026.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of CLAT_CUTOFFS_2026) {
      expect(e.firstList, e.id).toMatch(PDF);
      expect(e.finalList, e.id).toMatch(PDF);
      expect(e.firstList).toContain("/list1/");
      expect(e.finalList).toContain("/list5/");
      expect(e.final.length, e.id).toBeGreaterThan(0);
    }
    expect(CLAT_CUTOFFS_CHECKED.iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("is sorted by final General rank, and the final rank is never below the 1st-list rank", () => {
    const finals = CLAT_CUTOFFS_2026.map((e) => e.generalFinal ?? Infinity);
    expect([...finals].sort((a, b) => a - b)).toEqual(finals);
    for (const e of CLAT_CUTOFFS_2026)
      if (e.generalFirst !== null && e.generalFinal !== null) expect(e.generalFinal, e.id).toBeGreaterThanOrEqual(e.generalFirst);
    expect(CLAT_CUTOFFS_2026[0]).toMatchObject({ id: "nlsiu-bengaluru", generalFirst: 101, generalFinal: 120 });
  });

  it("rows with a note carry no rank, and ranked rows have one", () => {
    for (const e of CLAT_CUTOFFS_2026)
      for (const r of e.final) {
        if (r.note) expect(r.air, `${e.id} ${r.category}`).toBeNull();
        else expect(r.air, `${e.id} ${r.category}`).toBeGreaterThan(0);
      }
  });

  it("profile links point at real law college profiles", () => {
    const slugs = new Set(LAW_COLLEGES.map((c) => c.slug));
    for (const e of CLAT_CUTOFFS_2026) if (e.lawSlug) expect(slugs.has(e.lawSlug), e.lawSlug).toBe(true);
  });

  it("the page is prerendered, in the sitemap list and found by site search", () => {
    expect(LAW_COLLEGE_ROUTES).toContain(CLAT_CUTOFF_PATH);
    expect(new Set(getPrerenderRoutes()).has(CLAT_CUTOFF_PATH)).toBe(true);
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("clat cutoff")).toContain(CLAT_CUTOFF_PATH);
    expect(urls("nlu closing rank")).toContain(CLAT_CUTOFF_PATH);
  });
});

describe("CLAT cut-off page", () => {
  it("answers first, then lists every NLU course with its General ranks and official PDFs", () => {
    renderAt(CLAT_CUTOFF_PATH);
    expect(screen.getByRole("heading", { level: 1, name: /CLAT cut-off 2026/ })).toBeInTheDocument();
    expect(screen.getByText(/closing rank in the Consortium's final \(5th\) allotment list was 120 at NLSIU Bengaluru/)).toBeInTheDocument();

    const table = screen.getByRole("table", { name: /General category closing ranks by NLU/ });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(CLAT_CUTOFFS_2026.length);
    const first = within(rows[0]);
    expect(first.getByRole("link", { name: "NLSIU Bengaluru" })).toHaveAttribute("href", "#nlsiu-bengaluru");
    expect(first.getByText("101")).toBeInTheDocument();
    expect(first.getByText("120")).toBeInTheDocument();
    expect(first.getByRole("link", { name: "5th" })).toHaveAttribute("href", CLAT_CUTOFFS_2026[0].finalList);
  });

  it("shows every category for each NLU, with notes instead of ranks where the list has none", () => {
    renderAt(CLAT_CUTOFF_PATH);
    const mnlu = CLAT_CUTOFFS_2026.find((e) => e.lawSlug === "mnlu-mumbai")!;
    const details = document.getElementById(mnlu.id)!;
    expect(details.tagName).toBe("DETAILS");
    const table = within(details).getByRole("table");
    expect(within(table).getAllByRole("row").slice(1)).toHaveLength(mnlu.final.length);
    expect(within(details).getByRole("link", { name: /MNLU Mumbai: fees and seats/ })).toHaveAttribute("href", lawCollegePath("mnlu-mumbai"));

    const withNote = CLAT_CUTOFFS_2026.flatMap((e) => e.final).filter((r) => r.note === "met").length;
    expect(screen.getAllByText("Met within other categories")).toHaveLength(withNote);
  });

  it("says which NLUs are not covered, and links the CLAT guide and law colleges", () => {
    renderAt(CLAT_CUTOFF_PATH);
    expect(screen.getByText(/Not included: DNLU Jabalpur, RPNLU Prayagraj and NLU Meghalaya/)).toBeInTheDocument();
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/exams/clat", "/law-colleges", "/exams/mh-cet-law", "/law-counselling"]));
  });
});

describe("links to the CLAT cut-offs", () => {
  it("an NLU profile shows its CLAT 2026 closing rank and links its cut-off table", () => {
    const mnlu = CLAT_CUTOFFS_2026.find((e) => e.lawSlug === "mnlu-mumbai")!;
    renderAt(lawCollegePath("mnlu-mumbai"));
    expect(screen.getByText(/CLAT 2026 closing rank/)).toBeInTheDocument();
    expect(screen.getByText(mnlu.generalFinal!.toLocaleString("en-IN"))).toBeInTheDocument();
    const link = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === `${CLAT_CUTOFF_PATH}#${mnlu.id}`);
    expect(link).toBeTruthy();
  });

  it("a law college without CLAT cut-offs shows none", () => {
    renderAt(lawCollegePath("glc-mumbai"));
    expect(screen.queryByText(/CLAT 2026 closing rank/)).toBeNull();
  });

  it("the law hub and the CLAT guide link the cut-off page", () => {
    renderAt("/law-colleges");
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain(CLAT_CUTOFF_PATH);
    expect(hrefs).toContain("/exams/clat");
    const clat = EXAM_GUIDES.find((g) => g.slug === "clat")!;
    expect(clat.tools.map((t) => t.to)).toContain(CLAT_CUTOFF_PATH);
  });
});
