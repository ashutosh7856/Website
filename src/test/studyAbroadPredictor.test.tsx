import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { useAuthStore } from "@/store/AuthStore";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import StudyAbroadPredictor from "@/pages/StudyAbroadPredictor";

const predictStudyAbroadColleges = vi.hoisted(() => vi.fn());
const createForeignStudent = vi.hoisted(() => vi.fn());

vi.mock("@/api/studyAbroadPredictor", async (original) => {
  const actual = await original<typeof import("@/api/studyAbroadPredictor")>();
  return { ...actual, predictStudyAbroadColleges };
});
vi.mock("@/api/foreignStudent", () => ({ createForeignStudent }));
vi.mock("lottie-react", () => ({
  default: () => <div data-testid="study-abroad-loading-animation" />,
}));

const prediction = {
  readinessScore: 82,
  confidence: "High",
  profileSummary: "A strong computing profile with a realistic 2027 plan.",
  countryMatches: [
    { country: "Germany", fit: "Strong match", reason: "Good academic fit.", budgetReality: "Budget can work.", watchOut: "Check course language." },
  ],
  universityMatches: [
    ["Technical University of Munich", "Ambitious"],
    ["RWTH Aachen University", "Ambitious"],
    ["TU Berlin", "Target"],
    ["University of Bonn", "Target"],
    ["University of Passau", "Safer"],
    ["University of Potsdam", "Safer"],
  ].map(([name, fitBand]) => ({
    name,
    country: "Germany",
    fitBand,
    suggestedProgram: "MSc Computer Science",
    whyItFits: "Matches the academic profile.",
    budgetFit: "Likely within stated budget",
    admissionWatchOut: "Check prerequisites.",
  })),
  nextSteps: ["Verify programs", "Prepare documents", "Take IELTS", "Review deadlines"],
  importantNote: "Verify every course and requirement on official sources.",
  generatedAt: "2026-10-26T00:00:00.000Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  predictStudyAbroadColleges.mockResolvedValue(prediction);
  createForeignStudent.mockResolvedValue({ status: "Success" });
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
});
function renderPage() {
  // The hero's university card shares the site's query client (src/lib/predictorPartnerData.ts).
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <HelmetProvider>
      <MemoryRouter initialEntries={["/study-abroad/university-predictor"]}>
        <StudyAbroadPredictor />
      </MemoryRouter>
    </HelmetProvider>
    </QueryClientProvider>,
  );
}

describe("Study Abroad College Predictor", () => {
  it("is an indexable, self-canonical page with useful structured data", async () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Study Abroad College Predictor");

    await waitFor(() => {
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href"))
        .toBe("https://procounsel.co.in/study-abroad/university-predictor/");
      expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content"))
        .toContain("index,follow");
    });

    await waitFor(() => {
      const schemas = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .map((node) => JSON.parse(node.textContent || "null"));
      expect(schemas.some((schema) => schema?.["@type"] === "SoftwareApplication")).toBe(true);
      expect(schemas.some((schema) => schema?.["@type"] === "FAQPage")).toBe(true);
      expect(schemas.some((schema) => schema?.["@type"] === "BreadcrumbList")).toBe(true);
    });
  });

  it("uses quick selections and spinner-free academic inputs", async () => {
    const user = userEvent.setup();
    renderPage();

    const qualification = screen.getByRole("combobox", { name: "Current qualification" });
    await user.selectOptions(qualification, "B.Tech / B.E.");
    expect(qualification).toHaveValue("B.Tech / B.E.");

    expect(screen.getByLabelText("Percentage")).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("Active backlogs")).toHaveAttribute("inputmode", "numeric");

    await user.selectOptions(screen.getByRole("combobox", { name: "Scoring system" }), "CGPA out of 10");
    const score = screen.getByLabelText("CGPA out of 10");
    await user.type(score, "8.42 / 10");
    expect(score).toHaveValue("8.42 / 10");

    await user.click(screen.getByRole("button", { name: "Computer Science" }));
    expect(screen.getByLabelText("Field of study")).toHaveValue("Computer Science");
  });

  it("captures the lead and renders the structured AI shortlist", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Field of study"), "Computer Science");
    await user.clear(screen.getByLabelText("Percentage"));
    await user.type(screen.getByLabelText("Percentage"), "82");
    await user.click(screen.getByRole("button", { name: /Germany/i }));
    await user.type(screen.getByLabelText("Full name"), "Asha Student");
    await user.type(screen.getByLabelText("Mobile number"), "9876543210");
    await user.type(screen.getByLabelText("Email address"), "asha@example.com");
    await user.click(screen.getByRole("button", { name: /Build my university shortlist/i }));

    await waitFor(() => expect(predictStudyAbroadColleges).toHaveBeenCalledTimes(1));
    expect(createForeignStudent).toHaveBeenCalledWith(expect.objectContaining({
      name: "Asha Student",
      phone: "9876543210",
      interestedCountry: "Germany",
    }));

    expect(await screen.findByText("Your six initial matches")).toBeInTheDocument();
    expect(screen.getByText("Technical University of Munich")).toBeInTheDocument();
    expect(screen.getByText("University of Potsdam")).toBeInTheDocument();
    expect(screen.getByText("82")).toBeInTheDocument();
  }, 15000);

  it("builds the shortlist without contact details, locks it until login, then offers a soft call-back", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Field of study"), "Computer Science");
    await user.clear(screen.getByLabelText("Percentage"));
    await user.type(screen.getByLabelText("Percentage"), "82");
    await user.click(screen.getByRole("button", { name: /Germany/i }));
    await user.click(screen.getByRole("button", { name: /Build my university shortlist/i }));

    await waitFor(() => expect(predictStudyAbroadColleges).toHaveBeenCalledTimes(1));
    expect(createForeignStudent).not.toHaveBeenCalled();
    expect(await screen.findByText("Your six initial matches")).toBeInTheDocument();
    // No number given on the form: the matches are behind a free login.
    expect(screen.getByRole("button", { name: "Log in to see my matches" })).toBeInTheDocument();
    act(() => useAuthStore.setState({ isAuthenticated: true }));
    expect(screen.getByRole("heading", { name: /want a counsellor to review this list/i })).toBeInTheDocument();
    useAuthStore.setState({ isAuthenticated: false });
  }, 15000);
});
