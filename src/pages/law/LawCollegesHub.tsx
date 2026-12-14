import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Scale } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { LAW_COLLEGES, LAW_TEST_GUIDES, flagship, type LawCollege } from "@/data/lawColleges";
import { CLAT_CUTOFF_PATH, LAW_COLLEGES_PATH, lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { feeLine } from "@/lib/lawFees";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { trackEvent } from "@/lib/analytics";
import { LawLogo } from "./LawCollegePage";
import { nameWithCity } from "@/lib/placeName";

/**
 * /law-colleges: every law college with a verified ProCounsel profile, with a
 * filter by entrance test and a short guide to which test leads where. All of
 * it comes from src/data/lawColleges.ts.
 */

const TITLE = "Law Colleges in India 2027: Fees, Entrance Exams, Admission";
const DESCRIPTION =
  "Law colleges in India with verified BA LLB, BBA LLB, LLB and LLM fees, seats and the entrance tests they accept (CLAT, MH-CET Law, SLAT, LNAT and more), from each college's own documents.";

/** Tests offered as filters, most colleges first. */
const EXAM_FILTERS = (() => {
  const counts = new Map<string, number>();
  for (const c of LAW_COLLEGES) for (const e of c.exams) counts.set(e, (counts.get(e) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([exam, count]) => ({ exam, count }));
})();

const ROUTES: { title: string; body: string; guides?: { label: string; to: string }[]; pick: (c: LawCollege) => boolean }[] = [
  {
    title: "National Law Universities: CLAT",
    body: "Seats are allotted through the Consortium of NLUs' centralised CLAT counselling, with each university's state reservation rules.",
    guides: [
      { label: "CLAT guide: answer key, pattern, NLUs", to: LAW_TEST_GUIDES.CLAT },
      { label: "CLAT 2026 cut-offs: NLU-wise closing ranks", to: CLAT_CUTOFF_PATH },
    ],
    pick: (c) => c.typeLabel === "National Law University",
  },
  {
    title: "Maharashtra law colleges: MH-CET Law",
    body: "Take MH-CET Law (5-year or 3-year), then get a seat through the State CET Cell's centralised admission process (CAP) and confirm it at the college.",
    guides: [{ label: "MH-CET Law guide: 2027 dates, pattern, CAP", to: LAW_TEST_GUIDES["MH-CET Law"] }],
    pick: (c) => c.typeLabel === "Government college" || c.typeLabel === "Private college",
  },
  {
    title: "Private and deemed universities: their own process",
    body: "Each sets its own route: its own test (SLAT, NMIMS-LAT, BLFA), LNAT-UK, or a CLAT/AILET score, often with an interview.",
    pick: (c) => c.typeLabel === "Private university" || c.typeLabel === "Deemed university",
  },
];

export default function LawCollegesHub() {
  const [exam, setExam] = useState("");
  const shown = useMemo(() => (exam ? LAW_COLLEGES.filter((c) => c.exams.includes(exam)) : LAW_COLLEGES), [exam]);
  const latest = LAW_COLLEGES.map((c) => c.checked).sort().at(-1);
  const jsonLd = [
    ...webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: LAW_COLLEGES_PATH, crumbs: [{ name: "Law colleges" }], dateModified: latest, type: "CollectionPage" }),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: LAW_COLLEGES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: absoluteUrl(lawCollegePath(c.slug)) })),
    },
  ];

  const chip = (active: boolean) =>
    `inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-[Poppins] text-[13px] font-medium transition-colors ${
      active ? "border-[#0E1629] bg-[#0E1629] text-white" : "border-[#E3E7F0] bg-white text-[#0E1629] hover:border-[#2F43F2]"
    }`;

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={LAW_COLLEGES_PATH} jsonLd={jsonLd} />

      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">Law colleges</span>
          </nav>
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-[Poppins] text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" /> Admissions 2027
          </span>
          <h1 className="mt-4 max-w-3xl font-[Poppins] text-[30px] font-bold leading-tight md:text-[44px]">Law colleges in India</h1>
          <p className="mt-4 max-w-2xl font-[Poppins] text-[15.5px] leading-relaxed text-[#C3CBDD] md:text-[17px]">
            BA LLB, BBA LLB, LLB and LLM at {LAW_COLLEGES.length} law schools: fees, seats and the entrance tests each one accepts, taken from the
            college's own documents. A listing is not a ranking.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div role="group" aria-label="Filter by entrance test" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" aria-pressed={exam === ""} onClick={() => setExam("")} className={chip(exam === "")}>
              All <span className="opacity-60">{LAW_COLLEGES.length}</span>
            </button>
            {EXAM_FILTERS.map((f) => (
              <button
                key={f.exam}
                type="button"
                aria-pressed={exam === f.exam}
                onClick={() => {
                  setExam(f.exam);
                  trackEvent("college_search", { action: "quick_search", query: `law:${f.exam}` });
                }}
                className={chip(exam === f.exam)}
              >
                {f.exam} <span className="opacity-60">{f.count}</span>
              </button>
            ))}
          </div>

          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {shown.map((c) => {
              const main = flagship(c);
              return (
                <li key={c.slug}>
                  <Link
                    to={lawCollegePath(c.slug)}
                    className="group flex h-full flex-col rounded-[20px] border border-[#E3E7F0] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-20px_rgba(14,22,41,0.35)]"
                  >
                    <LawLogo college={c} size="md" />
                    <h2 className="mt-3 font-[Poppins] text-[16.5px] font-semibold leading-snug text-[#0E1629] group-hover:text-[#2F43F2]">{c.name}</h2>
                    <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[13px] text-gray-500">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {nameWithCity(c.city, c.state)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-[#F5F7FB] px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-[#0E1629]">{c.typeLabel}</span>
                      {c.exams.map((e) => (
                        <span key={e} className="rounded-md border border-[#E3E7F0] px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-gray-700">
                          {e}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                      <span className="font-[Poppins] text-[13px] text-gray-500">
                        {main.name}: <span className="font-semibold text-[#0E1629]">{feeLine(main)}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2] transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <section aria-labelledby="law-routes-heading" className="mt-10 rounded-[20px] border border-[#E3E7F0] bg-white p-5 md:p-7">
            <h2 id="law-routes-heading" className="font-[Poppins] text-[19px] font-semibold text-[#0E1629] md:text-[21px]">
              Which entrance test do you need?
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {ROUTES.map((r) => (
                <div key={r.title} className="rounded-2xl bg-[#F6F8FE] p-4">
                  <h3 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">{r.title}</h3>
                  <p className="mt-1.5 font-[Poppins] text-[13.5px] leading-relaxed text-gray-700">{r.body}</p>
                  {r.guides?.map((g) => (
                    <Link
                      key={g.to}
                      to={g.to}
                      className="mt-2 flex items-start gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] hover:underline"
                    >
                      <span>{g.label}</span>
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                    </Link>
                  ))}
                  <ul className="mt-3 space-y-1 font-[Poppins] text-[13px]">
                    {LAW_COLLEGES.filter(r.pick).map((c) => (
                      <li key={c.slug}>
                        <Link to={lawCollegePath(c.slug)} className="text-[#2F43F2] hover:underline">
                          {c.shortName}
                        </Link>
                        <span className="text-gray-500"> · {c.exams.join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <QuickLeadForm
            intent="Law colleges"
            formId="law_colleges_hub"
            course="Law"
            heading="Which law college fits you?"
            subheading="A ProCounsel counsellor will call you about colleges, fees and deadlines. Free, no login needed."
          />
        </aside>
      </div>
    </main>
  );
}
