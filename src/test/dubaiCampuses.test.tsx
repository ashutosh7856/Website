import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DUBAI_CAMPUSES } from "@/data/dubaiCampuses";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";
import { DUBAI_CAMPUS_ROUTES, DUBAI_CAMPUS_SLUGS, dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import { partnerFacts, sortPartners } from "@/lib/partnerFacts";
import { resolvePartnerList } from "@/lib/partnerLinks";
import { partnerPromoMode } from "@/lib/partnerPromoPages";
import { searchSite } from "@/lib/siteSearch";
import { getPrerenderRoutes } from "../../scripts/site-routes.mjs";
import DubaiCampusPage from "@/pages/campuses/DubaiCampusPage";
import DubaiCampusesHub from "@/pages/campuses/DubaiCampusesHub";
import DubaiPartnerPromo from "@/components/colleges/DubaiPartnerPromo";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderAt(path: string, extra?: React.ReactNode) {
  // The partner list API is unreachable in tests, so the bundled list is used.
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/dubai-colleges" element={<DubaiCampusesHub />} />
            <Route path="/dubai-colleges/:slug" element={<DubaiCampusPage />} />
            <Route path="/promo" element={extra} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("Dubai campuses data", () => {
  it("has one verified profile per route slug", () => {
    expect(DUBAI_CAMPUSES.map((c) => c.slug).sort()).toEqual([...DUBAI_CAMPUS_SLUGS].sort());
  });

  it("every campus cites official https sources, a checked date and fees in their own currency", () => {
    for (const c of DUBAI_CAMPUSES) {
      expect(c.sources.length, c.slug).toBeGreaterThan(0);
      for (const s of c.sources) expect(s.url, c.slug).toMatch(/^https:\/\//);
      for (const p of c.programmes) {
        if (p.feeSourceUrl) expect(p.feeSourceUrl, p.name).toMatch(/^https:\/\//);
        if (p.fee) expect(p.fee, p.name).toMatch(/^(AED|USD) \d/);
      }
      expect(c.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("logo and photo files exist in public/", () => {
    for (const c of DUBAI_CAMPUSES) {
      for (const f of [c.logo, c.cover]) if (f) expect(existsSync(`public${f}`), f).toBe(true);
    }
  });

  it("both are always partners, are prerendered and in the sitemap routes", async () => {
    for (const slug of DUBAI_CAMPUS_SLUGS) expect(PARTNER_COLLEGES[slug]).toBeDefined();
    const live = resolvePartnerList([{ slug: "iims-pune", applyLinks: [], coverUrl: null, logoUrl: null, gallery: [] }]);
    for (const slug of DUBAI_CAMPUS_SLUGS) expect(live.some((p) => p.slug === slug)).toBe(true);
    const routes = getPrerenderRoutes();
    for (const r of DUBAI_CAMPUS_ROUTES) expect(routes).toContain(r);
  });

  it("partner cards show the fee as published and the Dubai campuses sort first", () => {
    const f = partnerFacts("siu-dubai");
    expect(f?.kind).toBe("dubai");
    expect(f?.href).toBe(dubaiCampusPath("siu-dubai"));
    expect(f?.feeText).toBe("AED 42,000/yr");
    const sorted = sortPartners(resolvePartnerList(undefined));
    expect(sorted.slice(0, 2).map((p) => p.slug)).toEqual(["siu-dubai", "sp-jain-dubai"]);
  });

  it("site search finds them", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("sp jain dubai")).toContain("/dubai-colleges/sp-jain-dubai");
    expect(urls("symbiosis dubai")).toContain("/dubai-colleges/siu-dubai");
  });
});

describe("partner band pages", () => {
  it("shows on blogs, MBA, IIM and tool pages, Dubai only where partners are already listed, never on predictors", () => {
    expect(partnerPromoMode("/admissions/blogs/slug/some-post")).toBe("full");
    expect(partnerPromoMode("/mba-colleges/iims-pune")).toBe("full");
    expect(partnerPromoMode("/iim-shortlists-2027")).toBe("full");
    expect(partnerPromoMode("/jee-main-score-calculator")).toBe("full");
    expect(partnerPromoMode("/cat-2026-answer-key")).toBe("full");
    expect(partnerPromoMode("/xat-2027-answer-key")).toBe("full");
    expect(partnerPromoMode("/mba-resources/some-guide")).toBe("full");
    expect(partnerPromoMode("/jee-rank-predictor")).toBe("full");
    expect(partnerPromoMode("/cat-percentile-predictor")).toBe("full");
    expect(partnerPromoMode("/neet-cutoffs")).toBe("full");
    expect(partnerPromoMode("/study-abroad/university-predictor")).toBeNull();
    expect(partnerPromoMode("/")).toBeNull();
    expect(partnerPromoMode("/dubai-colleges")).toBeNull();
    expect(partnerPromoMode("/mba/dashboard")).toBeNull();
  });

  it("lists the Dubai campuses first, then other partners", async () => {
    renderAt("/promo", <DubaiPartnerPromo page="test" />);
    expect(screen.getByRole("heading", { name: "Study in Dubai with ProCounsel" })).toBeInTheDocument();
    const names = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(names.slice(0, 2)).toEqual(["SIU Dubai", "SP Jain Dubai"]);
    expect(screen.getByText("More partner colleges")).toBeInTheDocument();
  });

  it("dubaiOnly leaves the other partners out", () => {
    renderAt("/promo", <DubaiPartnerPromo page="test" dubaiOnly />);
    expect(screen.queryByText("More partner colleges")).toBeNull();
  });
});

describe("Dubai campus pages", () => {
  it("profile shows the partner label, Apply now, programmes with fees and sources", async () => {
    renderAt("/dubai-colleges/siu-dubai");
    expect(await screen.findByRole("heading", { level: 1, name: "Symbiosis International University, Dubai" })).toBeInTheDocument();
    expect(screen.getByText("ProCounsel partner")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Apply now to SIU Dubai/ }).length).toBeGreaterThan(0);
    expect(screen.getByText("AED 53,550 a year")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Undergraduate catalogue 2026-27/ })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/siu-dubai\.ac\.ae\//));
  });

  it("hub lists both campuses", async () => {
    renderAt("/dubai-colleges");
    expect(await screen.findByRole("heading", { level: 1, name: "Study in Dubai" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "SIU Dubai" })).toHaveAttribute("href", "/dubai-colleges/siu-dubai");
    expect(screen.getByRole("link", { name: "SP Jain Dubai" })).toHaveAttribute("href", "/dubai-colleges/sp-jain-dubai");
  });

  it("an unknown slug goes back to the hub", async () => {
    renderAt("/dubai-colleges/nope");
    expect(await screen.findByRole("heading", { level: 1, name: "Study in Dubai" })).toBeInTheDocument();
  });
});
