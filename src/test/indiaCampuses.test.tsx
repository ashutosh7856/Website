import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { INDIA_CAMPUSES } from "@/data/indiaCampuses";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";
import { INDIA_CAMPUS_ROUTES, INDIA_CAMPUS_SLUGS, indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { partnerFacts } from "@/lib/partnerFacts";
import { sortPartners } from "@/lib/partnerFacts";
import { resolvePartnerList } from "@/lib/partnerLinks";
import { searchSite } from "@/lib/siteSearch";
import { getPrerenderRoutes } from "../../scripts/site-routes.mjs";
import IndiaCampusPage from "@/pages/campuses/IndiaCampusPage";
import IndiaCampusesHub from "@/pages/campuses/IndiaCampusesHub";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderAt(path: string) {
  // The partner list API is unreachable in tests, so the bundled list is used.
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/international-campuses" element={<IndiaCampusesHub />} />
            <Route path="/international-campuses/:slug" element={<IndiaCampusPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("international campuses data", () => {
  it("has one verified profile per route slug", () => {
    expect(INDIA_CAMPUSES.map((c) => c.slug).sort()).toEqual([...INDIA_CAMPUS_SLUGS].sort());
  });

  it("every campus cites official https sources and a checked date", () => {
    for (const c of INDIA_CAMPUSES) {
      expect(c.sources.length, c.slug).toBeGreaterThan(0);
      for (const s of c.sources) expect(s.url, c.slug).toMatch(/^https:\/\//);
      for (const p of c.programmes) if (p.feeSourceUrl) expect(p.feeSourceUrl, p.name).toMatch(/^https:\/\//);
      expect(c.website).toMatch(/^https:\/\//);
      expect(c.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("fees are positive rupee amounts or left out", () => {
    for (const c of INDIA_CAMPUSES) for (const p of c.programmes) if (p.feePerYear !== null) expect(p.feePerYear).toBeGreaterThan(10000);
  });

  it("logo files exist in public/", () => {
    for (const c of INDIA_CAMPUSES) if (c.logo) expect(existsSync(`public${c.logo}`), c.logo).toBe(true);
  });

  it("the hub and every campus page are prerendered and in the sitemap list", () => {
    const routes = new Set(getPrerenderRoutes());
    for (const r of INDIA_CAMPUS_ROUTES) expect(routes.has(r), r).toBe(true);
  });
});

describe("campuses as partners", () => {
  it("partner facts link to the campus page and show study levels", () => {
    const f = partnerFacts("university-of-bristol-mumbai");
    expect(f?.kind).toBe("campus");
    expect(f?.href).toBe("/international-campuses/university-of-bristol-mumbai");
    expect(f?.tags).toEqual(expect.arrayContaining(["Undergraduate", "Postgraduate"]));
    expect(f?.feeValue).toBe(1100000);
  });

  it("the bundled partner list includes every campus, and they survive the partner sort", () => {
    for (const slug of INDIA_CAMPUS_SLUGS) expect(PARTNER_COLLEGES[slug], slug).toBeDefined();
    const sorted = sortPartners(resolvePartnerList(undefined)).map((p) => p.slug);
    for (const slug of INDIA_CAMPUS_SLUGS) expect(sorted, slug).toContain(slug);
  });

  it("MBA partners still resolve to their MBA page", () => {
    expect(partnerFacts("iims-pune")?.href).toBe("/mba-colleges/iims-pune");
    expect(partnerFacts("no-such-college")).toBeNull();
  });
});

describe("campus pages", () => {
  it("a campus page shows the name, programmes with fees, sources and the partner label", async () => {
    const c = INDIA_CAMPUSES.find((x) => x.slug === "university-of-aberdeen-mumbai")!;
    renderAt(indiaCampusPath(c.slug));
    expect(screen.getByRole("heading", { level: 1, name: c.name })).toBeInTheDocument();
    expect(screen.getByText("MBA")).toBeInTheDocument();
    expect(screen.getByText("₹15 lakh a year")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /UGC Letter of Approval/ })).toHaveAttribute("href", "https://www.abdn.ac.uk/news/25937/");
    expect(await screen.findByText("ProCounsel partner")).toBeInTheDocument();
  });

  it("an unknown campus slug goes back to the hub", () => {
    renderAt("/international-campuses/nope");
    expect(screen.getByRole("heading", { level: 1, name: /International university campuses in India/ })).toBeInTheDocument();
  });

  it("the hub links every campus", () => {
    renderAt("/international-campuses");
    for (const c of INDIA_CAMPUSES) expect(screen.getByRole("link", { name: new RegExp(c.name) })).toHaveAttribute("href", indiaCampusPath(c.slug));
  });
});

describe("site search", () => {
  it("finds campuses by university and city", () => {
    const urls = (q: string) => searchSite(q).flatMap((g) => g.hits.map((h) => h.url));
    expect(urls("bristol")).toContain("/international-campuses/university-of-bristol-mumbai");
    expect(urls("aberdeen mumbai")).toContain("/international-campuses/university-of-aberdeen-mumbai");
    expect(urls("foreign university campus")).toContain("/international-campuses");
  });
});
