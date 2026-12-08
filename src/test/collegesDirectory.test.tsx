import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";
import { DEFAULT_FILTERS, buildDirectory, filterColleges, matchesQuery, type DirectorySource } from "@/lib/collegeDirectory";
import CollegesPage from "@/pages/Revamp/CollegesPage";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

const SNAPSHOT = COLLEGES_SNAPSHOT as unknown as DirectorySource[];
const ALL = buildDirectory(SNAPSHOT);
const byKey = (key: string) => ALL.find((c) => c.key === key)!;
const PARTNERS = new Set(Object.keys(PARTNER_COLLEGES).filter((s) => MBA_COLLEGE_CARDS[s]));

describe("college directory data", () => {
  it("lists every MBA college page once and every other directory college, without duplicates", () => {
    const keys = ALL.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const slug of Object.keys(MBA_COLLEGE_CARDS)) expect(keys).toContain(`mba:${slug}`);
    // A directory college with an MBA profile appears once, as that profile, with the directory's logo.
    expect(keys).not.toContain("dir:SJIMR_MUMBAI");
    expect(byKey("mba:spjimr-mumbai").logo).toBeTruthy();
    // The IIM Nagpur directory record has the wrong city and year: never listed from there.
    expect(keys).not.toContain("dir:IIMN_MUMBAI");
    expect(byKey("dir:VJTI_MUMBAI")).toMatchObject({ stream: "engineering", href: "/college-details/VJTI_MUMBAI", type: "Government" });
  });

  it("search: every word must start a word of the college; acronyms, exams and old city names work", () => {
    expect(matchesQuery(byKey("mba:spjimr-mumbai"), "spjimr")).toBe(true);
    expect(matchesQuery(byKey("dir:VJTI_MUMBAI"), "vjti")).toBe(true);
    expect(matchesQuery(byKey("dir:VJTI_MUMBAI"), "bombay")).toBe(true);
    expect(matchesQuery(byKey("mba:spjimr-mumbai"), "mba mumbai cat")).toBe(true);
    expect(matchesQuery(byKey("mba:spjimr-mumbai"), "mba pune")).toBe(false);
    // "cat" is a word prefix match, so "education" or "dedicated" never match it.
    const cat = filterColleges(ALL, { ...DEFAULT_FILTERS, q: "cat" }, PARTNERS);
    expect(cat.length).toBeGreaterThan(0);
    expect(cat.every((c) => c.exams.some((e) => /\bCAT\b/.test(e)) || /\bcat/i.test(c.name))).toBe(true);
    // The best name match comes first.
    expect(filterColleges(ALL, { ...DEFAULT_FILTERS, q: "jbims" }, PARTNERS)[0].key).toBe("mba:jbims-mumbai");
  });

  it("filters: partner colleges, state, exam and fee band; partner colleges first by default", () => {
    const partners = filterColleges(ALL, { ...DEFAULT_FILTERS, stream: "partners" }, PARTNERS);
    expect(partners.map((c) => c.mbaSlug).sort()).toEqual([...PARTNERS].sort());
    const all = filterColleges(ALL, DEFAULT_FILTERS, PARTNERS);
    expect(all.slice(0, PARTNERS.size).every((c) => c.mbaSlug && PARTNERS.has(c.mbaSlug))).toBe(true);
    const cheap = filterColleges(ALL, { ...DEFAULT_FILTERS, fee: "lt5" }, PARTNERS);
    expect(cheap.length).toBeGreaterThan(0);
    expect(cheap.every((c) => c.fee !== null && c.fee < 500000)).toBe(true);
    const cat = filterColleges(ALL, { ...DEFAULT_FILTERS, exam: "CAT", state: "Maharashtra" }, PARTNERS);
    expect(cat.every((c) => c.exams.includes("CAT") && c.state === "Maharashtra")).toBe(true);
    const byFee = filterColleges(ALL, { ...DEFAULT_FILTERS, sort: "fee-asc" }, PARTNERS).filter((c) => c.fee !== null);
    expect(byFee.map((c) => c.fee)).toEqual([...byFee.map((c) => c.fee)].sort((a, b) => a! - b!));
  });
});

function Where() {
  const loc = useLocation();
  return <output data-testid="url">{loc.pathname + loc.search}</output>;
}

function renderAt(url: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } })}>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path="/colleges" element={<><CollegesPage /><Where /></>} />
            <Route path="*" element={<Where />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("/colleges page", () => {
  it("shows the search, the partner colleges and a crawlable link to every college", () => {
    const { container } = renderAt("/colleges");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Find the right college/);
    expect(screen.getByRole("combobox", { name: /Search colleges/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Partner colleges" })).toBeInTheDocument();
    const hrefs = new Set([...container.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
    for (const c of ALL) expect(hrefs).toContain(c.href);
    expect(screen.getByText(String(ALL.length), { selector: "span" })).toBeInTheDocument();
  });

  it("typing filters the results, suggests colleges and keeps the search in the URL", async () => {
    renderAt("/colleges");
    const box = screen.getByRole("combobox", { name: /Search colleges/ });
    fireEvent.change(box, { target: { value: "vjti" } });
    const list = await screen.findByRole("listbox", { name: "Matching colleges" });
    expect(within(list).getAllByRole("option")[0]).toHaveTextContent("Veermata Jijabai Technological Institute");
    expect(screen.getByRole("heading", { name: "Search results" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Partner colleges" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("/colleges?q=vjti"));

    fireEvent.click(within(list).getAllByRole("option")[0]);
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("/college-details/VJTI_MUMBAI"));
  });

  it("opens a shared search from the URL", async () => {
    renderAt("/colleges?q=pune&stream=mba");
    await waitFor(() => expect(screen.getByRole("heading", { name: "Search results" })).toBeInTheDocument());
    expect(screen.getByTestId("url")).toHaveTextContent("/colleges?q=pune&stream=mba");
    expect(screen.getByRole("button", { name: "Remove filter “pune”" })).toBeInTheDocument();
    const results = screen.getByRole("heading", { name: "Search results" }).closest("section")!;
    const cards = within(results).getAllByRole("article");
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(card).toHaveTextContent(/Pune/);
  });

  it("explains an empty search and offers to show everything", () => {
    renderAt("/colleges");
    fireEvent.change(screen.getByRole("combobox", { name: /Search colleges/ }), { target: { value: "zzzz nothing" } });
    expect(screen.getByText("No colleges match this search")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all colleges" }));
    expect(screen.getByRole("heading", { name: "All colleges" })).toBeInTheDocument();
  });
});
