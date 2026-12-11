import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AbroadUniversityDetail } from "@/api/abroadUniversities";

const api = vi.hoisted(() => ({
  fetchAbroadUniversities: vi.fn(),
  fetchAbroadUniversity: vi.fn(),
}));
vi.mock("@/api/abroadUniversities", () => api);

import StudyAbroadUniversities from "@/pages/StudyAbroadUniversities";
import StudyAbroadUniversity from "@/pages/StudyAbroadUniversity";
import { ABROAD_UNIVERSITIES } from "@/data/abroadUniversities";
import { ABROAD_UNIVERSITY_COUNTS, ABROAD_UNIVERSITY_TOTAL } from "@/data/abroadUniversityCounts";
import { isIndexableUniversity, universityPath } from "@/lib/abroadUniversityView";
import { abroadUniversityStaticPath } from "@/lib/staticContent";
import {
  abroadUniversityRoutes,
  indexableAbroadUniversityRoutes,
  isIndexableDetail,
} from "../../scripts/abroad-universities.mjs";
import { getPrerenderRoutes, routeToPriority } from "../../scripts/site-routes.mjs";

/**
 * Study-abroad university pages in search: every page is prerendered (so
 * Cloudflare serves a real 200 page instead of 404.html), only the ones with a
 * description go in the sitemap, and the prerender gets the description from
 * the build-time snapshot because the API is blocked while it runs.
 */

describe("university routes for the prerender and the sitemap", () => {
  it("lists one page per bundled university, at the page's own URL", () => {
    const routes = abroadUniversityRoutes();
    expect(routes).toHaveLength(ABROAD_UNIVERSITY_TOTAL);
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes).toEqual(ABROAD_UNIVERSITIES.map(universityPath));
  });

  it("prerenders every university page", () => {
    const prerendered = new Set(getPrerenderRoutes());
    expect(abroadUniversityRoutes().filter((r) => !prerendered.has(r))).toEqual([]);
  });

  it("gives university pages a lower priority than the lists", () => {
    expect(routeToPriority(universityPath(ABROAD_UNIVERSITIES[0]))).toBe("0.7");
    expect(routeToPriority("/study-abroad/universities/uk")).toBe("0.8");
  });

  it("indexes a university only with a description and data of our own, like the page's robots tag", () => {
    const ranking = { source: "QS World University Rankings", rank: 81, year: 2026 };
    expect(isIndexableDetail({ description: "A university in Dublin.", ranking })).toBe(true);
    expect(isIndexableDetail({ description: "A university in Dublin.", tuitionUsdApprox: 30000 })).toBe(true);
    // A description alone (the Wikipedia excerpt) is not enough.
    expect(isIndexableDetail({ description: "A university in Dublin.", ranking: null, tuitionUsdApprox: null })).toBe(false);
    expect(isIndexableDetail({ description: "   ", ranking })).toBe(false);
    expect(isIndexableDetail({ description: null, ranking })).toBe(false);
    expect(isIndexableDetail(null)).toBe(false);
    for (const d of [{ description: "x", ranking }, { description: "x", ranking: null }, { description: null, tuitionUsdApprox: 1 }])
      expect(isIndexableUniversity(d)).toBe(isIndexableDetail(d));
  });

  it("submits only known, indexable university pages", () => {
    const root = mkdtempSync(join(tmpdir(), "abroad-seo-"));
    mkdirSync(join(root, "src/data"), { recursive: true });
    mkdirSync(join(root, "scripts"), { recursive: true });
    writeFileSync(
      join(root, "src/data/abroadUniversities.ts"),
      readFileSync(resolve(process.cwd(), "src/data/abroadUniversities.ts"), "utf8"),
    );
    const real = universityPath(ABROAD_UNIVERSITIES[0]);
    writeFileSync(
      join(root, "scripts/abroad-indexable.json"),
      JSON.stringify([real, "/study-abroad/universities/uk/not-a-university"]),
    );
    expect(indexableAbroadUniversityRoutes(root)).toEqual([real]);
    // No snapshot yet: nothing is submitted (the pages are noindex without one).
    expect(indexableAbroadUniversityRoutes(mkdtempSync(join(tmpdir(), "abroad-empty-")))).toEqual([]);
  });
});

const TRINITY_DETAIL: AbroadUniversityDetail = {
  slug: "ireland-trinity-college-dublin",
  seedSlug: "trinity-college-dublin",
  name: "Trinity College Dublin",
  country: "ireland",
  countryName: "Ireland",
  city: "Dublin",
  campuses: [],
  levels: ["Undergraduate"],
  routeTypes: ["direct"],
  ranking: null,
  coverImage: null,
  logoUrl: null,
  routes: [],
  description: "Trinity College Dublin is Ireland's oldest university, founded in 1592.",
  descriptionSource: null,
  website: null,
  founded: 1592,
  tuitionUsdApprox: null,
  gallery: [],
  logo: null,
};

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/study-abroad/universities/:country" element={<StudyAbroadUniversities />} />
            <Route path="/study-abroad/universities/:country/:slug" element={<StudyAbroadUniversity />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute("content");

describe("the build-time snapshot as the API fallback", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    api.fetchAbroadUniversities.mockReset();
    api.fetchAbroadUniversity.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the snapshot's description, noindex while it has no data of our own", async () => {
    api.fetchAbroadUniversity.mockRejectedValue(new Error("blocked"));
    fetchMock.mockResolvedValue(new Response(JSON.stringify(TRINITY_DETAIL), { status: 200 }));
    renderAt("/study-abroad/universities/ireland/trinity-college-dublin");
    expect(await screen.findByText(/Ireland's oldest university/)).toBeInTheDocument();
    await waitFor(() => expect(robots()).toMatch(/^noindex/));
  });

  it("is indexable once the snapshot has a ranking, when the API is unreachable", async () => {
    api.fetchAbroadUniversity.mockRejectedValue(new Error("blocked"));
    const ranked = { ...TRINITY_DETAIL, ranking: { source: "QS World University Rankings", rank: 75, year: 2026 } };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(ranked), { status: 200 }));
    renderAt("/study-abroad/universities/ireland/trinity-college-dublin");
    expect(await screen.findByText(/Ireland's oldest university/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      abroadUniversityStaticPath("ireland", "trinity-college-dublin"),
      expect.anything(),
    );
    await waitFor(() => expect(robots()).toMatch(/^index/));
  });

  it("stays on the bundled entry, noindex, when there is no snapshot either", async () => {
    api.fetchAbroadUniversity.mockRejectedValue(new Error("blocked"));
    fetchMock.mockResolvedValue(new Response("Not found", { status: 404 }));
    renderAt("/study-abroad/universities/ireland/trinity-college-dublin");
    expect(await screen.findByRole("heading", { level: 1, name: "Trinity College Dublin" })).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await waitFor(() => expect(robots()).toMatch(/^noindex/));
  });

  it("links every university in the country from the country page", async () => {
    api.fetchAbroadUniversities.mockRejectedValue(new Error("blocked"));
    fetchMock.mockResolvedValue(new Response("Not found", { status: 404 }));
    renderAt("/study-abroad/universities/ireland");
    const index = await screen.findByRole("navigation", { name: "All universities in Ireland" });
    const hrefs = [...index.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toHaveLength(ABROAD_UNIVERSITY_COUNTS.ireland);
    expect(hrefs).toContain("/study-abroad/universities/ireland/trinity-college-dublin");
  });
});
