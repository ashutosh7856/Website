import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const createForeignStudent = vi.hoisted(() => vi.fn(() => Promise.resolve({ status: true })));
vi.mock("@/api/foreignStudent", () => ({ createForeignStudent }));
const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/leads", () => ({ captureLead }));
// The abroad-universities API is not reachable in tests: the pages fall back to the bundled list.
vi.mock("@/api/abroadUniversities", () => ({
  fetchAbroadUniversities: vi.fn(() => Promise.reject(new Error("offline"))),
  fetchAbroadUniversity: vi.fn(() => Promise.reject(new Error("offline"))),
  fetchFeaturedAbroadUniversities: vi.fn(() => Promise.reject(new Error("offline"))),
}));

import StudyAbroadUniversities from "@/pages/StudyAbroadUniversities";
import StudyAbroad from "@/pages/StudyAbroad";
import { ABROAD_PATHWAY_CENTRES, ABROAD_UNIVERSITIES } from "@/data/abroadUniversities";
import { ABROAD_UNIVERSITY_COUNTS, ABROAD_UNIVERSITY_TOTAL } from "@/data/abroadUniversityCounts";
import { ABROAD_UNIVERSITY_ROUTES, matchesFilter, matchesSearch, routeLabel } from "@/lib/abroadUniversities";
import { STATIC_ROUTES } from "../../scripts/site-routes.mjs";

/**
 * "Universities we can help you apply to" (/study-abroad/universities): data
 * from the partner spreadsheets (names and study levels only), and Apply going
 * to the study-abroad desk with the university.
 */

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/study-abroad" element={<StudyAbroad />} />
            <Route path="/study-abroad/universities" element={<StudyAbroadUniversities />} />
            <Route path="/study-abroad/universities/:country" element={<StudyAbroadUniversities />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe("the university data", () => {
  it("carries no commercial terms from the spreadsheets", () => {
    const text = readFileSync(join(process.cwd(), "src/data/abroadUniversities.ts"), "utf8");
    expect(text).not.toMatch(/commission|claw ?back|invoice|\d+(\.\d+)?\s?%|\b(AUD|GBP|USD|EUR)\s?\d/i);
  });

  it("one entry per university, each with a way in, and the counts file matches", () => {
    const keys = ABROAD_UNIVERSITIES.map((u) => `${u.country}/${u.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(ABROAD_UNIVERSITIES.every((u) => u.routes.length > 0)).toBe(true);
    expect(ABROAD_UNIVERSITIES).toHaveLength(ABROAD_UNIVERSITY_TOTAL);
    for (const [country, n] of Object.entries(ABROAD_UNIVERSITY_COUNTS)) {
      expect(ABROAD_UNIVERSITIES.filter((u) => u.country === country)).toHaveLength(n);
    }
  });

  it("pathway colleges sit under their university, not as duplicates", () => {
    const exeter = ABROAD_UNIVERSITIES.filter((u) => u.country === "uk" && u.name === "University of Exeter");
    expect(exeter).toHaveLength(1);
    expect(exeter[0].routes.map(routeLabel)).toEqual(["Direct entry", "Pathway via INTO"]);
    const unsw = ABROAD_UNIVERSITIES.find((u) => u.name === "University of New South Wales")!;
    expect(unsw.routes.map(routeLabel)).toContain("Pathway via UNSW College");
    expect(ABROAD_UNIVERSITIES.some((u) => /UNSW College|Deakin College|International Study Centre/.test(u.name))).toBe(false);
  });

  it("rows set aside for a decision are not on the site", () => {
    const names = [...ABROAD_UNIVERSITIES.map((u) => u.name), ...ABROAD_PATHWAY_CENTRES.map((p) => p.name)].join(" | ");
    expect(names).not.toMatch(/Boarding School|Preparatory School|High School|Summer Programs|American University of Greece|OXFORD INTERNATIONAL EDUCATION$/);
  });

  it("filters and search", () => {
    const sunderland = ABROAD_UNIVERSITIES.find((u) => u.name === "University of Sunderland")!;
    expect(matchesFilter(sunderland, "india")).toBe(true);
    expect(matchesSearch(sunderland, "london")).toBe(true);
    expect(matchesSearch(sunderland, "oxford")).toBe(false);
  });

  it("every university page is prerendered and in the sitemap", () => {
    for (const r of ABROAD_UNIVERSITY_ROUTES) expect(STATIC_ROUTES).toContain(r);
  });
});

describe("university pages", () => {
  beforeEach(() => createForeignStudent.mockClear());

  it("the study-abroad page links each country's list", () => {
    renderAt("/study-abroad");
    expect(screen.getByRole("heading", { name: "Universities we help you apply to" })).toBeInTheDocument();
    for (const c of ["uk", "usa", "australia", "ireland"]) {
      expect(document.querySelector(`a[href="/study-abroad/universities/${c}"]`)).not.toBeNull();
    }
  });

  it("a country page lists its universities, filters them, and never calls a listed university a partner", () => {
    renderAt("/study-abroad/universities/ireland");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Universities in Ireland for Indian students");
    const list = screen.getAllByRole("listitem").filter((li) => within(li).queryByRole("button", { name: /^Get help applying to/ }));
    expect(list).toHaveLength(ABROAD_UNIVERSITY_COUNTS.ireland);
    // Being listed must never read as a partnership.
    expect(document.body.textContent).not.toMatch(/partner/i);
    // No stats row or compilation notes for visitors.
    expect(document.body.textContent).not.toMatch(/How to read this list|World-ranked|as published/i);
    // Each card's "Apply with ProCounsel" button is named for its university, so no bare "Apply" button.
    expect(screen.queryByRole("button", { name: /^Apply/ })).toBeNull();
    expect(screen.getAllByText("Apply with ProCounsel")).toHaveLength(ABROAD_UNIVERSITY_COUNTS.ireland);
    fireEvent.change(screen.getByPlaceholderText("Search by university or city"), { target: { value: "Trinity" } });
    expect(screen.getByRole("button", { name: "Get help applying to Trinity College Dublin" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Get help applying to University College Dublin" })).toBeNull();
  });

  it("Apply files a study-abroad enquiry with the university, country, level and intake", async () => {
    renderAt("/study-abroad/universities/ireland");
    fireEvent.click(screen.getByRole("button", { name: "Get help applying to Trinity College Dublin" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(within(dialog).getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "asha@example.com" } });
    fireEvent.change(within(dialog).getByLabelText("Intake"), { target: { value: "September 2027" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Request a counsellor call" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(/agree to be contacted/);
    fireEvent.click(within(dialog).getByRole("checkbox"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Request a counsellor call" }));
    await waitFor(() => expect(createForeignStudent).toHaveBeenCalledTimes(1));
    expect(createForeignStudent.mock.calls[0]).toEqual([
      expect.objectContaining({
        name: "Asha Patil",
        phone: "9876543210",
        email: "asha@example.com",
        interestedCountry: "Ireland",
        interestedUniversity: "Trinity College Dublin",
        startYear: "2027",
        remarks: expect.stringContaining("Help applying to: Trinity College Dublin (Ireland)"),
      }),
    ]);
    expect(await within(dialog).findByRole("status")).toHaveTextContent(/Thanks, Asha/);
    // Never the counselling CRM.
    expect(captureLead).not.toHaveBeenCalled();
  });

  it("an unknown country goes back to the overview", () => {
    renderAt("/study-abroad/universities/narnia");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Explore universities abroad");
  });
});
