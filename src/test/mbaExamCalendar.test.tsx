import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MbaExamCalendar from "@/pages/mba-public/MbaExamCalendar";
import MbaResourcesHub from "@/pages/mba-public/MbaResourcesHub";
import { MBA_SNAPSHOT } from "@/data/mbaSnapshot";
import { MBA_PATHS, mbaPublishedRoutes } from "@/lib/mbaRoutes.mjs";
import { examInfo, isPublished } from "@/lib/mbaPublic";
import {
  PLANNER_EXAM_IDS,
  buildIcs,
  calendarEntries,
  daysBetween,
  eventMonth,
  eventStatus,
  firstMonthIn,
  plannerEvents,
  plannerView,
  statusLabel,
  type PlannerEvent,
} from "@/lib/mbaExamPlanner";
import { searchSite } from "@/lib/siteSearch";
import { STATIC_ROUTES } from "../../scripts/site-routes.mjs";
import ROUTES_JSON from "../../scripts/mba-routes.json";

vi.mock("@/components/leads/QuickLeadForm", () => ({ default: () => <div data-testid="quick-lead-form" /> }));

const PATH = MBA_PATHS.examCalendar;
const EVENTS = plannerEvents();
const byId = (id: string) => EVENTS.find((e) => e.id === id)!;

const ev = (over: Partial<PlannerEvent>): PlannerEvent => ({
  id: "x",
  exam: "xat",
  title: "X",
  start: null,
  end: null,
  month: null,
  when: "",
  certainty: "official",
  next: "Do it.",
  links: [],
  source: null,
  ...over,
});

