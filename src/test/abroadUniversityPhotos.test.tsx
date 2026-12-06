import { cleanCredit } from "@/lib/abroadUniversityView";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AbroadUniversityDetail, AbroadUniversitySummary } from "@/api/abroadUniversities";

const createForeignStudent = vi.hoisted(() => vi.fn(() => Promise.resolve({ status: true })));
vi.mock("@/api/foreignStudent", () => ({ createForeignStudent }));
const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/leads", () => ({ captureLead }));
const api = vi.hoisted(() => ({
  fetchAbroadUniversities: vi.fn(),
  fetchAbroadUniversity: vi.fn(),
}));
vi.mock("@/api/abroadUniversities", () => api);

import StudyAbroadUniversities from "@/pages/StudyAbroadUniversities";
import StudyAbroadUniversity from "@/pages/StudyAbroadUniversity";
import { UniversityCard } from "@/components/study-abroad/UniversityCard";
import { ABROAD_UNIVERSITY_COUNTS } from "@/data/abroadUniversityCounts";
import { displayableImage, mergeSummaries, monogram } from "@/lib/abroadUniversityView";
import { ABROAD_UNIVERSITIES } from "@/data/abroadUniversities";

/**
 * Study-abroad university photos: the API adds campus photos and facts on top
 * of the bundled list, the page falls back to the bundled list whenever the
 * API fails or is empty, third-party photos always show their credit and
 * licence, and "Apply with ProCounsel" files the study-abroad enquiry.
 */

const WIKI_IMAGE = {
  url: "https://upload.wikimedia.org/wikipedia/commons/a/ab/Trinity.jpg",
  thumbUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Trinity.jpg/640px-Trinity.jpg",
  source: "wikimedia",
  credit: "Chris Light",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Trinity.jpg",
  caption: "Front Square",
  width: 1600,
  height: 1000,
};

function summary(over: Partial<AbroadUniversitySummary>): AbroadUniversitySummary {
  return {
    slug: "ireland-x",
    seedSlug: "x",
    name: "X",
    country: "ireland",
    countryName: "Ireland",
    city: null,
    campuses: [],
    levels: ["Undergraduate"],
    routeTypes: ["direct"],
    ranking: null,
    coverImage: null,
    logoUrl: null,
    ...over,
  };
}

