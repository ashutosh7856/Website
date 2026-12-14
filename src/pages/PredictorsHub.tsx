import { webPageJsonLd } from "@/lib/webPageSchema";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { PREDICTORS } from "@/components/predictors/predictorList";

const EXAM_GUIDE_LINKS = [
  { label: "NEET UG", to: "/exams/neet-ug" },
  { label: "JEE Main", to: "/exams/jee-main" },
  { label: "JEE Advanced", to: "/exams/jee-advanced" },
  { label: "MHT-CET", to: "/exams/mht-cet" },
  { label: "CLAT", to: "/exams/clat" },
  { label: "MH-CET Law", to: "/exams/mh-cet-law" },
  { label: "CUET UG", to: "/exams/cuet-ug" },
  { label: "CUET PG", to: "/exams/cuet-pg" },
  { label: "CAT", to: "/mba-entrance-exams/cat" },
  { label: "All entrance exams", to: "/exams" },
];

const FREE_MOCK_LINKS = [
  { label: "JEE Main mock test", to: "/free-jee-main-mock-test" },
  { label: "NEET mock test", to: "/free-neet-mock-test" },
  { label: "CAT mock tests", to: "/free-cat-mock-test" },
  { label: "All free mock tests", to: "/free-mock-tests" },
];

// CAT season: the MBA tools lead; the rest keep their list order.
const HUB_PREDICTORS = [
  ...PREDICTORS.filter((p) => p.exam === "CAT / MBA"),
  ...PREDICTORS.filter((p) => p.exam !== "CAT / MBA"),
];

export default function PredictorsHub() {
  return (
    <>
      <PageSEO
        title="Free Rank & College Predictors – CAT, NEET, JEE, MHT-CET | ProCounsel"
        description="Free rank and college predictors for NEET, JEE Main, MHT-CET and CAT, plus a study abroad university predictor. Free to use: sign in with your mobile number to see your full result."
        canonical="/predictors"
        jsonLd={webPageJsonLd({
          type: "CollectionPage",
          name: "Free rank and college predictors",
          description: "Free rank and college predictors for NEET, JEE Main, MHT-CET and CAT, plus a study abroad university predictor.",
          path: "/predictors",
          crumbs: [{ name: "Predictors" }],
        })}
        keywords="college predictor, rank predictor, NEET rank predictor, NEET college predictor, JEE rank predictor, JEE college predictor, MHT CET college predictor, CAT college predictor, study abroad university predictor"
      />

      <div className="min-h-screen bg-[#F6F8FE] pb-16">
        {/* Breadcrumb */}
        <div className="w-full border-b border-[#E3E8F4] bg-white">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-[60px] py-3 text-[0.875rem] text-gray-500 font-medium">
            <Link to="/" className="hover:underline cursor-pointer">Home</Link>
            <span className="mx-1">{">"}</span>
            <span className="text-gray-800">Predictors</span>
          </div>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden bg-[#0E1629]">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#2F43F2]/30 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="relative max-w-[1100px] mx-auto px-4 sm:px-8 pt-12 pb-14 text-center">
            <h1 className="text-3xl md:text-[42px] font-bold text-white leading-tight">
              All Rank & College Predictors
            </h1>
            <p className="mt-3 text-gray-300 text-sm md:text-base max-w-2xl mx-auto">
              Everything in one place, and free. Pick your exam to estimate
              your rank or find the colleges you can get into, based on past cut-off data.
            </p>
          </div>
        </div>

        {/* Cards */}
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {HUB_PREDICTORS.map((p) => (
              <Link
                key={p.path}
                to={p.path}
                className="group block text-left rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-6 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2F43F2]/30"
                style={{ background: p.tint }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex items-center justify-center h-12 w-12 rounded-xl text-white"
                    style={{ backgroundColor: p.accent }}
                  >
                    {p.icon}
                  </div>
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: `${p.accent}1A`, color: p.accent }}
                  >
                    {p.exam}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-gray-900">{p.title}</h2>
                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{p.description}</p>
                <span
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:gap-2.5 transition-all"
                  style={{ color: p.accent }}
                >
                  Open predictor
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>

          <section aria-labelledby="exam-guides-heading" className="mt-12 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 id="exam-guides-heading" className="text-lg font-bold text-gray-900">
              Exam guides
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Eligibility, exam pattern, dates, colleges and cut-offs for each exam.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {EXAM_GUIDE_LINKS.map((g) => (
                <li key={g.to}>
                  <Link
                    to={g.to}
                    className="inline-flex min-h-11 items-center rounded-lg border border-gray-200 px-4 text-[14px] font-medium text-gray-700 transition-colors hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
                  >
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="free-mocks-heading" className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 id="free-mocks-heading" className="text-lg font-bold text-gray-900">
              Free mock tests
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Full-length timed mocks in the latest exam pattern, with your score and a solution for every question.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {FREE_MOCK_LINKS.map((g) => (
                <li key={g.to}>
                  <Link
                    to={g.to}
                    className="inline-flex min-h-11 items-center rounded-lg border border-gray-200 px-4 text-[14px] font-medium text-gray-700 transition-colors hover:border-[#2F43F2]/40 hover:text-[#2F43F2]"
                  >
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
