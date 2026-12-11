import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BUILD_DATE } from "@/lib/clientReady";
import { EXAM_DATES, EXAM_TOOLS, JEE_SESSION1, NEXT_EXAM } from "@/data/homeExams";
import ExamSeasonStrip from "@/components/Revamp/home/ExamSeasonStrip";
import PredictorsHub from "@/pages/PredictorsHub";
import { HelmetProvider } from "react-helmet-async";

/** JEE Main 2027 Session 1 dates are official: the home page must use them, never "not announced". */

afterEach(() => cleanup());

describe("JEE Main 2027 season on the home page", () => {
  it("keeps one set of Session 1 dates", () => {
    const row = EXAM_DATES.find((e) => e.name === "JEE Main 2027")!;
    expect(NEXT_EXAM.jee.date).toBe(JEE_SESSION1.start);
    expect(row.start).toBe(JEE_SESSION1.start);
    expect(row.end).toBe(JEE_SESSION1.end);
  });

  it("the JEE strip follows the Session 1 dates", () => {
    render(
      <MemoryRouter>
        <ExamSeasonStrip exam="jee" />
      </MemoryRouter>,
    );
    const region = screen.getByRole("region", { name: "Exam season" });
    expect(region.textContent).not.toMatch(/not announced/i);
    if (BUILD_DATE < JEE_SESSION1.start) {
      expect(region.textContent).toMatch(/20–24 & 28 Jan/);
      expect(region.textContent).toMatch(/days to go|Tomorrow/);
      expect(screen.getByRole("link", { name: /Free JEE Main mock/ }).getAttribute("href")).toBe("/free-jee-main-mock-test");
    } else if (BUILD_DATE > JEE_SESSION1.end) {
      expect(region.textContent).toMatch(/Session 1 is over/);
    }
  });

  it("the free mocks are among the home JEE and NEET tools", () => {
    expect(EXAM_TOOLS.jee.map((t) => t.to)).toContain("/free-jee-main-mock-test");
    expect(EXAM_TOOLS.neet.map((t) => t.to)).toContain("/free-neet-mock-test");
  });
});

describe("/predictors", () => {
  it("does not promise results without a login", () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <PredictorsHub />
        </MemoryRouter>
      </HelmetProvider>,
    );
    const text = `${document.body.textContent}\n${document.head.innerHTML}`;
    expect(text).not.toMatch(/no login/i);
  });
});
