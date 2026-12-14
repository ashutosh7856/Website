import { Link } from "react-router-dom";
import { ArrowRight, Globe2, Handshake, MapPin } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { INDIA_CAMPUSES } from "@/data/indiaCampuses";
import { INDIA_CAMPUSES_PATH, indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { campusFeeFrom } from "@/lib/partnerFacts";
import { usePartnerList } from "@/lib/partnerLinks";
import { initialsOf, lakh } from "@/lib/partnerFacts";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { nameWithCity } from "@/lib/placeName";

/**
 * /international-campuses: the international universities that have opened
 * (or are opening) campuses in India, each linking to its verified profile.
 */

const TITLE = "Foreign University Campuses in India 2027: Courses, Fees, Admission";
const DESCRIPTION =
  "International university campuses in India: University of York, Liverpool, Bristol, Aberdeen, Illinois Tech and Victoria University. Courses, fees in rupees and how to apply, from each university's own pages.";

export default function IndiaCampusesHub() {
  const partners = new Set(usePartnerList().map((p) => p.slug));
  const latest = INDIA_CAMPUSES.map((c) => c.checked).sort().at(-1);
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: INDIA_CAMPUSES_PATH,
      crumbs: [{ name: "International campuses in India" }],
      dateModified: latest,
      type: "CollectionPage",
    }),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: INDIA_CAMPUSES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: absoluteUrl(indiaCampusPath(c.slug)) })),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={INDIA_CAMPUSES_PATH} jsonLd={jsonLd} />

      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">International campuses in India</span>
          </nav>
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-[Poppins] text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" /> Admissions 2027
          </span>
          <h1 className="mt-4 max-w-3xl font-[Poppins] text-[30px] font-bold leading-tight md:text-[44px]">
            International university campuses in India
          </h1>
          <p className="mt-4 max-w-2xl font-[Poppins] text-[15.5px] leading-relaxed text-[#C3CBDD] md:text-[17px]">
            Study for a degree from a university in the UK, USA or Australia without leaving India. Compare courses, fees in rupees and
            admission steps, taken from each university's own pages.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <ul className="grid gap-4 sm:grid-cols-2">
          {INDIA_CAMPUSES.map((c) => {
            const fee = campusFeeFrom(c);
            const levels = [...new Set(c.programmes.map((p) => (p.level === "UG" ? "Undergraduate" : "Postgraduate")))];
            return (
              <li key={c.slug}>
                <Link
                  to={indiaCampusPath(c.slug)}
                  className="group flex h-full flex-col rounded-[20px] border border-[#E3E7F0] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-20px_rgba(14,22,41,0.35)]"
                >
                  <div className="flex flex-col items-start gap-3">
                    <span
                      className={`flex h-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E3E7F0] ${c.logo ? "w-[112px]" : "w-14"} ${c.logoOnDark ? "bg-[#0E1629]" : "bg-white"}`}
                    >
                      {c.logo ? (
                        <img src={c.logo} alt="" className="max-h-full max-w-full object-contain p-1.5" loading="lazy" decoding="async" />
                      ) : (
                        <span aria-hidden="true" className="font-[Poppins] text-[13px] font-extrabold text-[#2F43F2]">{initialsOf(c.shortName)}</span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-[Poppins] text-[16.5px] font-semibold leading-snug text-[#0E1629] group-hover:text-[#2F43F2]">{c.name}</h2>
                      <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[13px] text-gray-500">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {nameWithCity(c.city, c.state)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 font-[Poppins] text-[13.5px] text-gray-600">{c.status}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {partners.has(c.slug) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-[Poppins] text-[11.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <Handshake className="h-3 w-3" aria-hidden="true" /> Partner
                      </span>
                    )}
                    {levels.map((l) => (
                      <span key={l} className="rounded-md border border-[#E3E7F0] px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-gray-700">
                        {l}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <span className="font-[Poppins] text-[13px] text-gray-500">
                      {fee !== null ? (
                        <>
                          Tuition from <span className="font-semibold text-[#0E1629]">{lakh(fee)}</span> a year
                        </>
                      ) : (
                        "Fees on the university's website"
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2] transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <QuickLeadForm
            intent="International campuses in India"
            formId="india_campuses_hub"
            askCourse
            heading="Which campus fits you?"
            subheading="A ProCounsel counsellor will call you with courses, fees and deadlines. Free, no login needed."
          />
        </aside>
      </div>
    </main>
  );
}
