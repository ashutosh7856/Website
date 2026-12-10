import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, Award, BadgeCheck, Building2, CalendarDays, ExternalLink, FileText, Info, MapPin, ShieldCheck } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { LAW_COLLEGES, LAW_TEST_GUIDES, lawDegrees, type LawCollege, type LawLevel } from "@/data/lawColleges";
import { CLAT_CUTOFF_PATH, LAW_COLLEGES_PATH, lawCollegePath } from "@/lib/lawCollegeRoutes.mjs";
import { CLAT_CUTOFFS_2026, CLAT_CUTOFF_YEAR } from "@/data/clatCutoffs2026";
import { initialsOf } from "@/lib/partnerFacts";
import { feeLine, feeTotalLine } from "@/lib/lawFees";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /law-colleges/<slug>: one law college's verified profile. Every fact is from
 * src/data/lawColleges.ts (the college's own pages, listed at the foot of the
 * page). Fees the college does not publish are shown as such, never estimated.
 */

const LEVEL: Record<LawLevel, string> = { UG: "Undergraduate", PG: "Postgraduate", Diploma: "Diploma" };
const OTHERS_SHOWN = 6;
/** Entrance tests with an exam guide on this site. */
function lawTitle(c: LawCollege): string {
  return `${c.shortName}: Courses, Fees, Admission 2027`;
}

function lawDescription(c: LawCollege): string {
  const degrees = lawDegrees(c).replace(/^Law: /, "");
  return `${c.name}, ${c.city}: ${degrees} fees, seats, eligibility and admission through ${c.exams.join(", ")}, from the college's own documents. Free admission counselling with ProCounsel.`;
}

