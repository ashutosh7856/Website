import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ComponentType } from "react";

/**
 * Partner colleges for the page's exam (MBA partners on CAT / IIM tools,
 * featured engineering colleges on JEE and MHT-CET, study-abroad universities
 * on the abroad predictor) or, for NEET until there are medical partners, the
 * free counselling call. The exam guides show them as a strip; every predictor
 * shows them as a card in the right half of its hero (PredictorApplyCard),
 * above the tool. Never on the home page or hub pages.
 */

const captureLead = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
const getColleges = vi.hoisted(() => vi.fn());

vi.mock("@/api/leads", () => ({ captureLead }));
vi.mock("@/api/academic", async (original) => {
  const actual = await original<typeof import("@/api/academic")>();
  return { ...actual, academicApi: { ...actual.academicApi, getColleges } };
});
vi.mock("@/api/foreignStudent", () => ({ createForeignStudent: vi.fn(() => Promise.resolve({})) }));
vi.mock("lottie-react", () => ({ default: () => null }));

import PredictorPartnerStrip from "@/components/predictors/PredictorPartnerStrip";
import type { PredictorStripExam } from "@/lib/predictorPartnerData";
import PredictorApplyCard from "@/components/predictors/PredictorApplyCard";
import { COLLEGES_SNAPSHOT } from "@/data/contentSnapshot";
import { ABROAD_UNIVERSITIES } from "@/data/abroadUniversities";
import { ABROAD_STRIP_UNIVERSITIES } from "@/data/predictorPartners";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";
import { PARTNER_LINKS_QUERY_KEY } from "@/lib/partnerLinks";
import { engineeringCollegesFor } from "@/lib/predictorPartners";
import type { CollegeApiResponse } from "@/types/academic";

import NEETRankPredictorV2 from "@/pages/neet/NEETRankPredictorV2";
import NEETPredictor from "@/pages/neet/NEETPredictor";
import NEETCutoffAnalyzer from "@/pages/neet/NEETCutoffAnalyzer";
import JEERankPredictor from "@/pages/JEERankPredictor";
import JEECollegePredictor from "@/pages/JEECollegePredictor";
import MHTCETCollegePredictor from "@/pages/MHTCETCollegePredictor";
import IimCallPredictor from "@/pages/mba-public/IimCallPredictor";
import CatEligibilityTool from "@/pages/mba-public/CatEligibilityTool";
import CatPercentilePredictor from "@/pages/mba-public/CatPercentilePredictor";
import CatScoreCalculator from "@/pages/mba-public/CatScoreCalculator";
import StudyAbroadPredictor from "@/pages/StudyAbroadPredictor";

const SNAPSHOT = COLLEGES_SNAPSHOT as unknown as CollegeApiResponse[];

function client() {
  const c = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // The partner list: the bundled one (nothing imported in the admin panel yet).
  c.setQueryData(PARTNER_LINKS_QUERY_KEY, []);
  return c;
}

