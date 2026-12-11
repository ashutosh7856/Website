import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CatPercentileOptions from "@/pages/mba-public/CatPercentileOptions";
import Cat2026Result from "@/pages/mba-public/Cat2026Result";
import PercentileColleges from "@/pages/mba-public/PercentileColleges";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import { MBA_PATHS, mbaPublishedRoutes, percentilePath } from "@/lib/mbaRoutes.mjs";
import { isPublished, percentileRows } from "@/lib/mbaPublic";
import {
  CAT_OPTION_BANDS,
  bandOptionRows,
  bandPercentileLinks,
  belowFiftyRows,
  inBand,
  otherExamRows,
} from "@/lib/catPercentileOptions";
import { STATIC_ROUTES } from "../../scripts/site-routes.mjs";
import ROUTES_JSON from "../../scripts/mba-routes.json";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

const PATH = MBA_PATHS.catPercentileOptions;

function renderAt(path: string, el: ReactNode) {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>{el}</MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

const hrefs = () => Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? "");
const ld = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((n) => JSON.parse(n.textContent || "null"));

afterEach(() => cleanup());

describe("band selection", () => {
  it("bands are half-open except the last, which includes 85", () => {
    const [b50, b60, , b80] = CAT_OPTION_BANDS;
    expect(inBand(50, b50)).toBe(true);
    expect(inBand(60, b50)).toBe(false);
    expect(inBand(60, b60)).toBe(true);
    expect(inBand(85, b80)).toBe(true);
    expect(inBand(85.5, b80)).toBe(false);
    expect(inBand(null, b80)).toBe(false);
  });

  it("every row is a published General overall figure from the snapshot, in its band, highest first", () => {
    const general = percentileRows("General");
    for (const band of CAT_OPTION_BANDS) {
      const rows = bandOptionRows(band);
      const expected = general.filter((r) => r.figure !== null && inBand(r.figure, band)).map((r) => r.key);
      expect(rows.map((r) => r.key).sort()).toEqual([...expected].sort());
      for (const r of rows) {
        expect(inBand(r.figure, band)).toBe(true);
        expect(r.batch).toMatch(/^\d{4}-\d{2}$/);
        expect(r.source.url).toMatch(/^https?:\/\//);
        if (r.to) expect(isPublished(r.to)).toBe(true);
        if (r.fee !== null) expect(r.feeSource).toBeTruthy();
      }
      expect(rows.map((r) => r.figure)).toEqual([...rows.map((r) => r.figure)].sort((a, b) => b - a));
    }
    for (const r of belowFiftyRows()) expect(r.figure).toBeLessThan(50);
  });

  it("the guide has institutes in it today", () => {
    expect(CAT_OPTION_BANDS.flatMap((b) => bandOptionRows(b)).length).toBeGreaterThanOrEqual(5);
  });

  it("each band links only published percentile pages within its bounds", () => {
    for (const band of CAT_OPTION_BANDS) {
      for (const p of bandPercentileLinks(band)) {
        expect(p).toBeGreaterThanOrEqual(band.from);
        expect(p).toBeLessThanOrEqual(band.to);
        expect(isPublished(percentilePath(p))).toBe(true);
      }
    }
  });
});

describe("other exams", () => {
  it("are dated from the exam bodies' documents and change status with the date", () => {
    const before = otherExamRows("2026-12-01");
    const after = otherExamRows("2027-02-01");
    const xatBefore = before.find((e) => e.id === "xat");
    const xatAfter = after.find((e) => e.id === "xat");
    if (xatBefore && xatAfter) {
      expect(xatBefore.exam).toContain("2027");
      expect(xatBefore.status).not.toBe("past");
      expect(xatAfter.status).toBe("past");
    }
    for (const e of before) {
      expect(e.source?.url ?? "").toMatch(/^https?:\/\//);
      expect(e.note.length).toBeGreaterThan(0);
    }
  });
});

describe("registration", () => {
  it("is a published MBA route, in the build list and prerendered", () => {
    expect(mbaPublishedRoutes(MBA_SNAPSHOT)).toContain(PATH);
    expect(ROUTES_JSON).toContain(PATH);
    expect(STATIC_ROUTES).toContain(PATH);
  });

  it("is linked from the CAT result page and from the percentile pages at or below 85", () => {
    renderAt(MBA_PATHS.catResult, <Cat2026Result />);
    expect(hrefs()).toContain(PATH);
    cleanup();
    renderAt(percentilePath(80), <PercentileColleges p={80} />);
    expect(hrefs()).toContain(PATH);
    cleanup();
    renderAt(percentilePath(95), <PercentileColleges p={95} />);
    expect(hrefs()).not.toContain(PATH);
  }, 30_000);
});

describe("page", () => {
  it("has one H1, a short title, self-canonical, FAQ schema matching the visible FAQ, and the CAT lead form", async () => {
    renderAt(PATH, <CatPercentileOptions />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await waitFor(() =>
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`https://procounsel.co.in${PATH}/`),
    );
    expect(document.title).toBe("MBA Colleges for 50–85 Percentile in CAT | ProCounsel");
    expect(document.title.length).toBeLessThanOrEqual(60);

    const faq = ld().find((n) => n?.["@type"] === "FAQPage");
    const section = screen.getByRole("heading", { name: "Frequently asked questions" }).closest("section")!;
    const qs = within(section).getAllByRole("heading", { level: 3 });
    expect(qs.length).toBeGreaterThanOrEqual(4);
    expect(qs.length).toBeLessThanOrEqual(5);
    expect(faq.mainEntity.map((e: { name: string }) => e.name)).toEqual(qs.map((h) => h.textContent));
    expect(ld().map((n) => n?.["@type"])).toEqual(expect.arrayContaining(["Article", "BreadcrumbList", "ItemList"]));
    expect(screen.getAllByTestId("quick-lead-form").length).toBeGreaterThan(0);
  });

  it("lists every band's colleges with their figure and links profiles, percentile pages, exams and the ROI calculator", () => {
    renderAt(PATH, <CatPercentileOptions />);
    const links = hrefs();
    for (const band of CAT_OPTION_BANDS) {
      const rows = bandOptionRows(band);
      for (const r of rows) {
        expect(screen.getAllByText(r.name).length).toBeGreaterThan(0);
        if (r.to) expect(links).toContain(r.to);
      }
      for (const p of bandPercentileLinks(band)) expect(links).toContain(percentilePath(p));
    }
    expect(links).toEqual(
      expect.arrayContaining([MBA_PATHS.roiCalculator, MBA_PATHS.predictor, "/mba-entrance-exams/xat", "/xat-2027-answer-key", "/free-xat-mock-test"]),
    );
  });

  it("shows no internal wording", () => {
    renderAt(PATH, <CatPercentileOptions />);
    expect(document.body.textContent).not.toMatch(/snapshot|\bslug\b|\bAPI\b|endpoint/i);
  });
});
