import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PREDICTORS } from "./predictorList";

/** Exam guides (src/content/examGuides.ts): every predictor page links to them. */
const EXAM_GUIDE_LINKS = [
  { label: "NEET UG exam guide", to: "/exams/neet-ug" },
  { label: "JEE Main exam guide", to: "/exams/jee-main" },
  { label: "JEE Advanced exam guide", to: "/exams/jee-advanced" },
  { label: "MHT-CET exam guide", to: "/exams/mht-cet" },
  { label: "CLAT exam guide", to: "/exams/clat" },
  { label: "MH-CET Law exam guide", to: "/exams/mh-cet-law" },
  { label: "CUET UG exam guide", to: "/exams/cuet-ug" },
  { label: "CUET PG exam guide", to: "/exams/cuet-pg" },
  { label: "CAT exam guide", to: "/mba-entrance-exams/cat" },
  { label: "All entrance exams", to: "/exams" },
];

interface OtherPredictorsProps {
  /** Path of the current predictor, so it's excluded from the suggestions. */
  currentPath: string;
  /** Accent for the section heading marker. */
  accent?: string;
  /** Width cap; match the host page's cards. Defaults to 1100px. */
  containerClass?: string;
}

/**
 * "Explore other predictors" cross-link section shown at the bottom of every
 * predictor page so users can hop between rank/college tools for each exam.
 * Real links (not buttons), so crawlers follow them too, plus a row of exam
 * guide links.
 */
export default function OtherPredictors({
  currentPath,
  accent = "#2F43F2",
  containerClass = "max-w-[1100px]",
}: OtherPredictorsProps) {
  const others = PREDICTORS.filter((p) => p.path !== currentPath);

  if (others.length === 0) return null;

  return (
    <section className="w-full">
      <div className={`${containerClass} mx-auto px-4 sm:px-6 py-10`}>
        <div className="flex items-center gap-2 mb-5">
          <span className="h-5 w-1 rounded-full" style={{ backgroundColor: accent }} />
          <h2 className="font-poppins font-bold text-[20px] md:text-[24px] text-[#0E1629]">
            Explore Other Predictors
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {others.map((p) => (
            <Link
              key={p.path}
              to={p.path}
              className="group block text-left rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-5 cursor-pointer"
              style={{ background: p.tint }}
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center justify-center h-10 w-10 rounded-xl text-white"
                  style={{ backgroundColor: p.accent }}
                >
                  {p.icon}
                </div>
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${p.accent}1A`, color: p.accent }}
                >
                  {p.exam}
                </span>
              </div>
              <h3 className="mt-3 text-[15px] font-bold text-gray-900 leading-snug">{p.title}</h3>
              <span
                className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold group-hover:gap-2 transition-all"
                style={{ color: p.accent }}
              >
                Open
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <nav aria-label="Exam guides" className="mt-6">
          <h3 className="mb-3 text-[14px] font-semibold text-[#0E1629]">Exam guides: pattern, eligibility, dates and colleges</h3>
          <ul className="flex flex-wrap gap-2">
            {EXAM_GUIDE_LINKS.map((g) => (
              <li key={g.to}>
                <Link
                  to={g.to}
                  className="inline-flex min-h-11 items-center rounded-lg border border-gray-200 bg-white px-4 text-[14px] font-medium text-gray-700 transition-colors hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
                >
                  {g.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
