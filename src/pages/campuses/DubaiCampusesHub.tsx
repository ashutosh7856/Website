import { useMemo } from "react";
import { Link } from "react-router-dom";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { DubaiCampusCard } from "@/components/colleges/DubaiPartnerPromo";
import { DUBAI_CAMPUSES } from "@/data/dubaiCampuses";
import { DUBAI_CAMPUSES_PATH, dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import { usePartnerList } from "@/lib/partnerLinks";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/** /dubai-colleges: ProCounsel's partner campuses in Dubai, each linking to its verified profile. */

const TITLE = "Study in Dubai 2027: SIU Dubai and SP Jain Dubai Courses, Fees, Admission";
const DESCRIPTION =
  "Symbiosis International University Dubai and S P Jain School of Global Management Dubai: BBA, BCA, B.Tech, MBA and Global MBA courses, fees and how to apply, from each college's own pages. Free admission help from ProCounsel.";

export default function DubaiCampusesHub() {
  const list = usePartnerList();
  const bySlug = useMemo(() => new Map(list.map((p) => [p.slug, p])), [list]);
  const latest = DUBAI_CAMPUSES.map((c) => c.checked).sort().at(-1);
  const jsonLd = [
    ...webPageJsonLd({
      name: TITLE,
      description: DESCRIPTION,
      path: DUBAI_CAMPUSES_PATH,
      crumbs: [{ name: "Colleges in Dubai" }],
      dateModified: latest,
      type: "CollectionPage",
    }),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: DUBAI_CAMPUSES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: absoluteUrl(dubaiCampusPath(c.slug)) })),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={TITLE} description={DESCRIPTION} canonical={DUBAI_CAMPUSES_PATH} jsonLd={jsonLd} />
      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">Colleges in Dubai</span>
          </nav>
          <h1 className="mt-6 max-w-3xl font-[Poppins] text-[30px] font-bold leading-tight md:text-[44px]">Study in Dubai</h1>
          <p className="mt-4 max-w-2xl font-[Poppins] text-[15.5px] leading-relaxed text-[#C3CBDD] md:text-[17px]">
            An Indian degree from Symbiosis or an Australian degree from SP Jain, on a campus in Dubai. Compare courses, fees and admission steps, taken from
            each college's own pages.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="grid content-start gap-4">
          {DUBAI_CAMPUSES.map((c) => (
            <DubaiCampusCard key={c.slug} campus={c} partner={bySlug.get(c.slug)} page="dubai_hub" />
          ))}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <QuickLeadForm
            intent="Colleges in Dubai"
            formId="dubai_colleges_hub"
            askCourse
            heading="Which Dubai campus fits you?"
            subheading="A ProCounsel counsellor will call you with courses, fees and intakes. Free, no login needed."
          />
        </aside>
      </div>
    </main>
  );
}
