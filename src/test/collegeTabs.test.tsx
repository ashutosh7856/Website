import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
vi.mock("@/api/leads", async (original) => ({ ...(await original<typeof import("@/api/leads")>()), captureLead }));

import CollegeTabPage from "@/pages/mba-public/CollegeTabPage";
import MbaCollegeSlug from "@/pages/mba-public/MbaCollegeSlug";
import ExamPage from "@/pages/mba-public/ExamPage";
import { LeadHooks } from "@/components/mba-public/LeadHooks";
import { officialBrochure } from "@/lib/mbaCollegeText";
import { collegeTabsFor } from "@/lib/mbaRoutes.mjs";

/** College tab pages, exam tabs and key facts, and the Get updates / Brochure hooks. */

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/mba-colleges/:slug" element={<MbaCollegeSlug />} />
            <Route path="/mba-colleges/:slug/:tab" element={<CollegeTabPage />} />
            <Route path="/mba-entrance-exams/:exam" element={<ExamPage />} />
            <Route path="*" element={<div data-testid="elsewhere" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("which tabs a college gets", () => {
  const base = { slug: "x", name: "X", city: "Pune", programs: [], cutoffs: [], acceptedExams: [], selectionProcess: [], keyDates: null };
  it("a tab only when the data answers it", () => {
    expect(collegeTabsFor({ institutes: [] }, base)).toEqual([]);
    expect(
      collegeTabsFor(
        { institutes: [] },
        { ...base, programs: [{ name: "PGDM", feeTotal: 900000, medianSalary: null }] },
      ),
    ).toEqual(["fees"]);
    expect(
      collegeTabsFor(
        { institutes: [] },
        { ...base, programs: [{ name: "PGDM", feeTotal: null, medianSalary: 1200000 }], acceptedExams: ["cat"] },
      ),
    ).toEqual(["placements"]);
  });

  it("admission needs the exams plus the steps or the dates", () => {
    const withExams = { ...base, acceptedExams: ["cat"] };
    expect(collegeTabsFor({ institutes: [] }, withExams)).toEqual([]);
    expect(collegeTabsFor({ institutes: [] }, { ...withExams, selectionProcess: [{ stage: 1 }] })).toEqual(["admission"]);
    expect(
      collegeTabsFor({ institutes: [] }, { ...withExams, keyDates: { applicationOpens: null, applicationDeadline: "2026-12-20", examDate: null } as never }),
    ).toEqual(["admission"]);
  });

  it("a cut-off tab from published cut-off records too, not only IIM policies", () => {
    const snapshot = { institutes: [], catCutoffs: [{ slug: "x-cut", profileSlug: "x", records: [{ category: "General", pwd: false, overall: 90 }] }] };
    expect(collegeTabsFor(snapshot, base)).toEqual(["cutoff"]);
  });
});

describe("officialBrochure", () => {
  it("prefers a prospectus or brochure, then an admission policy; never a non-official link", () => {
    const policy = { title: "IIM X Admission Policy 2026-28", url: "https://iimx.ac.in/policy.pdf" };
    const prospectus = { title: "IIM X Prospectus 2026-28", url: "https://iimx.ac.in/prospectus.pdf" };
    const page = { title: "IIM X fees page", url: "https://iimx.ac.in/fees" };
    expect(officialBrochure([page, policy, prospectus])).toBe(prospectus);
    expect(officialBrochure([page, policy])).toBe(policy);
    expect(officialBrochure([page])).toBeNull();
    expect(officialBrochure([{ title: "Brochure", url: "" }])).toBeNull();
  });
});

describe("<LeadHooks />", () => {
  const renderHooks = (brochure: { url: string; title: string } | null) =>
    render(
      <MemoryRouter>
        <LeadHooks name="IIM X" kind="college" slug="iim-x" exam="CAT" brochure={brochure} />
      </MemoryRouter>,
    );

  it("no brochure in the data: only Get updates", () => {
    renderHooks(null);
    expect(screen.getByRole("button", { name: "Get updates" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Brochure" })).toBeNull();
  });

  it("Brochure: name and mobile first, a lead for that college, then the official document", async () => {
    captureLead.mockClear();
    renderHooks({ url: "https://iimx.ac.in/prospectus.pdf", title: "Prospectus" });
    fireEvent.click(screen.getByRole("button", { name: "Brochure" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
    fireEvent.change(within(dialog).getByLabelText("Mobile number"), { target: { value: "9876543210" } });
    fireEvent.click(within(dialog).getByRole("checkbox"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Continue" }));
    const link = await within(dialog).findByRole("link", { name: /open the official brochure/i });
    expect(link).toHaveAttribute("href", "https://iimx.ac.in/prospectus.pdf");
    expect(captureLead.mock.calls[0]).toEqual([
      expect.objectContaining({
        interestedCourseName: "MBA",
        interestedCollegeName: "IIM X",
        remarks: expect.stringContaining("Brochure: IIM X"),
      }),
    ]);
  });
});

describe("college tab pages", () => {
  it("the profile links every tab the college has, and the fees tab compares it with its peers", async () => {
    renderAt("/mba-colleges/iim-ahmedabad");
    const tabs = screen.getByRole("navigation", { name: /IIM Ahmedabad pages/ });
    expect(within(tabs).getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(within(tabs).getByRole("link", { name: "Courses & Fees" })).toHaveAttribute("href", "/mba-colleges/iim-ahmedabad/fees");
    expect(within(tabs).getByRole("link", { name: "Cut-off" })).toHaveAttribute("href", "/mba-colleges/iim-ahmedabad/cutoff");
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
  });

  it("fees: the fee structure table and a peer comparison with the college highlighted", async () => {
    renderAt("/mba-colleges/iim-ahmedabad/fees");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/IIM Ahmedabad Fees 2027/);
    expect(screen.getByRole("heading", { name: /What is the fee for each IIM Ahmedabad programme/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /How do IIM Ahmedabad's fees compare/ })).toBeInTheDocument();
    const tabs = screen.getByRole("navigation", { name: /IIM Ahmedabad pages/ });
    expect(within(tabs).getByRole("link", { name: "Courses & Fees" })).toHaveAttribute("aria-current", "page");
    await waitFor(() => expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://procounsel.co.in/mba-colleges/iim-ahmedabad/fees/"));
  });

  it("cut-off for a non-IIM: its policy minimum, without repeating the same minimum as a second table", () => {
    renderAt("/mba-colleges/spjimr-mumbai/cutoff");
    expect(screen.getByRole("heading", { name: /What CAT percentile does SPJIMR require/ })).toBeInTheDocument();
    // SPJIMR's published records are its minimum to apply, already in the policy table.
    expect(screen.queryByRole("heading", { name: /What are SPJIMR.*CAT cut-offs/ })).toBeNull();
  });

  it("a tab the data does not support goes back to the profile", () => {
    renderAt("/mba-colleges/iim-ahmedabad/admission-and-more");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/IIM Ahmedabad/);
    expect(screen.queryByTestId("elsewhere")).toBeNull();
  });
});

describe("exam pages", () => {
  it("open with the key facts and a tab row", () => {
    renderAt("/mba-entrance-exams/xat");
    expect(screen.getByRole("heading", { name: "XAT at a glance" })).toBeInTheDocument();
    const tabs = screen.getByRole("navigation", { name: "XAT pages" });
    expect(within(tabs).getByRole("link", { name: "Exam pattern" })).toHaveAttribute("href", "#pattern");
    expect(within(tabs).getByRole("link", { name: "Dates" })).toHaveAttribute("href", "#dates");
    expect(screen.getByRole("button", { name: "Get updates" })).toBeInTheDocument();
  });
});

describe("cut-off pages on another exam (MAH-CET CAP, SNAP)", () => {
  const base = { slug: "x", name: "X", city: "Pune", programs: [], cutoffs: [], acceptedExams: [], selectionProcess: [], keyDates: null };
  it("an official non-CAT cut-off earns a cut-off tab", () => {
    const cut = { examId: "snap", exam: "SNAP", batch: "2026-28", category: "General", overall: 97, stage: "shortlisting", notes: null, source: {} };
    expect(collegeTabsFor({ institutes: [] }, { ...base, examCutoffs: [cut] })).toEqual(["cutoff"]);
  });

  it("JBIMS: MAH-CET closing percentile, labelled as not a CAT percentile, linked to its source", async () => {
    renderAt("/mba-colleges/jbims-mumbai/cutoff");
    await waitFor(() => expect(document.title).toMatch(/^JBIMS.*Cutoff.*MAH-CET/));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/JBIMS.*Cut-off: MAH-CET Percentile/);
    const table = screen.getByRole("table", { name: /MAH-MBA\/MMS CET cut-offs/ });
    expect(within(table).getByText("99.96")).toBeTruthy();
    expect(document.body.textContent).toMatch(/not a CAT percentile/);
    expect(document.body.textContent).not.toMatch(/Closing percentile, CAP Round I/); // research notes stay out
  });
});
