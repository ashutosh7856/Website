import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * JEE rank and college predictors on result day: the prediction service may be
 * cold or down. The client asks procounsel-neet-api, then the old Cloud Run
 * service once; the rank page then works the rank out in the browser, and the
 * college page shows a designed state with the estimated rank and a call-back.
 * `fetch` is stubbed, so this runs the real client in src/api/jee.ts.
 */

const trackEvent = vi.hoisted(() => vi.fn());
const noEstimate = vi.hoisted(() => ({ on: false }));

vi.mock("@/lib/analytics", async (original) => {
  const actual = await original<typeof import("@/lib/analytics")>();
  return { ...actual, trackEvent };
});
vi.mock("@/lib/jeeRankEstimate", async (original) => {
  const actual = await original<typeof import("@/lib/jeeRankEstimate")>();
  return {
    ...actual,
    estimateAsRankPrediction: (...args: Parameters<typeof actual.estimateAsRankPrediction>) =>
      noEstimate.on ? null : actual.estimateAsRankPrediction(...args),
  };
});
vi.mock("@/api/leads", () => ({ captureLead: vi.fn(() => Promise.resolve({ ok: true })), captureLeadFromUser: vi.fn() }));
vi.mock("@/api/academic", async (original) => {
  const actual = await original<typeof import("@/api/academic")>();
  return { ...actual, academicApi: { ...actual.academicApi, getColleges: vi.fn(() => new Promise(() => {})) } };
});

import JEERankPredictor from "@/pages/JEERankPredictor";
import JEECollegePredictor from "@/pages/JEECollegePredictor";
import { predictJEEColleges, predictJEERank } from "@/api/jee";
import { JEE_COLLEGE_PREDICTOR, JEE_RANK_PREDICTOR } from "@/content/jeePredictors";
import { useAuthStore } from "@/store/AuthStore";

const PRIMARY = "https://neet-api.test/api/v1/jee-main/";
const LEGACY = "https://chatbot-backend-364445951625.asia-south1.run.app/jee-main/";

type Reply = { status: number; body?: unknown } | "network";

/** Stub `fetch`: each call takes the next reply. Returns the list of URLs called. */
function stubFetch(...replies: Reply[]) {
  const calls: { url: string; body: unknown }[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : String(input);
    const raw = request ? await request.clone().text() : (init?.body as string | undefined);
    calls.push({ url, body: raw ? JSON.parse(raw) : undefined });
    const reply = replies[Math.min(calls.length - 1, replies.length - 1)];
    if (reply === "network") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(reply.body ?? {}), {
      status: reply.status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return calls;
}

const RANK_ANSWER = {
  marks: 200,
  shift_level: "moderate",
  percentile_range: [99.25, 99.55],
  estimated_rank: 6000,
  rank_range: [5700, 6300],
  confidence: "High",
};

const COLLEGE_ANSWER = {
  estimated_rank: 12000,
  colleges: [{ institute_short: "NIT-Calicut", program_name: ["Computer Science and Engineering"], closing_rank: 11022, chance: "High" }],
};

/** An answer in the procounsel-neet-api shape: JoSAA 2026 round 5, all three institute types. */
const JOSAA_ANSWER = {
  estimated_rank: 9876,
  year: 2026,
  round: 5,
  home_state: "Tamil Nadu",
  colleges: [
    {
      institute: "National Institute of Technology, Tiruchirappalli",
      institute_short: "NIT Tiruchirappalli",
      institute_type: "NIT",
      state: "Tamil Nadu",
      program_name: ["Civil Engineering (4 Years, Bachelor of Technology)"],
      closing_rank: 12200,
      seat_type: "OPEN",
      quota: "HS",
      gender: "Gender-Neutral",
      chance: "High",
    },
    {
      institute: "Indian Institute of Information Technology, Allahabad",
      institute_short: "IIIT Allahabad",
      institute_type: "IIIT",
      state: "Uttar Pradesh",
      program_name: ["Information Technology (4 Years, Bachelor of Technology)"],
      closing_rank: 10500,
      seat_type: "OPEN",
      quota: "AI",
      gender: "Gender-Neutral",
      chance: "High",
    },
    {
      institute: "Birla Institute of Technology, Mesra, Ranchi",
      institute_short: "BIT Mesra",
      institute_type: "GFTI",
      state: "Jharkhand",
      program_name: ["Mechanical Engineering (4 Years, Bachelor of Technology)"],
      closing_rank: 9500,
      seat_type: "OPEN",
      quota: "OS",
      gender: "Female-only (including Supernumerary)",
      chance: "Medium",
    },
  ],
};

function renderPage(node: React.ReactNode) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider>
        <MemoryRouter>{node}</MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>,
  );
}

