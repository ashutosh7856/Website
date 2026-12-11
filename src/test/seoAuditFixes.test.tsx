import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PageSEO from "@/components/SEO/PageSEO";
import { RelatedMbaPages, CAT_COUNSELLING_PATH } from "@/components/mba-public/MbaPublicUi";
import { displayCode, isCombinedIntake, seatSummary, INSTITUTES_WITH_LATEST_POLICY, INSTITUTES_ON_LATEST_BATCH, MBA_INSTITUTES } from "@/lib/mbaPublic";
import { buildFaqs } from "@/lib/mbaCollegeText";
import { catPageUpdated, catPhaseSince } from "@/lib/catSeason";
import { realRating } from "@/lib/counsellorRating";
import { sharedBioIds } from "@/lib/counsellorBio";
import { COUNSELLING_CITIES } from "@/lib/counsellingCities";
import { collegesForCity } from "@/lib/cityColleges";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderSeo(title: string, description: string) {
  render(
    <HelmetProvider>
      <PageSEO title={title} description={description} canonical="/x" />
    </HelmetProvider>,
  );
}

describe("titles and descriptions fit a search result", () => {
  it("adds the brand only while the title stays within 65 characters", async () => {
    renderSeo("CAT 2026 Answer Key", "Short description.");
    await vi.waitFor(() => expect(document.title).toBe("CAT 2026 Answer Key | ProCounsel"));
    cleanup();
    const long = "MHT-CET Option Form Filling 2027: Expert CAP Round Choice Filling";
    renderSeo(long, "Short description.");
    await vi.waitFor(() => expect(document.title).toBe(long));
    cleanup();
    renderSeo("CAT Counselling 2026–27: After CAT, IIM Calls, CAP, JAP & GD-PI | ProCounsel", "x");
    await vi.waitFor(() => expect(document.title).toBe("CAT Counselling 2026–27: After CAT, IIM Calls, CAP, JAP & GD-PI"));
  });

  it("ends long descriptions at a sentence or a word, never past 160 characters", async () => {
    const sentence = "A".repeat(110) + ". " + "Second sentence that runs well past the limit of one hundred and sixty characters total.";
    renderSeo("T", sentence);
    await vi.waitFor(() => {
      const d = document.head.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
      expect(d).toBe("A".repeat(110) + ".");
    });
    cleanup();
    const words = Array.from({ length: 40 }, (_, i) => `word${i}`).join(" ");
    renderSeo("T", words);
    await vi.waitFor(() => {
      const d = document.head.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
      expect(d.length).toBeLessThanOrEqual(160);
      expect(d.endsWith("…")).toBe(true);
      expect(d).toMatch(/ word\d+…$/);
    });
  });
});

describe("CAT counselling is reachable from every MBA page", () => {
  it("is always one of the related cards, except on its own page", () => {
    render(
      <MemoryRouter>
        <RelatedMbaPages current={MBA_PATHS.answerKey} />
      </MemoryRouter>,
    );
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toHaveLength(4);
    expect(hrefs).toContain(CAT_COUNSELLING_PATH);
    expect(hrefs).not.toContain(MBA_PATHS.answerKey);
  });
});

describe("seat counts are never one programme's when the source covers all of them", () => {
  const iima = MBA_INSTITUTES.find((i) => i.slug === "iim-ahmedabad")!;

  it("treats NIRF's combined PG intake as institute-wide", () => {
    expect(isCombinedIntake(iima.programs[0])).toBe(true);
    expect(seatSummary(iima)).toMatchObject({ seats: 455, perProgramme: false });
    const faq = buildFaqs(iima).find((f) => f.q.startsWith("How many seats"));
    expect(faq?.a).toMatch(/does not publish a seat count for each programme/);
    expect(faq?.a).toMatch(/455 seats for all its 2-year postgraduate programmes combined/);
  });

  it("hides placeholder programme codes", () => {
    expect(displayCode({ code: "P1" })).toBeNull();
    expect(displayCode({ code: "MBA-PGP" })).toBe("MBA-PGP");
  });

  it("names every IIM with a 2027-29 policy, including those whose minimums are not in yet", () => {
    for (const i of INSTITUTES_ON_LATEST_BATCH) expect(INSTITUTES_WITH_LATEST_POLICY).toContain(i);
  });
});

describe("CAT-season pages show when their copy last changed", () => {
  it("dates the page from the start of the current phase", () => {
    expect(catPhaseSince("2026-11-20")).toBeNull();
    expect(catPhaseSince("2026-12-09")).toBe("2026-12-08");
    expect(catPhaseSince("2026-12-11")).toBe("2026-12-11");
    expect(catPageUpdated("2026-12-11", "2026-12-02")).toBe("2026-12-11");
    // Never earlier than the last check of the CAT dates.
    expect(catPageUpdated("2026-11-20", "2026-12-02")).toBe("2026-12-07");
  });
});

describe("counsellor trust signals", () => {
  it("shows a rating only when someone has rated", () => {
    expect(realRating({ rating: 4, numberOfRatings: 0 })).toBe(0);
    expect(realRating({ rating: 4, numberOfRatings: "0" })).toBe(0);
    expect(realRating({ rating: 4.5, numberOfRatings: "3" })).toBe(4.5);
    expect(realRating(null)).toBe(0);
  });

  it("finds bios copied between counsellors", () => {
    const shared = "I'm shravan, a counsellor for MBA and engineering admissions with years of experience guiding students.";
    expect([...sharedBioIds({ a: shared, b: `  ${shared.toUpperCase()} `, c: "My own bio." })].sort()).toEqual(["a", "b"]);
  });
});

describe("city counselling pages carry local data", () => {
  it("each city gets its state's NEET counselling authority and MBBS seats", () => {
    for (const c of COUNSELLING_CITIES) {
      const local = collegesForCity(c);
      expect(local.medical.summary, c.slug).not.toBeNull();
      expect(local.medical.authority, c.slug).not.toBeNull();
    }
  });

  it("two cities in different states do not get the same local section", () => {
    const pune = collegesForCity(COUNSELLING_CITIES.find((c) => c.slug === "pune")!);
    const kochi = collegesForCity(COUNSELLING_CITIES.find((c) => c.slug === "kochi")!);
    expect(pune.nlus.map((n) => n.id)).toContain("mnlu-mumbai");
    expect(kochi.nlus.map((n) => n.id)).toEqual(["nuals-kochi"]);
    expect(pune.stateCounselling?.to).toBe("/mht-cet-counselling");
    expect(pune.byStream.find((g) => g.stream === "mba")?.colleges.length).toBeGreaterThan(0);
  });

  it("renders on the page", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { status: 200 })));
    const { default: CounsellingCityPage } = await import("@/pages/counselling/CounsellingCityPage");
    const { Routes, Route } = await import("react-router-dom");
    render(
      <HelmetProvider>
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
          <MemoryRouter initialEntries={["/counselling/kochi"]}>
            <Routes>
              <Route path="/counselling/:city" element={<CounsellingCityPage />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </HelmetProvider>,
    );
    expect(screen.getByRole("heading", { name: "Colleges and admissions in Kochi" })).toBeInTheDocument();
    expect(screen.getByText(/Kerala has 37 MBBS colleges/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /NUALS Kochi/ })).toHaveAttribute("href", "/clat-cutoff#nuals-kochi");
  });
});