function renderNode(node: React.ReactNode, path = "/") {
  return render(
    <QueryClientProvider client={client()}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>{node}</MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

function strip() {
  return screen.getByTestId("predictor-partner-strip");
}

/** College names listed in the strip, in order. */
function listed(): string[] {
  return within(strip())
    .queryAllByRole("listitem")
    .map((li) => li.querySelector("a[title]")!.getAttribute("title")!);
}

async function submitLead() {
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Your name"), { target: { value: "Asha Patil" } });
  fireEvent.change(within(dialog).getByLabelText("Mobile number"), { target: { value: "9876543210" } });
  fireEvent.click(within(dialog).getByRole("checkbox"));
  fireEvent.click(within(dialog).getByRole("button", { name: /request a call back/i }));
  await waitFor(() => expect(captureLead).toHaveBeenCalledTimes(1));
  return (captureLead.mock.calls[0] as unknown as [Record<string, string>])[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  getColleges.mockImplementation(() => new Promise(() => {})); // live list never arrives: the snapshot stays
  Element.prototype.scrollIntoView = vi.fn();
  (window as unknown as { dataLayer?: unknown[] }).dataLayer = [];
});
afterEach(() => vi.unstubAllGlobals());

describe("the strip, by exam", () => {
  it("MBA: up to 6 partner colleges, the Dubai campuses first, each with Apply, and See all", () => {
    renderNode(<PredictorPartnerStrip exam="mba" page="test" />);
    expect(within(strip()).getByRole("heading", { name: "We help you get admission" })).toBeInTheDocument();
    const names = listed();
    expect(names).toHaveLength(6);
    expect(names.slice(0, 2)).toEqual(["SIU Dubai", "SP Jain Dubai"]);
    const partnerNames = new Set([...Object.keys(PARTNER_COLLEGES).map((slug) => MBA_COLLEGE_CARDS[slug]?.shortName), "SIU Dubai", "SP Jain Dubai"]);
    for (const n of names) expect(partnerNames).toContain(n);
    expect(within(strip()).getAllByRole("button", { name: /^Apply to / }).length + within(strip()).queryAllByRole("link", { name: /^Apply to / }).length).toBeGreaterThanOrEqual(6);
    expect(within(strip()).getByRole("link", { name: /See all/ })).toHaveAttribute("href", "/mba-colleges");
    expect(within(strip()).getAllByRole("link", { name: names[0] })[0].getAttribute("href")).toBe("/dubai-colleges/siu-dubai");
    expect(within(strip()).getAllByRole("link", { name: names[2] })[0].getAttribute("href")).toMatch(/^\/mba-colleges\//);
  });

  it.each([
    ["jee", /\bJEE\s*Main/i, "JEE Main"],
    ["mhtcet", /\bMHT[\s-]*CET\b/i, "MHT-CET"],
  ] as const)("%s: featured engineering colleges that accept the exam, and Apply files a lead with the college, course and exam", async (exam, accepts, leadExam) => {
    renderNode(<PredictorPartnerStrip exam={exam} page="test_page" />, "/test-predictor");
    const names = listed();
    expect(names).toHaveLength(6);
    for (const n of names) {
      const c = SNAPSHOT.find((x) => x.collegeName === n)!;
      const courses = c.coursesOffered.map((x) => x.courseName).join(" ");
      const exams = c.coursesOffered.flatMap((x) => x.examsAccepted.map((e) => e.examName)).join(" ");
      expect(courses).toMatch(/engineering|tech/i);
      expect(exams).toMatch(accepts);
      expect(within(strip()).getAllByRole("link", { name: n })[0]).toHaveAttribute("href", `/college-details/${c.collegeId}`);
    }
    expect(within(strip()).getByRole("link", { name: /See all/ })).toHaveAttribute("href", "/colleges");

    fireEvent.click(within(strip()).getByRole("button", { name: `Apply to ${names[0]}` }));
    const lead = await submitLead();
    expect(lead).toMatchObject({
      interestedCourseName: "Engineering (B.Tech)",
      interestedExamName: leadExam,
      interestedCollegeName: names[0],
    });
    expect(lead.remarks).toContain("/test-predictor");
    expect(lead.remarks).toContain("test_page");
  });

  it("jee / mhtcet: the live featured list replaces the snapshot when it arrives", async () => {
    const live: CollegeApiResponse[] = [
      { ...SNAPSHOT.find((c) => c.collegeId === "VNIT_NAGPUR")!, collegeId: "LIVE_ONE", collegeName: "Live Engineering College", popularityCount: 99999 },
    ];
    getColleges.mockResolvedValue(live);
    renderNode(<PredictorPartnerStrip exam="jee" page="test" />);
    expect(listed()[0]).not.toBe("Live Engineering College"); // the snapshot first, no empty state
    await waitFor(() => expect(listed()).toEqual(["Live Engineering College"]));
  });

  it("orders exam-accepting colleges first and keeps engineering only", () => {
    const jee = engineeringCollegesFor("jee", SNAPSHOT).map((c) => c.id);
    expect(jee).not.toContain("SJIMR_MUMBAI"); // a management school
    expect(jee).toContain("VNIT_NAGPUR");
    const mhtcet = engineeringCollegesFor("mhtcet", SNAPSHOT).map((c) => c.id);
    expect(mhtcet[0]).toBe("VJTI_MUMBAI");
    expect(mhtcet).not.toContain("VNIT_NAGPUR"); // JEE Main only, and 6 MHT-CET colleges rank above it
  });

  it("NEET: no colleges yet, a free counselling call that files a NEET lead", async () => {
    renderNode(<PredictorPartnerStrip exam="neet" page="neet_test" />, "/neet-test");
    expect(within(strip()).getByRole("heading", { name: "We help you get admission" })).toBeInTheDocument();
    expect(within(strip()).queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(within(strip()).getByRole("button", { name: "Get a free counselling call" }));
    const lead = await submitLead();
    expect(lead).toMatchObject({ interestedCourseName: "Medical (MBBS/BDS)", interestedExamName: "NEET" });
    expect(lead.remarks).toContain("/neet-test");
  });

  it.each([
    ["cuetug", "Undergraduate admissions", "CUET UG"],
    ["cuetpg", "Postgraduate admissions", "CUET PG"],
  ] as const)("%s: no colleges, a free counselling call that files a CUET lead", async (exam, course, leadExam) => {
    renderNode(<PredictorPartnerStrip exam={exam} page="cuet_test" />, "/cuet-test");
    expect(within(strip()).getByRole("heading", { name: "We help you get admission" })).toBeInTheDocument();
    expect(within(strip()).getByText(new RegExp(`Plan your ${leadExam} `))).toBeInTheDocument();
    expect(within(strip()).queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(within(strip()).getByRole("button", { name: "Get a free counselling call" }));
    expect(await screen.findByRole("dialog", { name: `Free ${leadExam} admission counselling` })).toBeInTheDocument();
    const lead = await submitLead();
    expect(lead).toMatchObject({ interestedCourseName: course, interestedExamName: leadExam });
    expect(lead.remarks).toContain("/cuet-test");
  });

  it("study abroad: universities from the lists, See all, and Apply opens the study-abroad form", async () => {
    for (const u of ABROAD_STRIP_UNIVERSITIES) {
      expect(ABROAD_UNIVERSITIES.find((x) => x.slug === u.slug && x.country === u.country)?.name).toBe(u.name);
    }
    renderNode(<PredictorPartnerStrip exam="abroad" page="test" />);
    expect(within(strip()).getByRole("heading", { name: "We help you apply to universities abroad" })).toBeInTheDocument();
    expect(listed()).toEqual(ABROAD_STRIP_UNIVERSITIES.map((u) => u.name));
    expect(within(strip()).getByRole("link", { name: /See all/ })).toHaveAttribute("href", "/study-abroad/universities");
    expect(within(strip()).getAllByRole("link", { name: "University of Leeds" })[0]).toHaveAttribute("href", "/study-abroad/universities/uk/university-of-leeds");
    fireEvent.click(within(strip()).getByRole("button", { name: "Get help applying to University of Leeds" }));
    expect(await screen.findByRole("dialog", { name: "Get help applying to University of Leeds" })).toBeInTheDocument();
  });

  it("records an impression with the exam, page and number of colleges", () => {
    renderNode(<PredictorPartnerStrip exam="jee" page="jee_rank_predictor" />);
    const events = (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer;
    expect(events).toContainEqual(
      expect.objectContaining({ event: "predictor_partner_strip_view", exam: "jee", page: "jee_rank_predictor", colleges: 6 }),
    );
  });
});

describe("the hero card", () => {
  it("lists the exam's colleges, one slide each with Apply now, and files the same lead", async () => {
    renderNode(<PredictorApplyCard exam="jee" page="test_page" />, "/test-predictor");
    const card = screen.getByTestId("predictor-apply-card");
    const slides = within(card).getAllByRole("group");
    expect(slides).toHaveLength(6);
    expect(slides[0]).toHaveAttribute("aria-label", "1 of 6");
    expect(within(card).getAllByRole("button", { name: /^Apply to / })).toHaveLength(6);
    expect(within(card).getAllByRole("button", { name: /^Apply to / })[0]).toHaveTextContent("Apply now");
    expect(within(card).getAllByRole("button", { name: /^Show / })).toHaveLength(6);
    expect(within(card).getByRole("button", { name: "Next college" })).toBeInTheDocument();
    const first = slides[0].querySelector("a[title]")!.getAttribute("title")!;
    fireEvent.click(within(card).getByRole("button", { name: `Apply to ${first}` }));
    const lead = await submitLead();
    expect(lead).toMatchObject({ interestedCourseName: "Engineering (B.Tech)", interestedExamName: "JEE Main", interestedCollegeName: first });
    const events = (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer;
    expect(events).toContainEqual(expect.objectContaining({ event: "predictor_partner_strip_view", exam: "jee", page: "test_page", placement: "hero" }));
    expect(events).toContainEqual(expect.objectContaining({ event: "predictor_partner_strip_click", target: "apply", placement: "hero" }));
  });

  it("NEET: no colleges yet, a free counselling call card that files a NEET lead", async () => {
    renderNode(<PredictorApplyCard exam="neet" page="neet_test" />);
    const card = screen.getByTestId("predictor-apply-card");
    expect(within(card).queryAllByRole("group")).toHaveLength(0);
    expect(within(card).getByRole("heading", { level: 2 })).toHaveTextContent("Free NEET counselling call");
    expect(within(card).getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(within(card).getByRole("button", { name: "Get a free counselling call" }));
    const lead = await submitLead();
    expect(lead).toMatchObject({ interestedCourseName: "Medical (MBBS/BDS)", interestedExamName: "NEET" });
  });
});

describe("on every predictor page, a card in the hero, above the tool", () => {
  const PAGES: [string, PredictorStripExam, ComponentType, string][] = [
    ["/neet-rank-predictor", "neet", NEETRankPredictorV2, "pages/neet/NEETRankPredictorV2.tsx"],
    ["/neet-college-predictor", "neet", NEETPredictor, "pages/neet/NEETPredictor.tsx"],
    ["/neet-cutoffs", "neet", NEETCutoffAnalyzer, "pages/neet/NEETCutoffAnalyzer.tsx"],
    ["/jee-rank-predictor", "jee", JEERankPredictor, "pages/JEERankPredictor.tsx"],
    ["/jee-college-predictor", "jee", JEECollegePredictor, "pages/JEECollegePredictor.tsx"],
    ["/mhtcet-college-predictor", "mhtcet", MHTCETCollegePredictor, "pages/MHTCETCollegePredictor.tsx"],
    ["/iim-call-predictor", "mba", IimCallPredictor, "pages/mba-public/IimCallPredictor.tsx"],
    ["/cat-college-predictor", "mba", CatEligibilityTool, "pages/mba-public/CatEligibilityTool.tsx"],
    ["/cat-percentile-predictor", "mba", CatPercentilePredictor, "pages/mba-public/CatPercentilePredictor.tsx"],
    ["/cat-score-calculator", "mba", CatScoreCalculator, "pages/mba-public/CatScoreCalculator.tsx"],
    ["/study-abroad/university-predictor", "abroad", StudyAbroadPredictor, "pages/StudyAbroadPredictor.tsx"],
  ];

  it.each(PAGES)("%s shows the %s apply card once, in the hero, before any form field of the tool", (path, exam, Page) => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {}))); // no page data: only the static page renders
    const { container } = renderNode(<Page />, path);
    expect(screen.queryByTestId("predictor-partner-strip")).toBeNull(); // the card replaces the strip
    const cards = screen.getAllByTestId("predictor-apply-card");
    // The MBA and JEE tools put the tool first on phones: the hero card is
    // desktop-only and a phone-only copy follows the tool. Elsewhere: one card.
    const phoneCopy = exam === "mba" || exam === "jee";
    expect(cards).toHaveLength(phoneCopy ? 2 : 1);
    expect(cards[0]).toHaveAttribute("data-exam", exam);
    expect(within(cards[0]).getByRole("heading", { level: 2 })).toHaveTextContent(/Get (admission help|help applying)|Free NEET counselling call/);
    const h1 = container.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    // The H1 comes first; the tool (any form, field or tab list) comes after the card.
    expect(h1[0].compareDocumentPosition(cards[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const tool = container.querySelector("form, input, select, textarea, [role=tablist]");
    expect(tool).not.toBeNull();
    expect(cards[0].compareDocumentPosition(tool!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(cards[0].contains(tool)).toBe(false);
    if (phoneCopy) {
      expect(cards[0].closest(".hidden.lg\\:block")).not.toBeNull();
      expect(tool!.compareDocumentPosition(cards[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(cards[1].closest(".lg\\:hidden")).not.toBeNull();
    }
  });

  it("the card is on the predictor pages only, the strip on the exam guides only (never the home page or hub pages)", () => {
    function files(dir: string): string[] {
      return readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? files(p) : /\.(tsx?|jsx?)$/.test(f) ? [p] : [];
      });
    }
    const src = join(process.cwd(), "src");
    const usersOf = (module: string) =>
      files(src)
        .filter((f) => !f.includes(join("src", "test")) && !f.includes(join("components", "predictors")))
        .filter((f) => readFileSync(f, "utf8").includes(`from "@/components/predictors/${module}"`))
        .map((f) => relative(src, f).split("\\").join("/"))
        .sort();
    expect(usersOf("PredictorApplyCard")).toEqual(PAGES.map((p) => p[3]).sort());
    // The exam guides (/exams/<slug>) show the strip for their exam: a student
    // reading about NEET or JEE is as close to applying as one on a predictor.
    expect(usersOf("PredictorPartnerStrip")).toEqual(["pages/exams/ExamGuidePage.tsx"]);
  });
});