export function LawLogo({ college, size = "lg" }: { college: LawCollege; size?: "lg" | "md" | "sm" }) {
  const wide = !!college.logo && college.logoWide;
  const box =
    size === "lg"
      ? wide
        ? "h-20 w-[220px] md:h-24 md:w-[260px] rounded-2xl"
        : "h-20 w-20 md:h-24 md:w-24 rounded-2xl"
      : size === "md"
        ? wide
          ? "h-14 w-[160px] rounded-xl"
          : "h-14 w-14 rounded-xl"
        : wide
          ? "h-12 w-[96px] rounded-xl"
          : "h-12 w-12 rounded-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E3E7F0] bg-white ${box}`}>
      {college.logo ? (
        <img src={college.logo} alt={`${college.shortName} logo`} className="max-h-full max-w-full object-contain p-2" decoding="async" />
      ) : (
        <span aria-hidden="true" className={`font-[Poppins] font-extrabold text-[#2F43F2] ${size === "sm" ? "text-[13px]" : "text-[18px]"}`}>
          {initialsOf(college.shortName)}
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

export default function LawCollegePage() {
  const { slug = "" } = useParams();
  const college = LAW_COLLEGES.find((c) => c.slug === slug);
  if (!college) return <Navigate to={LAW_COLLEGES_PATH} replace />;

  const path = lawCollegePath(college.slug);
  const place = `${college.city}, ${college.state}`;
  // Same state first, then the rest, in the list's order.
  const others = LAW_COLLEGES.filter((c) => c.slug !== college.slug)
    .sort((a, b) => Number(b.state === college.state) - Number(a.state === college.state))
    .slice(0, OTHERS_SHOWN);
  const cutoffs = CLAT_CUTOFFS_2026.filter((e) => e.lawSlug === college.slug);
  const facts = [
    { icon: CalendarDays, label: "Established", value: college.established ? String(college.established) : null },
    { icon: Building2, label: "Type", value: college.type },
    { icon: Building2, label: "Affiliation", value: college.affiliation },
    { icon: ShieldCheck, label: "Approvals", value: college.approvals.length ? college.approvals.join("; ") : null },
    { icon: Award, label: "NAAC", value: college.naac },
    { icon: Award, label: "NIRF", value: college.nirf },
    { icon: FileText, label: "Entrance tests accepted", value: college.exams.join(", ") },
    {
      icon: Award,
      label: `${CLAT_CUTOFF_YEAR} closing rank (General, final list)`,
      value: cutoffs.length ? cutoffs.map((e) => `${e.course ? `${e.course}: ` : ""}${e.generalFinal?.toLocaleString("en-IN") ?? "–"}`).join(" · ") : null,
    },
    { icon: MapPin, label: "Campus", value: college.address },
  ].filter((f): f is { icon: typeof CalendarDays; label: string; value: string } => !!f.value);

  const jsonLd = [
    ...webPageJsonLd({
      name: lawTitle(college),
      description: lawDescription(college),
      path,
      crumbs: [{ name: "Law colleges", path: LAW_COLLEGES_PATH }, { name: college.shortName }],
      dateModified: college.checked,
    }),
    {
      "@context": "https://schema.org",
      "@type": "CollegeOrUniversity",
      name: college.name,
      url: college.website,
      ...(college.established ? { foundingDate: String(college.established) } : {}),
      address: { "@type": "PostalAddress", streetAddress: college.address, addressLocality: college.city, addressRegion: college.state, addressCountry: "IN" },
      mainEntityOfPage: absoluteUrl(path),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FE] pb-16">
      <PageSEO title={lawTitle(college)} description={lawDescription(college)} canonical={path} jsonLd={jsonLd} />

      {/* Hero */}
      <section className="bg-[#0E1629] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-8 md:pb-14 md:pt-8">
          <nav aria-label="Breadcrumb" className="font-[Poppins] text-[12.5px] text-white/70">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <Link to={LAW_COLLEGES_PATH} className="hover:text-white">Law colleges</Link>
            <span className="mx-2" aria-hidden="true">›</span>
            <span className="text-white">{college.shortName}</span>
          </nav>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center">
            <LawLogo college={college} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 font-[Poppins] text-[12px] font-medium text-white/90">{college.typeLabel}</span>
                {college.established && (
                  <span className="rounded-full bg-white/10 px-3 py-1 font-[Poppins] text-[12px] font-medium text-white/90">Est. {college.established}</span>
                )}
                {college.exams.slice(0, 3).map((e) => {
                  const chip = "rounded-full bg-[#2F43F2]/30 px-3 py-1 font-[Poppins] text-[12px] font-semibold text-[#C9CFFF] ring-1 ring-[#8B96FF]/30";
                  return LAW_TEST_GUIDES[e] ? (
                    <Link key={e} to={LAW_TEST_GUIDES[e]} className={`${chip} hover:bg-[#2F43F2]/50`}>
                      {e}
                    </Link>
                  ) : (
                    <span key={e} className={chip}>
                      {e}
                    </span>
                  );
                })}
              </div>
              <h1 className="mt-3 font-[Poppins] text-[26px] font-bold leading-tight md:text-[38px]">{college.name}</h1>
              <p className="mt-2 font-[Poppins] text-[15px] text-[#C3CBDD]">
                <MapPin className="-mt-0.5 mr-1 inline h-4 w-4" aria-hidden="true" />
                {place}
                {college.affiliation && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    {college.affiliation}
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#counselling"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FA660F] px-6 font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#e85a07]"
            >
              Get free admission help <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={college.admissionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 px-5 font-[Poppins] text-[14px] font-semibold text-white hover:bg-white/10"
            >
              Official admissions page <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          {college.note && (
            <p className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 font-[Poppins] text-[13.5px] leading-relaxed text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{college.note}</span>
            </p>
          )}

          <Section title="Key facts">
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-[#E3E7F0] sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3 bg-white px-4 py-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="font-[Poppins] text-[12.5px] text-gray-500">{label}</dt>
                    <dd className="mt-0.5 font-[Poppins] text-[14px] font-medium leading-snug text-[#0E1629]">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {cutoffs.length > 0 && (
              <p className="mt-3 font-[Poppins] text-[13.5px]">
                <Link to={`${CLAT_CUTOFF_PATH}#${cutoffs[0].id}`} className="inline-flex items-center gap-1 font-semibold text-[#2F43F2] hover:underline">
                  {college.shortName}: {CLAT_CUTOFF_YEAR} cut-off for every category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </p>
            )}
          </Section>

          <Section id="programmes" title={`Courses and fees at ${college.shortName}`}>
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left font-[Poppins] text-[14px]">
                <thead>
                  <tr className="border-b border-[#E3E7F0] text-[12px] uppercase tracking-wide text-gray-500">
                    <th className="px-1 py-2 font-medium">Course</th>
                    <th className="px-1 py-2 font-medium">Duration</th>
                    <th className="px-1 py-2 font-medium">Seats</th>
                    <th className="px-1 py-2 font-medium">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {college.programmes.map((p) => {
                    const total = feeTotalLine(p);
                    return (
                      <tr key={p.name} className="border-b border-[#EEF1F6] align-top last:border-0">
                        <td className="px-1 py-3">
                          <span className="font-medium text-[#0E1629]">{p.name}</span>
                          <span className="mt-0.5 block text-[12px] text-gray-500">{LEVEL[p.level]}</span>
                        </td>
                        <td className="px-1 py-3 text-gray-700">{`${p.durationYears} ${p.durationYears === 1 ? "year" : "years"}`}</td>
                        <td className="px-1 py-3 text-gray-700">{p.seats ?? "—"}</td>
                        <td className="px-1 py-3 text-gray-700">
                          <span className="font-semibold text-[#0E1629]">{feeLine(p)}</span>
                          {total && <span className="block text-[13px] text-[#0E1629]">{total}</span>}
                          <span className="mt-0.5 block text-[12.5px] text-gray-500">{p.feeNote}</span>
                          {p.feeSourceUrl && (
                            <a href={p.feeSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-[12px] text-[#2F43F2] hover:underline">
                              Source <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Section>

          {college.eligibility.length > 0 && (
            <Section title="Eligibility">
              <ul className="space-y-2 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
                {college.eligibility.map((e) => (
                  <li key={e} className="flex gap-2">
                    <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {college.admissionProcess.length > 0 && (
            <Section title="How to get admission">
              <ol className="space-y-3 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
                {college.admissionProcess.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF0FE] text-[12px] font-semibold text-[#2F43F2]">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {college.highlights.length > 0 && (
            <Section title={`About ${college.shortName}`}>
              <ul className="list-disc space-y-1.5 pl-5 font-[Poppins] text-[14.5px] leading-relaxed text-gray-700">
                {college.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Sources">
            <p className="font-[Poppins] text-[13.5px] text-gray-600">
              Facts on this page are from the college's own website and documents, checked on{" "}
              {new Date(`${college.checked}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. Fees and dates can change;
              confirm on the official website before you pay or apply.
            </p>
            <ul className="mt-3 space-y-1.5 font-[Poppins] text-[13.5px]">
              {college.sources.map((s) => (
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
              intent={`Law college: ${college.shortName}`}
              formId="law_college_profile"
              college={college.name}
              course="Law"
              heading={`Get admission help for ${college.shortName}`}
              subheading="A ProCounsel counsellor will call you back. Free, no login needed."
            />
          </div>
          <div className="rounded-[20px] border border-[#E3E7F0] bg-white p-5">
            <h2 className="font-[Poppins] text-[15px] font-semibold text-[#0E1629]">Other law colleges</h2>
            <ul className="mt-3 space-y-2">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link to={lawCollegePath(c.slug)} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-[#F5F7FF]">
                    <LawLogo college={c} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-[Poppins] text-[14px] font-medium text-[#0E1629]">{c.shortName}</span>
                      <span className="block font-[Poppins] text-[12.5px] text-gray-500">{c.city}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to={LAW_COLLEGES_PATH} className="mt-3 inline-flex items-center gap-1 font-[Poppins] text-[13.5px] font-semibold text-[#2F43F2] hover:underline">
              All {LAW_COLLEGES.length} law colleges <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
