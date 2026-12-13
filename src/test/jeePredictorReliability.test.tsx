import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  it("the page's default choices reach the service as GEN, OS and GENDER-NEUTRAL", async () => {
    const calls = stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await submitCollege("180");
    await screen.findByText("NIT-Calicut");
    expect(calls[0].body).toEqual({ marks: 180, shift_level: "moderate", category: "GEN", quota: "OS", pool: "GENDER-NEUTRAL" });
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

  it("says where the closing ranks come from, honestly", async () => {
    stubFetch({ status: 200, body: COLLEGE_ANSWER });
    await submitCollege("180");
    await screen.findByText("NIT-Calicut");
    expect(screen.getByText("NIT closing ranks from past JoSAA rounds, as a guide. Cut-offs change every year.")).toBeInTheDocument();
    expect(document.body.textContent ?? "").not.toMatch(/CSAB|Round 6|\bdataset\b|\bCSV\b/i);
    expectNoInternalWords();
  });

  it("the tool's copy claims only NITs and past JoSAA rounds", () => {
    const copy = JSON.stringify(JEE_COLLEGE_PREDICTOR);
    expect(copy).not.toMatch(/CSAB|Round 6|\bdataset\b|\bCSV\b|\bAPI\b/);
    expect(copy).not.toMatch(/NITs, IIITs and GFTIs/);
    expect(copy).toMatch(/past JoSAA rounds/);
    expect(copy).toMatch(/[Cc]ut-offs change every year/);
    expect(JSON.stringify(JEE_RANK_PREDICTOR)).not.toMatch(/CSAB|IIITs and GFTIs/);
  });
});
