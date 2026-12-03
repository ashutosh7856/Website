import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AxiosError, AxiosHeaders } from "axios";
import { useAuthStore } from "@/store/AuthStore";
import { procounselApi } from "@/api/procounselApi";
import CatScoreCalculator from "@/pages/mba-public/CatScoreCalculator";
import { sheetLinkProblem, type SheetScore } from "@/lib/catResponseSheet";

/**
 * /cat-score-calculator, response sheet mode: paste the iimcat response sheet
 * link, the MBA API scores it, the result unlocks with the free login.
 */

vi.mock("@/components/leads/QuickLeadForm", () => ({
  default: ({ heading }: { heading?: string }) => <div data-testid="quick-lead-form">{heading}</div>,
}));

const LINK = "https://cdn.digialm.com//per/g06/pub/32842/touchstone/AssessmentQPHTMLMode1//a/b/c/sheet.html#";

const section = (id: string, questions: number, correct: number, wrong: number, score: number) => ({
  id,
  questions,
  attempted: correct + wrong,
  correct,
  wrong,
  unattempted: questions - correct - wrong,
  noKey: 0,
  mcq: { correct: correct - 2, wrong, unattempted: 3 },
  tita: { correct: 2, wrong: 0, unattempted: 1 },
  score,
  maxScore: questions * 3,
});

const RESULT: SheetScore = {
  sections: [section("VARC", 24, 16, 4, 44), section("DILR", 22, 10, 3, 27), section("QA", 22, 9, 5, 22)],
  total: { ...section("TOTAL", 68, 35, 12, 93), mcq: { correct: 29, wrong: 12, unattempted: 9 }, tita: { correct: 6, wrong: 0, unattempted: 3 } },
  questions: [
    { number: 1, section: "VARC", type: "TITA", response: "4231", key: "4231", status: "correct", marks: 3 },
    { number: 2, section: "VARC", type: "MCQ", response: "3", key: "1", status: "wrong", marks: -1 },
    { number: 3, section: "VARC", type: "MCQ", response: null, key: "2", status: "unattempted", marks: 0 },
  ],
  notes: [],
};

function renderPage() {
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={["/cat-score-calculator"]}>
          <CatScoreCalculator />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  useAuthStore.setState({ isAuthenticated: false });
});
afterEach(() => {
  vi.restoreAllMocks();
  useAuthStore.setState({ isAuthenticated: false });
});

describe("sheetLinkProblem", () => {
  it("accepts response sheet links and refuses everything else", () => {
    expect(sheetLinkProblem(LINK)).toBeNull();
    expect(sheetLinkProblem("  https://g06.digialm.com/x.html ")).toBeNull();
    expect(sheetLinkProblem("")).toMatch(/Paste the link/);
    expect(sheetLinkProblem("https://iimcat.ac.in/per/g06/pub/32842/ASM/WebPortal/1/index.html")).toMatch(/not a CAT response sheet link/);
    expect(sheetLinkProblem("https://evil.com/cdn.digialm.com/x")).toMatch(/not a CAT response sheet link/);
    expect(sheetLinkProblem("https://cdn.digialm.com.evil.com/x")).toMatch(/not a CAT response sheet link/);
  });
});

describe("/cat-score-calculator response sheet mode", () => {
  it("scores the sheet, locks it until login, then shows sections, every answer and an estimated percentile", async () => {
    const post = vi.spyOn(procounselApi, "post").mockResolvedValue({ data: RESULT } as never);
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText("Your response sheet link"), LINK);
    await user.click(screen.getByRole("button", { name: "Get my score" }));

    expect(post).toHaveBeenCalledWith("/mba/cat/response-sheet-score", { url: LINK }, expect.anything());
    // Signed out: behind the free login, and the search is kept for the lead.
    expect(await screen.findByRole("button", { name: "Log in to see my score" })).toBeInTheDocument();
    // The result is blurred and hidden from the accessibility tree until login.
    expect(screen.queryByRole("table", { name: /score by section/i })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("pc_predictor_search") || "null")).toMatchObject({
      tool: "Score Calculator (response sheet)",
      summary: "raw score 93/204 (VARC 44, DILR 27, QA 22)",
    });

    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(screen.getByText("Total raw score").parentElement).toHaveTextContent("93 / 204");
    const table = screen.getByRole("table", { name: /score by section/i });
    const row = (id: string) => within(table).getByText(id).closest("tr")!;
    expect(row("VARC")).toHaveTextContent("44");
    expect(row("Total")).toHaveTextContent("93");
    // An estimated percentile range is shown, labelled as an estimate.
    expect(row("Total").textContent).toMatch(/98.9 to 99.4/);
    expect(within(table).getByText("Estimated percentile")).toBeInTheDocument();
    expect(screen.getByText(/Estimated percentiles use CAT 2024–25 scorecard data/)).toBeInTheDocument();
    // Every answer checked.
    const varc = screen.getByRole("table", { name: /VARC: your answer and the answer key/ });
    expect(within(varc).getAllByRole("row")[2]).toHaveTextContent(/MCQ\s*3\s*1\s*Wrong \(-1\)/);
    expect(screen.getByRole("link", { name: "See which IIMs could call you" })).toHaveAttribute("href", "/iim-call-predictor");
    expect(screen.getByText("Get your score reviewed and a college plan from an MBA counsellor")).toBeInTheDocument();
  });

  it("explains a wrong link without calling the API", async () => {
    const post = vi.spyOn(procounselApi, "post");
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText("Your response sheet link"), "https://iimcat.ac.in/dashboard");
    await user.click(screen.getByRole("button", { name: "Get my score" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/not a CAT response sheet link/);
    expect(post).not.toHaveBeenCalled();
  });

  it("shows the API's reason when the sheet cannot be read", async () => {
    const err = new AxiosError("Unprocessable", "ERR_BAD_REQUEST", undefined, undefined, {
      status: 422,
      statusText: "Unprocessable",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { detail: "This response sheet link has expired or is wrong." },
    });
    vi.spyOn(procounselApi, "post").mockRejectedValue(err);
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText("Your response sheet link"), LINK);
    await user.click(screen.getByRole("button", { name: "Get my score" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("This response sheet link has expired or is wrong."));
  });
});
