import { useToday } from "@/lib/clientReady";
import { Link } from "react-router-dom";
import { JEE_SESSION1, NEXT_EXAM, formatExamDay, type ExamKey } from "@/data/homeExams";
import { CAT_2026_DATES, catPhase, isoDaysBetween } from "@/lib/catSeason";

interface StripContent {
  text: string;
  /** Short highlighted badge, e.g. "10 days to go". */
  badge?: string;
  links: { label: string; to: string }[];
}

const CAT_ISO = NEXT_EXAM.mba.date ?? "";
const CHECKLIST = { label: "Exam-day checklist", to: "/?exam=mba#daily-boost" };

/** After the exam: check answers, estimate the percentile and IIM calls, start GD-PI. */
const AFTER_LINKS = [
  { label: "CAT 2026 answer key", to: "/cat-2026-answer-key" },
  { label: "Percentile predictor", to: "/cat-percentile-predictor" },
  { label: "IIM call predictor", to: "/iim-call-predictor" },
  { label: "GD-PI plan", to: "/mba-resources/how-to-prepare-for-gdpi-after-cat" },
];

/**
 * What the CAT strip says on a given day (YYYY-MM-DD): a countdown before the
 * exam, good luck on the day, then the post-exam steps in order (exam held →
 * response sheet and provisional key → objections → result awaited), and
 * nothing once the season is over. The exam-day checklist is never offered
 * after the exam.
 */
function catStrip(today: string): StripContent | null {
  if (!CAT_ISO || today > CAT_2026_DATES.seasonEnds) return null;
  const name = NEXT_EXAM.mba.name;
  switch (catPhase(today)) {
    case "before": {
      const d = isoDaysBetween(today, CAT_ISO);
      if (d === 1) return { text: `${name} is tomorrow. You've got this.`, badge: "Tomorrow", links: [CHECKLIST] };
      return {
        text: `${name} · ${formatExamDay(CAT_ISO)}`,
        badge: `${d} days to go`,
        links: [
          { label: "Free mocks", to: "/free-cat-mock-test" },
          { label: "Past papers", to: "/cat-previous-year-papers" },
          CHECKLIST,
        ],
      };
    }
    case "examDay":
      return { text: `All the best for ${name} today!`, badge: "Today", links: [CHECKLIST, AFTER_LINKS[0]] };
    case "held":
      return { text: `${name} was held on 29 Nov. Response sheets and the provisional key come next`, badge: "Exam held", links: AFTER_LINKS };
    case "keyOut":
      return { text: `${name} response sheets and provisional answer key are out. Objections: 8–10 Dec`, badge: "Key out", links: AFTER_LINKS };
    case "objections":
      return { text: `${name} answer key objections are open till 10 Dec, 11:55 PM`, badge: "Objections open", links: AFTER_LINKS };
    case "resultAwaited":
      return { text: `${name} result awaited. Use the wait to start GD-PI preparation`, badge: "Result awaited", links: AFTER_LINKS };
    default:
      return { text: "After CAT 2026: IIM shortlists and WAT-PI season", links: AFTER_LINKS.slice(1) };
  }
}

/** NEET: dates not announced yet, so the strip points at its tools instead of a countdown. */
const NEET_STRIP: StripContent = {
  text: `${NEXT_EXAM.neet.name} · dates not announced yet`,
  links: [
    { label: "Free NEET mock", to: "/free-neet-mock-test" },
    { label: "NEET college predictor", to: "/neet-college-predictor" },
  ],
};

/** JEE Main 2027: a countdown to Session 1, good luck while it runs, then the next steps. */
function jeeStrip(today: string): StripContent {
  const { start, end, label } = JEE_SESSION1;
  if (today < start) {
    const d = isoDaysBetween(today, start);
    return {
      text: `JEE Main 2027 Session 1 · ${label}`,
      badge: d === 1 ? "Tomorrow" : `${d} days to go`,
      links: [
        { label: "Free JEE Main mock", to: "/free-jee-main-mock-test" },
        { label: "Exam guide", to: "/exams/jee-main" },
      ],
    };
  }
  if (today <= end) {
    return {
      text: `JEE Main 2027 Session 1 is on (${label}). All the best!`,
      badge: "Exams on",
      links: [
        { label: "Exam guide", to: "/exams/jee-main" },
        { label: "JEE college predictor", to: "/jee-college-predictor" },
      ],
    };
  }
  return {
    text: "JEE Main 2027 Session 1 is over. Answer key and result next; Session 2 is in April",
    links: [
      { label: "JEE rank predictor", to: "/jee-rank-predictor" },
      { label: "JEE college predictor", to: "/jee-college-predictor" },
      { label: "Free mock for Session 2", to: "/free-jee-main-mock-test" },
    ],
  };
}

/**
 * Thin strip at the top of the home page. The first render (prerender and
 * browser alike) follows BUILD_DATE, so a build after the exam ships the
 * post-exam strip and the HTML hydrates; after mount useToday() moves it to the
 * visitor's date. Height is reserved for the wrapped mobile layout so a change
 * doesn't push the page down.
 */
export default function ExamSeasonStrip({ exam = "mba" }: { exam?: ExamKey }) {
  const today = useToday();
  // Follows the exam the student picked (MBA by default, which is also what the prerender shows).
  const content = exam === "mba" ? catStrip(today) : exam === "jee" ? jeeStrip(today) : NEET_STRIP;

  if (!content) return null;

  return (
    <div className="w-full bg-gradient-to-r from-[#0E1629] via-[#18205A] to-[#0E1629] text-white" role="region" aria-label="Exam season">
      <div className="max-w-7xl mx-auto px-4 md:px-8 min-h-[72px] md:min-h-[44px] py-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-[Poppins] text-[13px] md:text-[14px]">
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#FA660F] opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FA660F]" />
          </span>
          {content.text}
          {content.badge && (
            <span className="ml-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FA660F] to-[#FF8A3D] px-2.5 py-0.5 text-[12px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(250,102,15,0.8)]">
              {content.badge}
            </span>
          )}
        </span>
        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          {content.links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className="text-[#FDBA74] underline underline-offset-4 decoration-[#FDBA74]/40 hover:decoration-[#FDBA74] font-medium"
            >
              {l.label} →
            </Link>
          ))}
        </span>
      </div>
    </div>
  );
}