function events() {
  return trackEvent.mock.calls.filter(([name]) => String(name).startsWith("jee_predictor_"));
}

/** No internal words reach the student. */
function expectNoInternalWords() {
  const text = document.body.textContent ?? "";
  for (const word of [/\bAPI\b/, /Cloud Run/i, /\b503\b/, /fallback/i, /\bserver\b/i, /Network Error/i]) {
    expect(text).not.toMatch(word);
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  noEstimate.on = false;
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.hasPointerCapture = vi.fn(() => false);
  Element.prototype.releasePointerCapture = vi.fn();
  // Signed in: the result is shown, not behind the login lock (covered in predictorsOpenAccess).
  useAuthStore.setState({ isAuthenticated: true });
});

describe("JEE predictor client", () => {
  it("asks procounsel-neet-api first", async () => {
    const calls = stubFetch({ status: 200, body: RANK_ANSWER });
    await expect(predictJEERank({ marks: 200, shift_level: "moderate" })).resolves.toEqual(RANK_ANSWER);
    expect(calls).toEqual([{ url: `${PRIMARY}predict-rank`, body: { marks: 200, shift_level: "moderate" } }]);
  });

  it("retries once on the old service when the first is down", async () => {
    const calls = stubFetch({ status: 503 }, { status: 200, body: COLLEGE_ANSWER });
    const body = { marks: 180, shift_level: "moderate", category: "General", quota: "All India", pool: "Gender-Neutral" };
    await expect(predictJEEColleges(body)).resolves.toEqual(COLLEGE_ANSWER);
    expect(calls.map((c) => c.url)).toEqual([`${PRIMARY}predict-colleges`, `${LEGACY}predict-colleges`]);
    expect(calls[1].body).toEqual(calls[0].body);
    expect(calls[1].body).toEqual({ ...body, category: "GEN", quota: "OS", pool: "GENDER-NEUTRAL" });
  });

  it("sends home state, category rank, institute types and count only to procounsel-neet-api", async () => {
    const calls = stubFetch({ status: 503 }, { status: 200, body: COLLEGE_ANSWER });
    const body = {
      percentile: 97.5,
      shift_level: "moderate",
      category: "OBC",
      quota: "Other State",
      pool: "Gender-Neutral",
      home_state: "Tamil Nadu",
      category_rank: 4500,
      institute_types: ["NIT", "IIIT"] as ("NIT" | "IIIT")[],
      top_n: 30,
    };
    await predictJEEColleges(body);
    const original = { percentile: 97.5, shift_level: "moderate", category: "OBC-NCL", quota: "OS", pool: "GENDER-NEUTRAL" };
    expect(calls[0]).toEqual({
      url: `${PRIMARY}predict-colleges`,
      body: { ...original, home_state: "Tamil Nadu", category_rank: 4500, institute_types: ["NIT", "IIIT"], top_n: 30 },
    });
    expect(calls[1]).toEqual({ url: `${LEGACY}predict-colleges`, body: original });
  });

  it("treats a missing route (not yet deployed) like a down service", async () => {
    const calls = stubFetch({ status: 404 }, { status: 200, body: RANK_ANSWER });
    await expect(predictJEERank({ marks: 200, shift_level: "moderate" })).resolves.toEqual(RANK_ANSWER);
    expect(calls).toHaveLength(2);
  });

  it("gives up after two attempts", async () => {
    const calls = stubFetch("network", { status: 503 });
    await expect(predictJEERank({ marks: 200, shift_level: "moderate" })).rejects.toThrow();
    expect(calls).toHaveLength(2);
  });

  it("does not retry a rejected input", async () => {
    const calls = stubFetch({ status: 422, body: { detail: [{ msg: "Either marks or percentile must be provided" }] } });
    await expect(
      predictJEEColleges({ shift_level: "moderate", category: "General", quota: "All India", pool: "Gender-Neutral" }),
    ).rejects.toThrow("Either marks or percentile must be provided");
    expect(calls).toHaveLength(1);
  });
});

async function submitRank(marks = "200") {
  renderPage(<JEERankPredictor />);
  fireEvent.change(screen.getByLabelText("Paper 1 marks"), { target: { value: marks } });
  fireEvent.click(screen.getByRole("button", { name: /predict my rank/i }));
}

