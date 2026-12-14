import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, CalendarDays, ExternalLink, GraduationCap, Handshake, MapPin, ShieldCheck } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import { DUBAI_CAMPUSES, type DubaiCampus } from "@/data/dubaiCampuses";
import { DUBAI_CAMPUSES_PATH, dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import { usePartner } from "@/lib/partnerLinks";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { trackEvent } from "@/lib/analytics";

/**
 * /dubai-colleges/<slug>: one of ProCounsel's partner campuses in Dubai. Every
 * fact is from src/data/dubaiCampuses.ts (official sources, listed at the foot
 * of the page); fees stay in the currency the institution publishes.
 */

const LEVEL = { UG: "Undergraduate", PG: "Postgraduate" } as const;

const title = (c: DubaiCampus) => `${c.shortName} Admission 2027: Courses, Fees, Eligibility`;

function description(c: DubaiCampus): string {
  return `${c.name}: ${c.courses.join(", ")} programmes, fees${c.feeFrom ? ` from ${c.feeFrom} a year` : ""}, eligibility and how to apply, from its own pages. Free admission help from ProCounsel.`;
}

export function DubaiLogo({ campus, size = "lg" }: { campus: DubaiCampus; size?: "lg" | "sm" }) {
  const box = size === "lg" ? "h-20 w-[200px] md:h-24 md:w-[240px] rounded-2xl" : "h-12 w-[96px] rounded-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E3E7F0] bg-white ${box}`}>
      {campus.logo ? (
        <img src={campus.logo} alt={`${campus.shortName} logo`} className="max-h-full max-w-full object-contain p-2" decoding="async" />
      ) : (
        <span className="font-[Poppins] text-[15px] font-bold text-[#2F43F2]">{campus.shortName}</span>
      )}
    </span>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-[20px] border border-[#E3E7F0] bg-white p-5 md:p-7">
      <h2 className="font-[Poppins] text-[19px] font-semibold text-[#0E1629] md:text-[21px]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function DubaiCampusPage() {
  const { slug = "" } = useParams();
  const campus = DUBAI_CAMPUSES.find((c) => c.slug === slug);
  const partner = usePartner(slug);
  if (!campus) return <Navigate to={DUBAI_CAMPUSES_PATH} replace />;

  const path = dubaiCampusPath(campus.slug);
  const others = DUBAI_CAMPUSES.filter((c) => c.slug !== campus.slug);
  const applyUrl = partner?.applyLinks.length === 1 ? partner.applyLinks[0].url : (campus.admissionsUrl ?? campus.website);
  const jsonLd = [
    ...webPageJsonLd({
      name: title(campus),
      description: description(campus),
      path,
      crumbs: [{ name: "Colleges in Dubai", path: DUBAI_CAMPUSES_PATH }, { name: campus.shortName }],
      dateModified: campus.checked,
    }),
    {
      "@context": "https://schema.org",
      "@type": "CollegeOrUniversity",
      name: campus.name,
      url: campus.website,
      ...(campus.cover ? { image: absoluteUrl(campus.cover) } : {}),
      parentOrganization: { "@type": "CollegeOrUniversity", name: campus.parentUniversity },
      address: {
        "@type": "PostalAddress",
        ...(campus.address ? { streetAddress: campus.address } : {}),
        addressLocality: campus.city,
        addressCountry: "AE",
      },
      mainEntityOfPage: absoluteUrl(path),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={title(campus)} description={description(campus)} canonical={path} jsonLd={jsonLd} />

      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-8 md:pb-14 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <Link to={DUBAI_CAMPUSES_PATH} className="hover:text-white">Colleges in Dubai</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">{campus.shortName}</span>
          </nav>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_400px]">
            <div className="min-w-0">
              <DubaiLogo campus={campus} />
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-[Poppins] text-[12px] font-medium text-white/90">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> {campus.status}
                </span>
                {partner && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-[Poppins] text-[12px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                    <Handshake className="h-3.5 w-3.5" aria-hidden="true" /> ProCounsel partner
                  </span>
                )}
              </div>
              <h1 className="mt-3 font-[Poppins] text-[26px] font-bold leading-tight md:text-[38px]">{campus.name}</h1>
              <p className="mt-2 font-[Poppins] text-[15px] text-[#C3CBDD]">
                <MapPin className="-mt-0.5 mr-1 inline h-4 w-4" aria-hidden="true" />
                {campus.area}, Dubai
              </p>
              <p className="mt-3 max-w-xl font-[Poppins] text-[15px] leading-relaxed text-[#C3CBDD]">{campus.pitch}</p>
              <div id="apply" className="mt-6 flex scroll-mt-24 flex-wrap gap-3">
                {partner ? (
                  <PartnerApplyTrigger
                    slug={campus.slug}
                    collegeName={campus.name}
                    programme={partner.applyLinks.length === 1 ? partner.applyLinks[0].label : "All programmes"}
                    target={{ url: applyUrl, sponsored: partner.applyLinks.length === 1 }}
                    formId="dubai_campus_hero"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FA660F] px-6 font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#e85a07]"
                    ariaLabel={`Apply now to ${campus.shortName}`}
                    onOpen={() => trackEvent("partner_widget_click", { college: campus.slug, page: "dubai_campus", target: "apply_link" })}
                  >
                    Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </PartnerApplyTrigger>
                ) : (
                  <a
                    href="#counselling"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FA660F] px-6 font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#e85a07]"
                  >
                    Get free admission help <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={campus.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-white/10"
                >
                  Official website <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            {campus.cover && (
              <figure className="overflow-hidden rounded-2xl border border-white/10">
                <img src={campus.cover} alt={campus.coverCaption ?? campus.shortName} className="aspect-[4/3] w-full object-cover" fetchPriority="high" decoding="async" />
                {campus.coverCaption && <figcaption className="bg-white/5 px-4 py-2 font-[Poppins] text-[12px] text-white/70">{campus.coverCaption}</figcaption>}
              </figure>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Section title="Key facts">
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-[#E3E7F0] sm:grid-cols-2">
              {[
                { icon: GraduationCap, label: "Degree", value: campus.degreeNote ?? `Awarded by ${campus.parentUniversity}` },
                { icon: MapPin, label: "Campus", value: campus.address ?? `${campus.area}, Dubai` },
                { icon: CalendarDays, label: "Intakes", value: campus.intakes ?? campus.status },
                { icon: ShieldCheck, label: "Approval", value: campus.approval ?? "See the official website" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3 bg-white px-4 py-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="font-[Poppins] text-[12.5px] text-gray-500">{label}</dt>
                    <dd className="mt-0.5 font-[Poppins] text-[14px] font-medium leading-snug text-[#0E1629]">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="programmes" title={`Programmes and fees at ${campus.shortName}`}>
            <ul className="divide-y divide-[#EEF1F6]">
              {campus.programmes.map((p) => (
                <li key={p.name} className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[1fr_220px] sm:gap-6">
                  <div className="min-w-0">
                    <p className="font-[Poppins] text-[15px] font-semibold leading-snug text-[#0E1629]">{p.name}</p>
                    <p className="mt-1 font-[Poppins] text-[13px] text-gray-500">
                      {LEVEL[p.level]}
                      {p.durationYears ? `, ${p.durationYears} ${p.durationYears === 1 ? "year" : "years"}` : ""}
                    </p>
                  </div>
                  <div className="font-[Poppins] text-[14px]">
                    <span className="font-semibold text-[#0E1629]">{p.fee ?? "Fee on the official website"}</span>
                    {p.feeNote && <span className="mt-0.5 block text-[12.5px] leading-snug text-gray-500">{p.feeNote}</span>}
                    {p.feeSourceUrl && (
                      <a href={p.feeSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#2F43F2] hover:underline">
                        Source <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Eligibility">
            <ul className="space-y-2 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
              {campus.eligibility.map((e) => (
                <li key={e} className="flex gap-2">
                  <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="How to apply">
            <ol className="space-y-3 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
              {campus.admissionProcess.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF0FE] text-[12px] font-semibold text-[#2F43F2]">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {campus.scholarships && (
              <p className="mt-4 rounded-xl bg-[#F5F7FF] px-4 py-3 font-[Poppins] text-[14px] leading-relaxed text-gray-700">
                <span className="font-semibold text-[#0E1629]">Scholarships and other costs: </span>
                {campus.scholarships}
              </p>
            )}
          </Section>

          <Section title={`About ${campus.shortName}`}>
            <ul className="list-disc space-y-1.5 pl-5 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
              {campus.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </Section>

          <Section title="Sources">
            <p className="font-[Poppins] text-[13.5px] text-gray-600">
              Facts on this page are from {campus.shortName}'s own pages and documents, checked on{" "}
              {new Date(`${campus.checked}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. Fees and dates can change; confirm on the official website before you apply.
            </p>
            <ul className="mt-3 space-y-1.5 font-[Poppins] text-[13.5px]">
              {campus.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2F43F2] hover:underline">
                    {s.label} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div id="counselling" className="scroll-mt-24">
            <QuickLeadForm
              intent={`Dubai campus: ${campus.shortName}`}
              formId="dubai_campus"
              college={campus.name}
              askCourse
              heading={`Get admission help for ${campus.shortName}`}
              subheading="A ProCounsel counsellor will call you back. Free, no login needed."
            />
          </div>
          {others.length > 0 && (
            <div className="rounded-[20px] border border-[#E3E7F0] bg-white p-5">
              <h2 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">Also in Dubai</h2>
              <ul className="mt-3 space-y-2">
                {others.map((c) => (
                  <li key={c.slug}>
                    <Link to={dubaiCampusPath(c.slug)} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-[#F5F7FF]">
                      <DubaiLogo campus={c} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-[Poppins] text-[14px] font-medium text-[#0E1629]">{c.shortName}</span>
                        <span className="block font-[Poppins] text-[12.5px] text-gray-500">{c.courses.join(", ")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
