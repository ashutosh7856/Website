import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";

/**
 * "After CAT" next steps for pages outside the MBA section (the home page,
 * /mba-counselling/). The MBA pages carry their own block in MbaToolsNav
 * (MbaPublicUi.tsx); this one is deliberately light: no MBA snapshot import,
 * so it adds next to nothing to the home page bundle. Every target is a
 * published page (scripts/mba-routes.json).
 */
const AFTER_CAT_LINKS: { to: string; label: string; detail: string }[] = [
  { to: MBA_PATHS.answerKey, label: "CAT 2026 answer key", detail: "Memory-based questions with solutions, slot by slot" },
  { to: MBA_PATHS.percentilePredictor, label: "CAT percentile predictor", detail: "Your expected score to an estimated percentile range" },
  { to: MBA_PATHS.callPredictor, label: "IIM call predictor", detail: "Your composite score and each IIM's official minimums" },
  { to: MBA_PATHS.iimCutoffs, label: "IIM cut-offs", detail: "Official minimum percentiles by category" },
  { to: "/mba-resources/how-to-prepare-for-gdpi-after-cat", label: "GD-PI preparation plan", detail: "Week by week, from now to your interviews" },
  { to: MBA_PATHS.mockInterview, label: "Free AI mock interview", detail: "Practise with a three-member AI panel" },
  { to: MBA_PATHS.resources, label: "MBA guides and resources", detail: "Preparation, interviews, colleges and admission" },
];

export default function AfterCatLinks({
  title = "After CAT: what to do next",
  intro = "Check your answers, estimate your percentile, see where you may get interview calls and start preparing for GD-PI.",
  className = "",
}: {
  title?: string;
  intro?: string;
  className?: string;
}) {
  return (
    <section aria-labelledby="after-cat-heading" className={`w-full ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-12">
        <h2 id="after-cat-heading" className="font-[Poppins] text-[22px] font-semibold leading-snug text-[#0E1629] md:text-[28px]">
          {title}
        </h2>
        {intro && <p className="mt-2 max-w-3xl text-[14.5px] leading-7 text-slate-600">{intro}</p>}
        <nav aria-label={title} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AFTER_CAT_LINKS.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="group rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#2F43F2]/40"
            >
              <span className="flex items-center justify-between gap-2 font-[Poppins] text-[14.5px] font-semibold text-[#0E1629] group-hover:text-[#2F43F2]">
                {r.label}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
              </span>
              <span className="mt-1 block text-[12.5px] text-slate-500">{r.detail}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