const TRINITY = summary({
  slug: "ireland-trinity-college-dublin",
  seedSlug: "trinity-college-dublin",
  name: "Trinity College Dublin",
  city: "Dublin",
  levels: ["Undergraduate", "Postgraduate"],
  ranking: { source: "QS World University Rankings", rank: 87, year: 2026 },
  coverImage: WIKI_IMAGE,
});
const UCD = summary({ slug: "ireland-university-college-dublin", seedSlug: "university-college-dublin", name: "University College Dublin", city: "Dublin" });

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/study-abroad/universities" element={<StudyAbroadUniversities />} />
            <Route path="/study-abroad/universities/:country" element={<StudyAbroadUniversities />} />
            <Route path="/study-abroad/universities/:country/:slug" element={<StudyAbroadUniversity />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

const applyButtons = () => screen.queryAllByRole("button", { name: /^Get help applying to/ });

beforeEach(() => {
  api.fetchAbroadUniversities.mockReset();
  api.fetchAbroadUniversity.mockReset();
  createForeignStudent.mockClear();
  captureLead.mockClear();
});

describe("API and fallback", () => {
  it("falls back to the bundled list when the API fails", async () => {
    api.fetchAbroadUniversities.mockRejectedValue(new Error("503"));
    renderAt("/study-abroad/universities/ireland");
    await waitFor(() => expect(api.fetchAbroadUniversities).toHaveBeenCalledWith("ireland", expect.anything()));
    expect(applyButtons()).toHaveLength(ABROAD_UNIVERSITY_COUNTS.ireland);
    expect(document.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getAllByTestId("university-placeholder").length).toBeGreaterThan(0);
  });

  it("falls back to the bundled list when the API returns nothing", async () => {
    api.fetchAbroadUniversities.mockResolvedValue([]);
    renderAt("/study-abroad/universities/ireland");
    await waitFor(() => expect(api.fetchAbroadUniversities).toHaveBeenCalled());
    expect(applyButtons()).toHaveLength(ABROAD_UNIVERSITY_COUNTS.ireland);
  });

  it("uses the API's universities, photos and ranking when it answers", async () => {
    api.fetchAbroadUniversities.mockResolvedValue([TRINITY, UCD]);
    renderAt("/study-abroad/universities/ireland");
    await waitFor(() => expect(applyButtons()).toHaveLength(2));
    const card = applyButtons()[0].closest("li")!;
    expect(within(card).getByRole("heading")).toHaveTextContent("Trinity College Dublin");
    expect(within(card).getByText(/#87 QS 2026/)).toBeInTheDocument();
    expect(within(card).getByText("Dublin, Ireland")).toBeInTheDocument();
    expect(card.querySelector("img")?.getAttribute("src")).toBe(WIKI_IMAGE.thumbUrl);
    expect(card.querySelector("img")?.getAttribute("loading")).toBe("lazy");
  });

  it("keeps the bundled routes when merging, and drops third-party photos without a licence", () => {
    const unlicensed = { ...WIKI_IMAGE, license: null };
    const merged = mergeSummaries(
      [TRINITY, summary({ seedSlug: "university-college-dublin", name: "UCD", coverImage: unlicensed })],
      ABROAD_UNIVERSITIES.filter((u) => u.country === "ireland"),
    );
    const staticTrinity = ABROAD_UNIVERSITIES.find((u) => u.slug === "trinity-college-dublin")!;
    expect(merged[0].routes).toEqual(staticTrinity.routes);
    expect(merged[1].coverImage).toBeNull();
    expect(displayableImage({ url: "https://x.org/a.jpg", source: "upload" })).not.toBeNull();
    expect(displayableImage({ url: "http://x.org/a.jpg", source: "upload" })).toBeNull();
    expect(monogram("Trinity College Dublin")).toBe("TCD");
  });
});

describe("university card", () => {
  const view = { ...ABROAD_UNIVERSITIES.find((u) => u.slug === "trinity-college-dublin")!, city: "Dublin" };

  it("shows the credit and licence of a Wikimedia photo, linked to its source", () => {
    render(
      <MemoryRouter>
        <ul>
          <UniversityCard u={{ ...view, coverImage: WIKI_IMAGE }} onApply={() => {}} />
        </ul>
      </MemoryRouter>,
    );
    const credit = screen.getByRole("link", { name: "Photo: Chris Light, CC BY-SA 4.0" });
    expect(credit).toHaveAttribute("href", WIKI_IMAGE.sourceUrl);
    expect(credit).toHaveAttribute("target", "_blank");
  });

  it("shows no credit for our own uploads", () => {
    render(
      <MemoryRouter>
        <ul>
          <UniversityCard u={{ ...view, coverImage: { url: "https://cdn.example.com/a.jpg", source: "upload" } }} onApply={() => {}} />
        </ul>
      </MemoryRouter>,
    );
    expect(screen.queryByText(/^Photo:/)).toBeNull();
  });

  it("shows a monogram placeholder and no image when there is no photo", () => {
    render(
      <MemoryRouter>
        <ul>
          <UniversityCard u={view} onApply={() => {}} />
        </ul>
      </MemoryRouter>,
    );
    expect(screen.getByTestId("university-placeholder")).toHaveTextContent("TCD");
    expect(document.querySelector("img")).toBeNull();
    expect(screen.queryByText(/^Photo:/)).toBeNull();
  });

  it("links the card to the university's page", () => {
    render(
      <MemoryRouter>
        <ul>
          <UniversityCard u={view} onApply={() => {}} />
        </ul>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Trinity College Dublin" })).toHaveAttribute(
      "href",
      "/study-abroad/universities/ireland/trinity-college-dublin",
    );
  });
});

async function submitApplyDialog() {
  const dialog = screen.getByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
  fireEvent.change(within(dialog).getByLabelText("Mobile number"), { target: { value: "9876543210" } });
  fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "asha@example.com" } });
  fireEvent.click(within(dialog).getByRole("checkbox"));
  fireEvent.click(within(dialog).getByRole("button", { name: "Request a counsellor call" }));
  await waitFor(() => expect(createForeignStudent).toHaveBeenCalledTimes(1));
  return dialog;
}

describe("Apply with ProCounsel", () => {
  it("on a card opens the study-abroad enquiry for that university", async () => {
    api.fetchAbroadUniversities.mockResolvedValue([TRINITY, UCD]);
    renderAt("/study-abroad/universities/ireland");
    await waitFor(() => expect(applyButtons()).toHaveLength(2));
    const w = window as Window & { dataLayer?: Record<string, unknown>[] };
    w.dataLayer = [];
    fireEvent.click(screen.getByRole("button", { name: "Get help applying to Trinity College Dublin" }));
    expect(w.dataLayer).toContainEqual(
      expect.objectContaining({ event: "abroad_university_apply_open", university: "trinity-college-dublin", location: "card" }),
    );
    await submitApplyDialog();
    expect(createForeignStudent.mock.calls[0]).toEqual([
      expect.objectContaining({ interestedCountry: "Ireland", interestedUniversity: "Trinity College Dublin" }),
    ]);
    expect(captureLead).not.toHaveBeenCalled();
  });
});

