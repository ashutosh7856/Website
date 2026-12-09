import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, CalendarDays, ExternalLink, GraduationCap, Handshake, MapPin, ShieldCheck } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import { INDIA_CAMPUSES, type IndiaCampus } from "@/data/indiaCampuses";
import { INDIA_CAMPUSES_PATH, indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { usePartner } from "@/lib/partnerLinks";
import { initialsOf, lakh } from "@/lib/partnerFacts";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { trackEvent } from "@/lib/analytics";

/**
 * /international-campuses/<slug>: one international university's campus in
 * India. Every fact is from src/data/indiaCampuses.ts (official sources, listed
 * at the foot of the page). The partner label and Apply button appear only when
 * the campus is in the admin panel's partner list, as on MBA college pages.
 */

const LEVEL = { UG: "Undergraduate", PG: "Postgraduate" } as const;

function campusTitle(c: IndiaCampus): string {
  return `${c.name}: Courses, Fees, Admission 2027`;
}

function campusDescription(c: IndiaCampus): string {
  const levels = [...new Set(c.programmes.map((p) => LEVEL[p.level].toLowerCase()))].join(" and ");
  return `${c.name} (${c.city}): ${levels || "degree"} programmes, fees in rupees, eligibility and how to apply, from the university's own pages. Free admission counselling with ProCounsel.`;
}

function feeText(p: IndiaCampus["programmes"][number]): string {
  return p.feePerYear !== null ? `${lakh(p.feePerYear)} a year` : "Not published in rupees";
}

function Logo({ campus, size = "lg" }: { campus: IndiaCampus; size?: "lg" | "sm" }) {
  const box = campus.logo
    ? size === "lg"
      ? "h-20 w-[200px] md:h-24 md:w-[240px] rounded-2xl"
      : "h-12 w-[96px] rounded-xl"
    : size === "lg"
      ? "h-20 w-20 md:h-24 md:w-24 rounded-2xl"
      : "h-12 w-12 rounded-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E3E7F0] ${campus.logoOnDark ? "bg-[#0E1629]" : "bg-white"} ${box}`}>
      {campus.logo ? (
        <img src={campus.logo} alt={`${campus.parentUniversity} logo`} className="max-h-full max-w-full object-contain p-2" decoding="async" />
      ) : (
        <span aria-hidden="true" className="font-[Poppins] text-[15px] font-extrabold text-[#2F43F2]">
          {initialsOf(campus.shortName)}
        </span>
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

export default function IndiaCampusPage() {
  const { slug = "" } = useParams();
  const campus = INDIA_CAMPUSES.find((c) => c.slug === slug);
  const partner = usePartner(slug);
  if (!campus) return <Navigate to={INDIA_CAMPUSES_PATH} replace />;

  const path = indiaCampusPath(campus.slug);
  const place = [campus.city, campus.state].join(", ");
  const others = INDIA_CAMPUSES.filter((c) => c.slug !== campus.slug);
  const jsonLd = [
    ...webPageJsonLd({
      name: campusTitle(campus),
      description: campusDescription(campus),
      path,
      crumbs: [{ name: "International campuses in India", path: INDIA_CAMPUSES_PATH }, { name: campus.shortName }],
      dateModified: campus.checked,
    }),
    {
      "@context": "https://schema.org",
      "@type": "CollegeOrUniversity",
      name: campus.name,
      url: campus.website,
      parentOrganization: { "@type": "CollegeOrUniversity", name: campus.parentUniversity },
      address: {
        "@type": "PostalAddress",
        ...(campus.address ? { streetAddress: campus.address } : {}),
        addressLocality: campus.city,
        addressRegion: campus.state,
        addressCountry: "IN",
      },
      mainEntityOfPage: absoluteUrl(path),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={campusTitle(campus)} description={campusDescription(campus)} canonical={path} jsonLd={jsonLd} />

      {/* Hero */}
      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-8 md:pb-14 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <Link to={INDIA_CAMPUSES_PATH} className="hover:text-white">International campuses in India</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">{campus.shortName}</span>
          </nav>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center">
            <Logo campus={campus} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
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
                India campus of {campus.parentUniversity}
                <span className="mx-2" aria-hidden="true">·</span>
                <MapPin className="-mt-0.5 mr-1 inline h-4 w-4" aria-hidden="true" />
                {place}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {partner ? (
              <PartnerApplyTrigger
                slug={campus.slug}
                collegeName={campus.name}
                programme="All programmes"
                target={
                  partner.applyLinks.length === 1
                    ? { url: partner.applyLinks[0].url, sponsored: true }
                    : { url: campus.admissionsUrl ?? campus.website, sponsored: false }
                }
                formId="campus_profile_hero"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FA660F] px-6 font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#e85a07]"
                ariaLabel={`Apply now to ${campus.shortName}`}
                onOpen={() => trackEvent("partner_widget_click", { college: campus.slug, page: "campus_profile", target: "apply_link" })}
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
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Section title="Key facts">
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-[#E3E7F0] sm:grid-cols-2">
              {[
                { icon: GraduationCap, label: "Degree", value: campus.degreeNote ?? `Awarded by ${campus.parentUniversity}` },
                { icon: MapPin, label: "Campus", value: campus.address ?? place },
                { icon: CalendarDays, label: "Intake", value: campus.firstIntake ?? campus.status },
                { icon: ShieldCheck, label: "Approval", value: campus.approval ?? "See the university's website" },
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
            {campus.programmes.length ? (
              <div className="-mx-1 overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left font-[Poppins] text-[14px]">
                  <thead>
                    <tr className="border-b border-[#E3E7F0] text-[12px] uppercase tracking-wide text-gray-500">
                      <th className="px-1 py-2 font-medium">Programme</th>
                      <th className="px-1 py-2 font-medium">Level</th>
                      <th className="px-1 py-2 font-medium">Duration</th>
                      <th className="px-1 py-2 font-medium">Tuition fee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campus.programmes.map((p) => (
                      <tr key={p.name} className="border-b border-[#EEF1F6] align-top last:border-0">
                        <td className="px-1 py-3 font-medium text-[#0E1629]">{p.name}</td>
                        <td className="px-1 py-3 text-gray-700">{LEVEL[p.level]}</td>
                        <td className="px-1 py-3 text-gray-700">{p.durationYears ? `${p.durationYears} ${p.durationYears === 1 ? "year" : "years"}` : "—"}</td>
                        <td className="px-1 py-3 text-gray-700">
                          <span className="font-semibold text-[#0E1629]">{feeText(p)}</span>
                          {p.feeNote && <span className="mt-0.5 block text-[12.5px] text-gray-500">{p.feeNote}</span>}
                          {p.feeSourceUrl && (
                            <a href={p.feeSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-[12px] text-[#2F43F2] hover:underline">
                              Source <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="font-[Poppins] text-[14.5px] text-gray-700">The university has not published its programme list for this campus yet.</p>
            )}
          </Section>

          {campus.eligibility.length > 0 && (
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
          )}

          {campus.admissionProcess.length > 0 && (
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
                <p className="mt-4 rounded-xl bg-[#F5F7FF] px-4 py-3 font-[Poppins] text-[14px] text-gray-700">
                  <span className="font-semibold text-[#0E1629]">Scholarships: </span>
                  {campus.scholarships}
                </p>
              )}
            </Section>
          )}

          {campus.highlights.length > 0 && (
            <Section title={`About ${campus.shortName}`}>
              <ul className="list-disc space-y-1.5 pl-5 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
                {campus.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Sources">
            <p className="font-[Poppins] text-[13.5px] text-gray-600">
              Facts on this page are from the university's own pages and documents, checked on{" "}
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
              intent={`International campus: ${campus.shortName}`}
              formId="campus_profile"
              college={campus.name}
              askCourse
              heading={`Get admission help for ${campus.shortName}`}
              subheading="A ProCounsel counsellor will call you back. Free, no login needed."
            />
          </div>
          {others.length > 0 && (
            <div className="rounded-[20px] border border-[#E3E7F0] bg-white p-5">
              <h2 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">Other international campuses in India</h2>
              <ul className="mt-3 space-y-2">
                {others.map((c) => (
                  <li key={c.slug}>
                    <Link to={indiaCampusPath(c.slug)} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-[#F5F7FF]">
                      <Logo campus={c} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-[Poppins] text-[14px] font-medium text-[#0E1629]">{c.shortName}</span>
                        <span className="block font-[Poppins] text-[12.5px] text-gray-500">{c.city}</span>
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
