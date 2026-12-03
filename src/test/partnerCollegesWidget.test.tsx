import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * The "Applications are open at ProCounsel partner colleges" box: content and
 * tool pages only (never the home page or the hub pages), every fact from the
 * verified data, Apply to the institute's own link when there is exactly one.
 */

vi.mock("@/api/config", () => ({ API_CONFIG: { baseUrl: "https://backend.test" } }));

import PartnerCollegesWidget from "@/components/mba-public/PartnerCollegesWidget";

function renderWidget() {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <PartnerCollegesWidget page="test" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function serve(body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } })),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("partner colleges widget", () => {
  it("lists partners with a verified fact line, 6 at first, all on request", async () => {
    serve([]); // nothing imported yet: the bundled 18 partners
    renderWidget();
    const box = screen.getByRole("region", { name: "Applications are open at ProCounsel partner colleges" });
    expect(within(box).getAllByRole("listitem")).toHaveLength(6);
    within(box).getByRole("button", { name: /Show all 18 partner colleges/ }).click();
    await waitFor(() => expect(within(box).getAllByRole("listitem")).toHaveLength(18));
    // IIMS Pune's fact line comes from its verified data.
    expect(within(box).getByText("PGDM · ₹9.72 lakh · Accepts CAT")).toBeInTheDocument();
  });

  it("Apply: the institute's own link when there is exactly one, otherwise our college page", async () => {
    serve([
      { slug: "iims-pune", applyLinks: [{ label: "PGDM", url: "https://iimspune.edu.in/apply?utm_campaign=ProCounsel" }] },
      { slug: "riim-pune", applyLinks: [] },
      { slug: "masters-union-gurugram", applyLinks: [{ label: "A", url: "https://a.test/" }, { label: "B", url: "https://b.test/" }] },
    ]);
    renderWidget();
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(3));
    const iims = screen.getByRole("link", { name: "Apply to IIMS Pune" });
    expect(iims).toHaveAttribute("href", "https://iimspune.edu.in/apply?utm_campaign=ProCounsel");
    expect(iims.getAttribute("rel")).toContain("sponsored");
    expect(screen.getByRole("link", { name: "Apply to RIIM Pune" })).toHaveAttribute("href", "/mba-colleges/riim-pune");
    expect(screen.getByRole("link", { name: "Apply to Masters' Union" })).toHaveAttribute("href", "/mba-colleges/masters-union-gurugram");
    // Colleges with a direct link come first.
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("IIMS Pune");
  });
});

describe("where the widget may appear", () => {
  const ALLOWED = [
    "pages/mba-public/Cat2026AnswerKey.tsx",
    "pages/mba-public/CatPercentilePredictor.tsx",
    "pages/mba-public/CatScoreCalculator.tsx",
    "pages/mba-public/ExamPage.tsx",
    "pages/mba-public/MbaGuidePage.tsx",
  ];

  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.(tsx?|jsx?)$/.test(f) ? [p] : [];
    });
  }

  it("is used only on content and tool pages, never the home page or hub pages", () => {
    const src = join(process.cwd(), "src");
    const users = files(src)
      .filter((f) => !f.includes(`${join("src", "test")}`) && !f.endsWith("PartnerCollegesWidget.tsx"))
      .filter((f) => readFileSync(f, "utf8").includes("components/mba-public/PartnerCollegesWidget"))
      .map((f) => relative(src, f).split("\\").join("/"))
      .sort();
    expect(users).toEqual(ALLOWED);
  });
});
