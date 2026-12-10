import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Scale } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { CLAT_CUTOFFS_2026, CLAT_CUTOFFS_CHECKED, CLAT_CUTOFF_YEAR, type ClatCutoffEntry, type ClatCutoffRow } from "@/data/clatCutoffs2026";
import { CLAT_CUTOFF_PATH, LAW_COLLEGES_PATH, lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { ORGANIZATION_REF } from "@/lib/organizationSchema";

/**
 * /clat-cutoff: NLU-wise CLAT closing ranks from the Consortium of NLUs' own
 * allotment lists (src/data/clatCutoffs2026.ts). Every figure links to the
 * Consortium PDF it came from; nothing here is estimated or predicted.
 */

const CONSORTIUM = "https://consortiumofnlus.ac.in/";
const CLAT_GUIDE = "/exams/clat";

const fmt = (n: number | null) => (n === null ? "–" : n.toLocaleString("en-IN"));
const label = (e: ClatCutoffEntry) => (e.course ? `${e.nlu}, ${e.course}` : e.nlu);
const courseText = (e: ClatCutoffEntry) => e.course ?? "All UG seats";

const ROWS = CLAT_CUTOFFS_2026;
const [TOP1, TOP2, TOP3] = ROWS;
const LAST = ROWS[ROWS.length - 1];
const UNDER_500 = ROWS.filter((e) => (e.generalFinal ?? Infinity) <= 500);
const NLU_COUNT = new Set(ROWS.map((e) => e.nlu)).size;

const TITLE = `CLAT Cut-Off 2026: NLU-wise Closing Ranks (All Categories)`;
const DESCRIPTION = `${CLAT_CUTOFF_YEAR} closing ranks at ${NLU_COUNT} NLUs from the Consortium's own allotment lists: General cut-off in the 1st and final list, and every category's closing rank, with links to each official PDF.`;
const ANSWER = `In ${CLAT_CUTOFF_YEAR}, the General (all-India) closing rank in the Consortium's final (5th) allotment list was ${fmt(TOP1.generalFinal)} at ${TOP1.nlu}, ${fmt(TOP2.generalFinal)} at ${TOP2.nlu} and ${fmt(TOP3.generalFinal)} at ${TOP3.nlu}. Across the ${ROWS.length} NLU courses below it went up to ${fmt(LAST.generalFinal)} (${label(LAST)}). These are All India Ranks, not marks.`;

function rowNote(r: ClatCutoffRow): string | null {
  if (r.note === "met") return "Met within other categories";
  if (r.note === "none") return "No seat in this list";
  return null;
}

const FAQS: { q: string; a: string }[] = [
  {
    q: `What was the CLAT 2026 cut-off for NLSIU Bengaluru?`,
    a: `In the Consortium's final (5th) allotment list for ${CLAT_CUTOFF_YEAR}, the General category closed at All India Rank ${fmt(TOP1.generalFinal)} at ${TOP1.nlu}; in the 1st list it was ${fmt(TOP1.generalFirst)}.`,
  },
  {
    q: "Which NLUs closed within rank 500 for the General category?",
    a: `In the final ${CLAT_CUTOFF_YEAR} list: ${UNDER_500.map((e) => `${label(e)} (${fmt(e.generalFinal)})`).join(", ")}.`,
  },
  {
    q: "Are CLAT cut-offs marks or ranks?",
    a: "Ranks. The Consortium publishes, for each NLU and category, the All India Rank of the last candidate allotted a seat in that list. It does not publish cut-off marks.",
  },
  {
    q: "Why do cut-offs get higher from the 1st list to the final list?",
    a: "Candidates who are allotted a better NLU, or who exit, free up seats, which are offered to lower ranks in later lists. That is why the final-list closing rank is usually higher than the 1st-list one.",
  },
  {
    q: "What are the domicile and horizontal categories in the tables?",
    a: "Many NLUs reserve seats for students of their own state (for example GC-KA at NLSIU or the -MH categories at MNLU), with separate closing ranks. Horizontal reservations such as women and PwD cut across categories; where the list shows ** the Consortium treats that reservation as already met.",
  },
  {
    q: "When will the CLAT 2027 cut-offs be out?",
    a: "Only during CLAT 2027 counselling, as each allotment list is published on consortiumofnlus.ac.in. The Consortium has not announced the counselling dates yet; its FAQ says counselling will be held in December or January.",
  },
];

export default function ClatCutoffPage() {
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: CLAT_CUTOFF_PATH,
      crumbs: [{ name: "Entrance exams", path: "/exams" }, { name: "CLAT", path: CLAT_GUIDE }, { name: "CLAT cut-off" }],
      dateModified: CLAT_CUTOFFS_CHECKED.iso,
    }),
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: `${CLAT_CUTOFF_YEAR} UG closing ranks by NLU and category`,
      description: DESCRIPTION,
      url: absoluteUrl(CLAT_CUTOFF_PATH),
      creator: { "@type": "Organization", name: "Consortium of National Law Universities", url: CONSORTIUM },
      publisher: ORGANIZATION_REF,
      isBasedOn: ROWS.flatMap((e) => [e.firstList, e.finalList]),
      temporalCoverage: "2025-12/2026-06",
      dateModified: CLAT_CUTOFFS_CHECKED.iso,
      inLanguage: "en-IN",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={CLAT_CUTOFF_PATH} jsonLd={jsonLd} />

      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <Link to="/exams" className="hover:text-white">Entrance exams</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <Link to={CLAT_GUIDE} className="hover:text-white">CLAT</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">Cut-off</span>
          </nav>
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-[Poppins] text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" /> Official allotment lists
          </span>
          <h1 className="mt-4 max-w-3xl font-[Poppins] text-[30px] font-bold leading-tight md:text-[42px]">CLAT cut-off 2026: NLU-wise closing ranks</h1>
          <p className="mt-4 max-w-3xl font-[Poppins] text-[15.5px] leading-relaxed text-[#C3CBDD] md:text-[17px]">{ANSWER}</p>
          <p className="mt-3 font-[Poppins] text-[12.5px] text-white/60">
            From the Consortium of NLUs' {CLAT_CUTOFF_YEAR} UG allotment lists · By the ProCounsel counselling team · Checked{" "}
            <time dateTime={CLAT_CUTOFFS_CHECKED.iso}>{CLAT_CUTOFFS_CHECKED.label}</time>
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="general-heading">
            <h2 id="general-heading" className="font-[Poppins] text-[20px] font-semibold text-[#0E1629] md:text-[22px]">
              General category closing ranks, 1st list and final list
            </h2>
            <p className="mt-2 font-[Poppins] text-[14px] leading-relaxed text-gray-700">
              The closing All India Rank for General (all-India) seats in the Provisional 1st List and the Provisional 5th (final) List, lowest first.
              Each row links to the Consortium's PDFs.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E3E7F0] bg-white">
              <table className="w-full text-left font-[Poppins] text-[13.5px]">
                <caption className="sr-only">{CLAT_CUTOFF_YEAR} General category closing ranks by NLU</caption>
                <thead className="bg-[#F5F7FB] text-[11.5px] uppercase tracking-wide text-gray-600 md:text-[12px]">
                  <tr>
                    <th scope="col" className="px-3 py-3 md:px-4">NLU</th>
                    <th scope="col" className="hidden px-4 py-3 md:table-cell">Course</th>
                    <th scope="col" className="px-3 py-3 text-right md:px-4">1st list</th>
                    <th scope="col" className="px-3 py-3 text-right md:px-4">Final (5th) list</th>
                    <th scope="col" className="hidden px-4 py-3 md:table-cell">Official lists</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((e) => (
                    <tr key={e.id} className="border-t border-[#EEF0F5]">
                      <th scope="row" className="px-3 py-2.5 font-semibold text-[#0E1629] md:px-4">
                        <a href={`#${e.id}`} className="hover:text-[#2F43F2] hover:underline">{e.nlu}</a>
                        {e.course && <span className="block text-[12px] font-normal text-gray-500 md:hidden">{e.course}</span>}
                      </th>
                      <td className="hidden px-4 py-2.5 text-gray-700 md:table-cell">{courseText(e)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 md:px-4">{fmt(e.generalFirst)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#0E1629] md:px-4">{fmt(e.generalFinal)}</td>
                      <td className="hidden whitespace-nowrap px-4 py-2.5 md:table-cell">
                        <a href={e.firstList} target="_blank" rel="noopener noreferrer" className="text-[#2F43F2] hover:underline">1st</a>
                        <span className="mx-1.5 text-gray-300">·</span>
                        <a href={e.finalList} target="_blank" rel="noopener noreferrer" className="text-[#2F43F2] hover:underline">5th</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 font-[Poppins] text-[12.5px] leading-relaxed text-gray-500">
              Not included: DNLU Jabalpur, RPNLU Prayagraj and NLU Meghalaya. We could not find their {CLAT_CUTOFF_YEAR} lists on the Consortium's
              site, so we publish nothing for them rather than a figure we can't source.
            </p>
          </section>

          <section aria-labelledby="read-heading" className="rounded-[20px] border border-[#E3E7F0] bg-white p-5 md:p-7">
            <h2 id="read-heading" className="font-[Poppins] text-[19px] font-semibold text-[#0E1629]">How to read CLAT cut-offs</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 font-[Poppins] text-[14px] leading-relaxed text-gray-700">
              <li>A cut-off is the All India Rank of the last candidate allotted a seat in that category and list. The Consortium publishes ranks, not marks.</li>
              <li>The final list is the one to compare against: seats freed by upgrades and exits go to lower ranks in each later list.</li>
              <li>
                Many NLUs keep seats for students of their own state, with their own closing ranks. A home-state candidate can get in at a much lower rank
                than the General cut-off suggests, so check the full table for your NLU below.
              </li>
              <li>Category rank is your position within your category; the closing All India Rank is shown next to it.</li>
              <li>
                {CLAT_CUTOFF_YEAR} cut-offs are a guide to CLAT 2027, not a promise: they move with the paper, the number of candidates and the seats each
                NLU offers.
              </li>
            </ul>
          </section>

          <section aria-labelledby="all-heading">
            <h2 id="all-heading" className="font-[Poppins] text-[20px] font-semibold text-[#0E1629] md:text-[22px]">
              Every category's closing rank, final list
            </h2>
            <p className="mt-2 font-[Poppins] text-[14px] leading-relaxed text-gray-700">
              The cut-off rank table printed at the end of each NLU's Provisional 5th List, as published.
            </p>
            <div className="mt-4 space-y-3">
              {ROWS.map((e) => (
                <details key={e.id} id={e.id} className="group scroll-mt-24 rounded-2xl border border-[#E3E7F0] bg-white">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-[Poppins] md:px-5">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-[#0E1629]">{label(e)}</span>
                      <span className="block text-[12.5px] text-gray-500">General closing rank (final list): {fmt(e.generalFinal)}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2] transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-[#EEF0F5] px-4 pb-4 pt-3 md:px-5">
                    <p className="font-[Poppins] text-[12.5px] text-gray-500">{e.name}</p>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-left font-[Poppins] text-[13px]">
                        <caption className="sr-only">{label(e)}: {CLAT_CUTOFF_YEAR} final list closing ranks by category</caption>
                        <thead className="text-[11.5px] uppercase tracking-wide text-gray-500">
                          <tr>
                            <th scope="col" className="py-2 pr-3">Category</th>
                            <th scope="col" className="py-2 pr-3 text-right">Seats</th>
                            <th scope="col" className="py-2 pr-3 text-right">Closing AIR</th>
                            <th scope="col" className="py-2 text-right">Category rank</th>
                          </tr>
                        </thead>
                        <tbody>
                          {e.final.map((r) => {
                            const note = rowNote(r);
                            return (
                              <tr key={`${r.group}:${r.category}`} className="border-t border-[#F1F3F8]">
                                <th scope="row" className="py-2 pr-3 font-medium text-[#0E1629]">
                                  {r.category}
                                  {r.group === "horizontal" && <span className="ml-1.5 text-[11px] font-normal text-gray-400">horizontal</span>}
                                </th>
                                <td className="py-2 pr-3 text-right tabular-nums text-gray-700">{fmt(r.seats)}</td>
                                {note ? (
                                  <td colSpan={2} className="py-2 text-right text-[12px] text-gray-500">{note}</td>
                                ) : (
                                  <>
                                    <td className="py-2 pr-3 text-right font-semibold tabular-nums text-[#0E1629]">{fmt(r.air)}</td>
                                    <td className="py-2 text-right tabular-nums text-gray-700">{fmt(r.categoryRank)}</td>
                                  </>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-[Poppins] text-[12.5px]">
                      <a href={e.finalList} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2F43F2] hover:underline">
                        Consortium's 5th list (PDF) <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <a href={e.firstList} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2F43F2] hover:underline">
                        1st list (PDF) <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      {e.lawSlug && (
                        <Link to={lawCollegePath(e.lawSlug)} className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] hover:underline">
                          {e.nlu}: fees and seats <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      )}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="font-[Poppins] text-[20px] font-semibold text-[#0E1629] md:text-[22px]">CLAT cut-off: frequently asked questions</h2>
            <div className="mt-4 divide-y divide-[#EEF0F5] rounded-2xl border border-[#E3E7F0] bg-white">
              {FAQS.map((f) => (
                <div key={f.q} className="px-4 py-4 md:px-5">
                  <h3 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">{f.q}</h3>
                  <p className="mt-1.5 font-[Poppins] text-[14px] leading-relaxed text-gray-700">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="sources-heading" className="font-[Poppins] text-[13px] leading-relaxed text-gray-600">
            <h2 id="sources-heading" className="text-[15px] font-semibold text-[#0E1629]">Source</h2>
            <p className="mt-1.5">
              Consortium of National Law Universities, {CLAT_CUTOFF_YEAR} UG allotment lists (Provisional 1st List and Provisional 5th List), one PDF per
              NLU and course, linked in each row above. Main site:{" "}
              <a href={CONSORTIUM} target="_blank" rel="noopener noreferrer" className="text-[#2F43F2] hover:underline">consortiumofnlus.ac.in</a>.
            </p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <QuickLeadForm
            intent="CLAT cut-off: NLU preferences"
            formId="clat_cutoff"
            course="Law"
            exam="CLAT"
            heading="Plan your NLU preferences"
            subheading="A ProCounsel counsellor will call you about your CLAT rank, NLU order and backup law schools. Free, no login."
          />
          <nav aria-label="CLAT and law pages" className="rounded-[20px] border border-[#E3E7F0] bg-white p-5 font-[Poppins] text-[14px]">
            <p className="font-semibold text-[#0E1629]">Next steps</p>
            <ul className="mt-2 space-y-2">
              <li><Link to={CLAT_GUIDE} className="text-[#2F43F2] hover:underline">CLAT 2027: answer key, pattern, NLUs</Link></li>
              <li><Link to={LAW_COLLEGES_PATH} className="text-[#2F43F2] hover:underline">Law colleges: fees and seats</Link></li>
              <li><Link to="/exams/mh-cet-law" className="text-[#2F43F2] hover:underline">MH-CET Law 2027 guide</Link></li>
              <li><Link to="/law-counselling" className="text-[#2F43F2] hover:underline">Law counselling</Link></li>
            </ul>
          </nav>
        </aside>
      </div>
    </main>
  );
}