function renderPage(path = PATH, el = <MbaExamCalendar />) {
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

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe("status from the date", () => {
  it("dated steps: done, open, today, coming up", () => {
    const point = ev({ start: "2026-12-13" });
    expect(statusLabel(eventStatus(point, "2026-12-11"))).toBe("Coming up · in 2 days");
    expect(statusLabel(eventStatus(point, "2026-12-12"))).toBe("Coming up · in 1 day");
    expect(statusLabel(eventStatus(point, "2026-12-13"))).toBe("Today");
    expect(statusLabel(eventStatus(point, "2026-12-14"))).toBe("Done");
    const window = ev({ start: "2026-11-02", end: "2026-12-20" });
    expect(statusLabel(eventStatus(window, "2026-11-01"))).toBe("Coming up · in 1 day");
    expect(statusLabel(eventStatus(window, "2026-11-02"))).toBe("Open now");
    expect(statusLabel(eventStatus(window, "2026-12-20"))).toBe("Open now");
    expect(statusLabel(eventStatus(window, "2026-12-21"))).toBe("Done");
  });

  it("month-only steps are expected, unannounced exams say so, and a tracker's own done wins", () => {
    expect(statusLabel(eventStatus(ev({ month: "2027-01", certainty: "expected" }), "2026-12-11"))).toBe("Expected");
    expect(statusLabel(eventStatus(ev({ certainty: "not-announced" }), "2026-12-11"))).toBe("Dates not announced");
    expect(statusLabel(eventStatus(ev({ month: "2027-01", certainty: "expected", done: true }), "2026-12-11"))).toBe("Done");
  });

  it("days count across month and year ends", () => {
    expect(daysBetween("2026-12-11", "2027-01-03")).toBe(23);
    expect(daysBetween("2027-02-28", "2027-03-01")).toBe(1);
  });

  it("reads the first month a sentence names", () => {
    expect(firstMonthIn("WAT, GD and PI between February and April 2027")).toBe("2027-02");
    expect(firstMonthIn("Last week of January 2027")).toBe("2027-01");
    expect(firstMonthIn("Not announced")).toBeNull();
  });

  it("an open window sits under the month it closes", () => {
    const window = ev({ start: "2026-11-02", end: "2026-12-20" });
    expect(eventMonth(window, "2026-11-01")).toBe("2026-11");
    expect(eventMonth(window, "2026-12-01")).toBe("2026-12");
  });
});

describe("events come from the data already in the app", () => {
  it("every dated step matches the exam body's date in the snapshot", () => {
    const iso = (id: string, re: RegExp) => examInfo(id)?.dates.find((d) => re.test(d.label))?.iso;
    expect(byId("xat-exam").start).toBe(iso("xat", /^XAT 2027 exam/i));
    expect(byId("xat-exam").start).toBe("2027-01-03");
    expect(["snap-01", "snap-02", "snap-03"].map((id) => byId(id).start)).toEqual(["2026-12-13", "2026-12-19", "2026-12-26"]);
    expect(byId("snap-result").start).toBe("2027-01-12");
    expect(byId("nmat-window")).toMatchObject({ start: "2026-11-02", end: "2026-12-20" });
    expect(byId("mat-pbt-test").start).toBe(iso("mat", /PBT - test date/i));
    expect(byId("xat-admit-card").certainty).toBe("expected");
  });

  it("steps without a published day stay expected, and CMAT / MAH-CET 2027 are not announced with last cycle's months", () => {
    expect(byId("cat-result")).toMatchObject({ start: null, month: "2027-01", certainty: "expected" });
    expect(byId("xat-result")).toMatchObject({ start: null, month: "2027-01", certainty: "expected" });
    expect(byId("cmat-next-cycle").certainty).toBe("not-announced");
    expect(byId("cmat-next-cycle").lastCycle).toMatch(/October 2025.*January 2026/);
    expect(byId("mah-mba-cet-next-cycle").lastCycle).toMatch(/January 2026.*April 2026/);
  });

  it("every step has a source, something to do, and only published internal links", () => {
    const extra = new Set(["/xat-2027-answer-key", "/snap-2026-answer-key"]);
    // XAT's response sheet and provisional key are expected from past years, not from a document: no source shown.
    const fromPastYears = new Set(["xat-response-sheet", "xat-provisional-key"]);
    for (const e of EVENTS) {
      if (fromPastYears.has(e.id)) expect(e.source).toBeNull();
      else expect(e.source?.url ?? "").toMatch(/^https?:\/\//);
      expect(e.next.length).toBeGreaterThan(10);
      for (const l of e.links) expect(isPublished(l.to) || extra.has(l.to)).toBe(true);
      expect(PLANNER_EXAM_IDS).toContain(e.exam);
    }
  });

  it("the view filters by exam, groups by month in order, and separates done and unannounced", () => {
    const v = plannerView(EVENTS, ["xat"], "2026-12-11");
    const ahead = v.months.flatMap((m) => m.events.map((x) => x.event));
    expect(ahead.every((e) => e.exam === "xat")).toBe(true);
    expect(v.months.map((m) => m.month)).toEqual([...v.months.map((m) => m.month)].sort());
    expect(v.done.map((x) => x.event.id)).toContain("xat-registration");
    expect(v.notAnnounced).toHaveLength(0);
    expect(plannerView(EVENTS, ["cmat"], "2026-12-11").notAnnounced.map((x) => x.event.id)).toEqual(["cmat-next-cycle"]);
  });

  it("orders a month's expected steps by the week the source names", () => {
    const jan = plannerView(EVENTS, PLANNER_EXAM_IDS, "2026-12-11").months.find((m) => m.month === "2027-01")!;
    const order = jan.events.map((x) => x.event.id);
    const at = (id: string) => order.indexOf(id);
    expect(at("xat-exam")).toBeLessThan(at("cat-result"));
    expect(at("cat-result")).toBeLessThan(at("snap-result"));
    expect(at("snap-result")).toBeLessThan(at("xat-result"));
    expect(at("xat-result")).toBeLessThan(at("xat-scorecard"));
  });
});

describe("calendar file", () => {
  it("has one all-day entry per future dated step, splits long windows, and skips expected months", () => {
    const entries = calendarEntries(EVENTS, "2026-12-11");
    const uids = entries.map((e) => e.uid);
    expect(uids).toContain("xat-exam");
    expect(uids).toContain("snap-01");
    expect(uids).not.toContain("xat-registration");
    expect(uids).not.toContain("cat-result");
    expect(uids).toContain("nmat-window-closes");
    expect(uids).not.toContain("nmat-window-opens");
    expect(uids).toEqual(expect.arrayContaining(["xat-scorecard-opens", "xat-scorecard-closes"]));
    expect(entries.map((e) => e.day)).toEqual([...entries.map((e) => e.day)].sort());
  });

  it("writes a valid VCALENDAR with escaped text, CRLF and folded lines", () => {
    const ics = buildIcs(
      [{ uid: "xat-exam", day: "2027-01-03", lastDay: "2027-01-03", title: "XAT 2027 exam; Jamshedpur, India", description: "A".repeat(120), url: "/x" }],
      "20261211T000000Z",
    );
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20270103\r\n");
    expect(ics).toContain("DTEND;VALUE=DATE:20270104\r\n");
    expect(ics).toContain("SUMMARY:XAT 2027 exam\\; Jamshedpur\\, India\r\n");
    expect(ics).toContain("UID:xat-exam-20270103@procounsel.co.in");
    expect(ics).toContain("URL:https://procounsel.co.in/x");
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics).toMatch(/\r\n A/);
  });
});

describe("registration", () => {
  it("is a published MBA route, in the build list, prerendered, searchable and on the resources hub", () => {
    expect(mbaPublishedRoutes(MBA_SNAPSHOT)).toContain(PATH);
    expect(ROUTES_JSON).toContain(PATH);
    expect(STATIC_ROUTES).toContain(PATH);
    expect(searchSite("mba exam calendar 2027").flatMap((g) => g.hits.map((h) => h.url))).toContain(PATH);
    renderPage(MBA_PATHS.resources, <MbaResourcesHub />);
    expect(hrefs()).toContain(PATH);
  });
});

describe("page", () => {
  it("has one H1, a short title, self-canonical, FAQ schema matching the visible FAQ, and the lead form", async () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await waitFor(() =>
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`https://procounsel.co.in${PATH}/`),
    );
    expect(document.title).toBe("MBA Exam Calendar 2027: XAT, NMAT, CMAT Dates | ProCounsel");
    expect(document.title.length).toBeLessThanOrEqual(60);
    const faq = ld().find((n) => n?.["@type"] === "FAQPage");
    const section = screen.getByRole("heading", { name: "Frequently asked questions" }).closest("section")!;
    const qs = within(section).getAllByRole("heading", { level: 3 });
    expect(qs.length).toBeGreaterThanOrEqual(4);
    expect(qs.length).toBeLessThanOrEqual(5);
    expect(faq.mainEntity.map((e: { name: string }) => e.name)).toEqual(qs.map((h) => h.textContent));
    expect(screen.getAllByTestId("quick-lead-form").length).toBeGreaterThan(0);
  });

  it("shows the timeline with links to exam pages, mocks, answer keys and the CAT result", () => {
    renderPage();
    expect(screen.getAllByText("XAT 2027 exam").length).toBeGreaterThan(0);
    expect(screen.getAllByText("3 Jan 2027").length).toBeGreaterThan(0);
    expect(screen.getByText("CMAT 2027")).toBeTruthy();
    expect(hrefs()).toEqual(
      expect.arrayContaining([
        "/mba-entrance-exams/xat",
        "/free-xat-mock-test",
        "/xat-2027-answer-key",
        "/snap-2026-answer-key",
        MBA_PATHS.catResult,
        MBA_PATHS.shortlists2027,
      ]),
    );
    expect(document.body.textContent).not.toMatch(/snapshot|\bslug\b|\bAPI\b|endpoint|localStorage/i);
  });

  it("filters by the exams picked, remembers them, and hides the calendar button when nothing is left to add", async () => {
    renderPage();
    const xat = screen.getByRole("button", { name: "XAT" });
    expect(xat.getAttribute("aria-pressed")).toBe("true");
    for (const id of ["CAT", "SNAP", "NMAT", "MAT", "CMAT", "MAH-MBA/MMS CET"]) {
      await act(async () => fireEvent.click(screen.getByRole("button", { name: id })));
    }
    expect(screen.queryByText("SNAP 2026 result")).toBeNull();
    expect(screen.getAllByText("XAT 2027 exam").length).toBeGreaterThan(0);
    expect(JSON.parse(window.localStorage.getItem("procounsel:mba-exam-planner") ?? "[]")).toEqual(["xat"]);
    expect(screen.getByRole("button", { name: /to your calendar/ })).toBeTruthy();

    await act(async () => fireEvent.click(xat));
    expect(screen.getByText("Pick at least one exam above to see its dates.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /to your calendar/ })).toBeNull();

    cleanup();
    window.localStorage.setItem("procounsel:mba-exam-planner", JSON.stringify(["snap"]));
    renderPage();
    await waitFor(() => expect(screen.getByRole("button", { name: "XAT" }).getAttribute("aria-pressed")).toBe("false"));
    expect(screen.getByRole("button", { name: "SNAP" }).getAttribute("aria-pressed")).toBe("true");
  });
});