describe("JEE rank predictor page", () => {
  it("shows the service's rank", async () => {
    stubFetch({ status: 200, body: RANK_ANSWER });
    await submitRank();
    expect(screen.getByText("Working out your rank…")).toBeInTheDocument();
    expect(await screen.findByText("6,000")).toBeInTheDocument();
    expect(screen.getByText("5,700 – 6,300")).toBeInTheDocument();
    expect(events()).toEqual([
      ["jee_predictor_submitted", { tool: "rank", input: "marks" }],
      ["jee_predictor_result", { tool: "rank", path: "server" }],
    ]);
  });

  it("works the rank out in the browser when the service is down, and looks the same", async () => {
    stubFetch({ status: 503 }, "network");
    await submitRank();
    // 200 marks: the published rows give 99.573–99.782 percentile → rank 2,838–5,568 of 13,04,653.
    expect(await screen.findByText("4,203")).toBeInTheDocument();
    expect(screen.getByText("2,838 – 5,568")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Estimated JEE Main rank" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /see colleges for this rank/i })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expectNoInternalWords();
    expect(events()).toEqual([
      ["jee_predictor_submitted", { tool: "rank", input: "marks" }],
      ["jee_predictor_error", { tool: "rank", path: "server" }],
      ["jee_predictor_result", { tool: "rank", path: "estimate" }],
    ]);
  });

  it("shows a designed error with a retry when no estimate is possible either", async () => {
    noEstimate.on = true;
    const calls = stubFetch("network");
    await submitRank();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't work this out just now");
    expect(alert).toHaveTextContent("+91 70047 89484");
    expectNoInternalWords();
    expect(events().at(-1)).toEqual(["jee_predictor_error", { tool: "rank", path: "estimate" }]);

    stubFetch({ status: 200, body: RANK_ANSWER });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("6,000")).toBeInTheDocument();
    expect(calls).toHaveLength(2);
  });

  it("opens filled in from the college predictor's link", () => {
    window.history.pushState({}, "", "/jee-rank-predictor?marks=180");
    renderPage(<JEERankPredictor />);
    expect(screen.getByLabelText("Paper 1 marks")).toHaveValue(180);
    window.history.pushState({}, "", "/");
  });
});

async function submitCollege(value = "200", mode: "marks" | "percentile" = "marks") {
  renderPage(<JEECollegePredictor />);
  if (mode === "percentile") fireEvent.click(screen.getByRole("button", { name: "Percentile" }));
  fireEvent.change(screen.getAllByPlaceholderText(/e\.g\./)[0], { target: { value } });
  fireEvent.click(screen.getAllByRole("button", { name: /predict colleges/i })[0]);
}