describe("university page", () => {
  const DETAIL: AbroadUniversityDetail = {
    ...TRINITY,
    routes: [{ type: "direct", via: null, levels: ["Undergraduate", "Postgraduate"] }],
    description: "Trinity College Dublin is the sole constituent college of the University of Dublin.",
    descriptionSource: {
      name: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Trinity_College_Dublin",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    },
    website: "https://www.tcd.ie",
    founded: 1592,
    tuitionUsdApprox: 27000,
    gallery: [
      { ...WIKI_IMAGE, url: "https://upload.wikimedia.org/a/Library.jpg", credit: "Diliff", caption: "Long Room" },
      { url: "https://cdn.example.com/own.jpg", source: "upload" },
    ],
  };

  it("shows the photo, gallery with credits, credited description, facts and SEO", async () => {
    api.fetchAbroadUniversity.mockResolvedValue(DETAIL);
    renderAt("/study-abroad/universities/ireland/trinity-college-dublin");
    await screen.findByText(/sole constituent college/);
    expect(api.fetchAbroadUniversity).toHaveBeenCalledWith("trinity-college-dublin", "ireland", expect.anything());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Trinity College Dublin");
    expect(screen.getByRole("link", { name: "Photo: Chris Light, CC BY-SA 4.0" })).toHaveAttribute("href", WIKI_IMAGE.sourceUrl);
    expect(screen.getByRole("link", { name: "Photo: Diliff, CC BY-SA 4.0" })).toBeInTheDocument();
    expect(screen.getAllByText(/^Photo:/)).toHaveLength(2); // the uploaded photo carries no credit
    expect(screen.getByRole("link", { name: "Wikipedia" })).toHaveAttribute("href", DETAIL.descriptionSource!.url);
    expect(screen.getByText("1592")).toBeInTheDocument();
    expect(screen.getByText(/about US\$27,000 a year/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /tcd\.ie/ })).toHaveAttribute("href", "https://www.tcd.ie");
    await waitFor(() =>
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        "https://procounsel.co.in/study-abroad/universities/ireland/trinity-college-dublin/",
      ),
    );
    const schemas = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));
    const uni = schemas.find((s) => s?.["@type"] === "CollegeOrUniversity");
    expect(uni).toEqual(expect.objectContaining({ name: "Trinity College Dublin", foundingDate: "1592", sameAs: ["https://www.tcd.ie"] }));
    expect(document.title).toMatch(/^Trinity College Dublin/);
  });

  it("falls back to the bundled entry when the API fails, and Apply still files the enquiry", async () => {
    api.fetchAbroadUniversity.mockRejectedValue(new Error("offline"));
    renderAt("/study-abroad/universities/ireland/trinity-college-dublin");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Trinity College Dublin");
    await waitFor(() => expect(api.fetchAbroadUniversity).toHaveBeenCalled());
    expect(document.querySelector("img")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Get help applying to Trinity College Dublin" }));
    await submitApplyDialog();
    expect(createForeignStudent.mock.calls[0]).toEqual([
      expect.objectContaining({ interestedUniversity: "Trinity College Dublin", remarks: expect.stringContaining("/study-abroad/universities/ireland/trinity-college-dublin") }),
    ]);
  });

  it("an unknown university goes back to the country list", async () => {
    api.fetchAbroadUniversity.mockResolvedValue(null);
    api.fetchAbroadUniversities.mockRejectedValue(new Error("offline"));
    renderAt("/study-abroad/universities/ireland/no-such-university");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Universities in Ireland for Indian students");
  });
});


describe("cleanCredit", () => {
  it.each([
    ["(User: Wgreaves )", "Wgreaves"],
    ["Americasroof ( talk )", "Americasroof"],
    ["DavidOaks ( talk )self", "DavidOaks"],
    ["Alekjds 18:46, 12 September 2007 (UTC)", "Alekjds"],
    ["(Oinkers42)", "Oinkers42"],
    ["Ephilli2 at English Wikipedia : 8 August 2006 (original upload date)", "Ephilli2"],
    ["California Lutheran University. The original uploader was Drdemartino at English Wikipedia ..", "California Lutheran University"],
    ["Bubba73 (Jud McCranie)", "Bubba73 (Jud McCranie)"],
    ["Jane Doe", "Jane Doe"],
    ["Original uploader was Mattbuck at English Wikipedia .", "Mattbuck"],
  ])("%s -> %s", (raw, clean) => {
    expect(cleanCredit(raw)).toBe(clean);
  });

  it("shortens very long credits", () => {
    const long = "CZmarlin — Christopher Ziemnowicz, releases all rights but a photo credit would be appreciated if this image is used anywhere";
    expect(cleanCredit(long)).toBe("CZmarlin — Christopher Ziemnowicz");
    expect(cleanCredit("x".repeat(30) + " " + "y".repeat(40)).length).toBeLessThanOrEqual(61);
  });
});