describe("JEE college predictor page", () => {
  it("lists the colleges from the service", async () => {
    stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await submitCollege("180");
    expect(screen.getByText("Finding colleges for your rank…")).toBeInTheDocument();
    expect(await screen.findByText("NIT-Calicut")).toBeInTheDocument();
    expect(events()).toEqual([
      ["jee_predictor_submitted", { tool: "college", input: "marks" }],
      ["jee_predictor_result", { tool: "college", path: "server", results: 1 }],
    ]);
  });

  it("when the list can't load, shows the estimated rank, a link to it and the call-back form", async () => {
    const calls = stubFetch({ status: 503 }, { status: 503 });
    await submitCollege("200");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load your college list just now");
    expect(alert).toHaveTextContent("2,838 – 5,568");
    expect(screen.getByRole("link", { name: /see your rank in detail/i })).toHaveAttribute("href", "/jee-rank-predictor?marks=200");
    expect(screen.getByRole("link", { name: "Ask a counsellor" })).toHaveAttribute("href", "#jee-college-callback");
    expect(document.getElementById("jee-college-callback")).not.toBeNull();
    expect(calls).toHaveLength(2);
    expectNoInternalWords();
    expect(events()).toEqual([
      ["jee_predictor_submitted", { tool: "college", input: "marks" }],
      ["jee_predictor_error", { tool: "college", path: "server" }],
      ["jee_predictor_result", { tool: "college", path: "estimate", results: 0 }],
    ]);

    stubFetch({ status: 200, body: COLLEGE_ANSWER });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("NIT-Calicut")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("estimates from a percentile with the candidate count", async () => {
    stubFetch("network");
    await submitCollege("99", "percentile");
    const alert = await screen.findByRole("alert");
    // 1% of 12,58,136 (2025) to 1% of 13,04,653 (2026).
    expect(alert).toHaveTextContent("12,581 – 13,047");
    expect(screen.getByRole("link", { name: /see your rank in detail/i })).toHaveAttribute("href", "/jee-rank-predictor");
    expect(events()[0]).toEqual(["jee_predictor_submitted", { tool: "college", input: "percentile" }]);
  });
});

describe("JEE college predictor: what is sent and shown", () => {
  it("sends category, quota and pool as the JoSAA codes the data uses", async () => {
    const cases: [string, string][] = [
      ["General", "GEN"],
      ["OBC", "OBC-NCL"],
      ["EWS", "GEN-EWS"],
      ["SC", "SC"],
      ["ST", "ST"],
    ];
    for (const [label, code] of cases) {
      const calls = stubFetch({ status: 200, body: COLLEGE_ANSWER });
      await predictJEEColleges({ percentile: 95, shift_level: "moderate", category: label, quota: "Home State", pool: "Female-Only" });
      expect(calls[0].body).toEqual({ percentile: 95, shift_level: "moderate", category: code, quota: "HS", pool: "FEMALE-ONLY" });
    }
    // Codes pass through unchanged.
    const calls = stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await predictJEEColleges({ marks: 150, shift_level: "easy", category: "OBC-NCL", quota: "OS", pool: "GENDER-NEUTRAL" });
    expect(calls[0].body).toMatchObject({ category: "OBC-NCL", quota: "OS", pool: "GENDER-NEUTRAL" });
  });

  it("the page's default choices reach the service as GEN, OS and GENDER-NEUTRAL, asking for 30", async () => {
    const calls = stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await submitCollege("180");
    await screen.findByText("NIT-Calicut");
    expect(calls[0].body).toEqual({ marks: 180, shift_level: "moderate", category: "GEN", quota: "OS", pool: "GENDER-NEUTRAL", top_n: 30 });
    // No home state or category rank unless the student gives them.
    expect(calls[0].body).not.toHaveProperty("home_state");
    expect(calls[0].body).not.toHaveProperty("category_rank");
  });

  it("sends the chosen home state and, for a category with its own seats, the category rank", async () => {
    const user = userEvent.setup();
    const calls = stubFetch({ status: 200, body: COLLEGE_ANSWER });
    renderPage(<JEECollegePredictor />);
    // No category rank for General.
    expect(screen.queryByLabelText("Category rank")).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("Category"));
    await user.click(await screen.findByRole("option", { name: "OBC" }));
    await user.type(screen.getByLabelText("Category rank"), "4500");

    await user.click(screen.getByLabelText("Your home state"));
    const options = screen.getAllByRole("option");
    // 36 states and union territories, plus the way back to none.
    expect(options).toHaveLength(37);
    await user.click(screen.getByRole("option", { name: "Tamil Nadu" }));

    fireEvent.change(screen.getAllByPlaceholderText(/e\.g\. 180/)[0], { target: { value: "180" } });
    fireEvent.click(screen.getAllByRole("button", { name: /predict colleges/i })[0]);
    await screen.findByText("NIT-Calicut");
    expect(calls[0].body).toEqual({
      marks: 180,
      shift_level: "moderate",
      category: "OBC-NCL",
      quota: "OS",
      pool: "GENDER-NEUTRAL",
      top_n: 30,
      home_state: "Tamil Nadu",
      category_rank: 4500,
    });
  });

  it("shows no institute-type tabs when every result is one type", async () => {
    stubFetch({
      status: 200,
      body: {
        estimated_rank: 12000,
        colleges: [
          { institute_short: "NIT-Calicut", program_name: ["Civil Engineering"], closing_rank: 13022, chance: "High" },
          { institute_short: "NIT-Trichy", program_name: ["Civil Engineering"], closing_rank: 12500, chance: "High" },
        ],
      },
    });
    await submitCollege("180");
    await screen.findByText("NIT-Trichy");
    expect(screen.queryByRole("group", { name: "Institute type" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /IIITs/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /GFTIs/ })).not.toBeInTheDocument();
  });

  it("shows a tab only for the types that have results", async () => {
    stubFetch({
      status: 200,
      body: {
        estimated_rank: 12000,
        colleges: [
          { institute_short: "NIT-Calicut", program_name: ["Civil Engineering"], closing_rank: 13022, chance: "High" },
          { institute_short: "IIIT-Allahabad", program_name: ["Information Technology"], closing_rank: 12800, chance: "High" },
        ],
      },
    });
    await submitCollege("180");
    const group = await screen.findByRole("group", { name: "Institute type" });
    expect(Array.from(group.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["All2", "NITs1", "IIITs1"]);
    fireEvent.click(screen.getByRole("button", { name: /IIITs/ }));
    expect(screen.queryByText("NIT-Calicut")).not.toBeInTheDocument();
    expect(screen.getByText("IIIT-Allahabad")).toBeInTheDocument();
  });

  it("shows NITs, IIITs and GFTIs tabs by the answer's institute type, with full names, states and quotas", async () => {
    stubFetch({ status: 200, body: JOSAA_ANSWER });
    await submitCollege("180");
    const group = await screen.findByRole("group", { name: "Institute type" });
    expect(Array.from(group.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["All3", "NITs1", "IIITs1", "GFTIs1"]);

    const rows = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.closest("li") as HTMLElement).filter(Boolean);
    const nit = rows().find((li) => li.textContent?.includes("National Institute of Technology, Tiruchirappalli"))!;
    expect(within(nit).getByText("Tamil Nadu")).toBeInTheDocument();
    expect(within(nit).getByText("Home State")).toBeInTheDocument();
    const iiit = rows().find((li) => li.textContent?.includes("Indian Institute of Information Technology, Allahabad"))!;
    expect(within(iiit).getByText("All India")).toBeInTheDocument();
    const gfti = rows().find((li) => li.textContent?.includes("Birla Institute of Technology, Mesra, Ranchi"))!;
    expect(within(gfti).getByText("Other State")).toBeInTheDocument();
    expect(within(gfti).getByText("Female-only seat")).toBeInTheDocument();

    // The type comes from the answer, not the name: a GFTI whose name says "Institute of Technology".
    fireEvent.click(screen.getByRole("button", { name: /GFTIs/ }));
    expect(screen.getByText("Birla Institute of Technology, Mesra, Ranchi")).toBeInTheDocument();
    expect(screen.queryByText("National Institute of Technology, Tiruchirappalli")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /IIITs/ }));
    expect(screen.getByText("Indian Institute of Information Technology, Allahabad")).toBeInTheDocument();
    expect(screen.queryByText("Birla Institute of Technology, Mesra, Ranchi")).not.toBeInTheDocument();
    expectNoInternalWords();
  });

  it("names the JoSAA year and round the answer comes from, and uses the answer's rank", async () => {
    stubFetch({ status: 200, body: JOSAA_ANSWER });
    await submitCollege("180");
    expect(await screen.findByText("JoSAA 2026 closing ranks (final round), as a guide. Cut-offs change every year.")).toBeInTheDocument();
    expect(screen.getByText("9,876")).toBeInTheDocument();
    expect(document.body.textContent ?? "").not.toMatch(/CSAB|\bdataset\b|\bCSV\b|\bOS\b|\bHS\b|GENDER-NEUTRAL/);
  });

  it("says where the closing ranks come from, honestly, when the answer names no year", async () => {
    stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await submitCollege("180");
    await screen.findByText("NIT-Calicut");
    expect(screen.getByText("Closing ranks from past JoSAA rounds, as a guide. Cut-offs change every year.")).toBeInTheDocument();
    expect(document.body.textContent ?? "").not.toMatch(/CSAB|Round 6|\bdataset\b|\bCSV\b/i);
    expectNoInternalWords();
  });

  it("falls back to the rank worked out in the browser when the answer has none", async () => {
    stubFetch({ status: 200, body: { colleges: COLLEGE_ANSWER.colleges } });
    await submitCollege("200");
    await screen.findByText("NIT-Calicut");
    // 200 marks → 4,203 (see the rank predictor test above).
    expect(screen.getByText("4,203")).toBeInTheDocument();
  });

  it("the tool's copy covers NITs, IIITs and GFTIs with JoSAA 2026 closing ranks", () => {
    const copy = JSON.stringify(JEE_COLLEGE_PREDICTOR);
    expect(copy).not.toMatch(/CSAB|Round 6|\bdataset\b|\bCSV\b|\bAPI\b/);
    expect(copy).not.toMatch(/are not included, so check their cut-offs|NITs only|past JoSAA rounds/);
    expect(copy).toMatch(/NITs, IIITs and GFTIs/);
    expect(copy).toMatch(/JoSAA 2026/);
    expect(copy).toMatch(/home state/);
    expect(copy).toMatch(/[Cc]ut-offs change every year/);
    expect(JSON.stringify(JEE_RANK_PREDICTOR)).not.toMatch(/CSAB|past JoSAA rounds/);
  });
});
