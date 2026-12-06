import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Building2, CalendarDays, Check, ExternalLink, Globe, MapPin, Trophy, Wallet } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import { AbroadCrumbs } from "@/components/study-abroad/AbroadCrumbs";
import { RankingBadge } from "@/components/study-abroad/UniversityCard";
import { PhotoCredit, UniversityPhoto } from "@/components/study-abroad/UniversityPhoto";
import { useAbroadUniversity } from "@/hooks/useAbroadUniversities";
import { UNIVERSITIES_PATH, abroadCountry, routeLabel, type AbroadCountry } from "@/lib/abroadUniversities";
import {
  breadcrumbLd,
  formatTuition,
  placeLine,
  universityPath,
  type AbroadUniversityDetailView,
} from "@/lib/abroadUniversityView";
import { trackEvent } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /study-abroad/universities/<country>/<slug>: one university. The bundled
 * entry (name, levels, routes) is enough to render; the abroad-universities API
 * adds the cover photo, gallery, description and facts when it answers. Every
 * third-party photo shows its credit and licence, and a Wikipedia description
 * credits its source. "Apply with us" opens the study-abroad enquiry.
 */

const PROMISES = [
  "Course shortlist and entry requirements checked for you",
  "Application, SOP and documents reviewed",
  "Offer, visa and departure: one counsellor throughout",
];

function websiteHost(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Fact({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-[#E3E7F0] bg-white p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2F43F2]/[0.08] text-[#2F43F2]">
        <Icon className="h-4.5 w-4.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-[12px] font-medium text-gray-500">{label}</dt>
        <dd className="mt-0.5 text-[14px] font-semibold leading-snug text-[#0E1629]">{children}</dd>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#F6F8FE]" aria-busy="true" aria-label="Loading university">
      <div className="h-[300px] animate-pulse bg-[#1B2547] md:h-[420px]" />
      <div className="mx-auto max-w-7xl space-y-4 px-5 py-8 sm:px-6 lg:px-10 xl:px-12">
        <div className="h-6 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}

function universityLd(u: AbroadUniversityDetailView, country: AbroadCountry) {
  return {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: u.name,
    url: absoluteUrl(universityPath(u)),
    ...(u.website ? { sameAs: [u.website] } : {}),
    ...(u.founded ? { foundingDate: String(u.founded) } : {}),
    ...(u.description ? { description: u.description.slice(0, 500) } : {}),
    ...(u.coverImage ? { image: u.coverImage.url } : {}),
    address: {
      "@type": "PostalAddress",
      addressCountry: country.name,
      ...(u.city ? { addressLocality: u.city } : {}),
    },
  };
}

function UniversityDetail({ country, slug }: { country: AbroadCountry; slug: string }) {
  const { university: u, loading, notFound } = useAbroadUniversity(country.id, slug);
  const [applying, setApplying] = useState(false);

  if (loading) return <DetailSkeleton />;
  if (notFound || !u) return <Navigate to={country.path} replace />;

  const path = universityPath(u);
  const place = placeLine(u);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Study abroad", path: "/study-abroad" },
    { name: "Universities", path: UNIVERSITIES_PATH },
    { name: country.short, path: country.path },
    { name: u.name, path },
  ];
  const apply = (location: "detail" | "detail_bar") => {
    trackEvent("abroad_university_apply_open", { university: u.slug, country: u.country, location });
    setApplying(true);
  };
  const levels = u.levels.filter((l) => l !== "All study levels");
  const description =
    u.description ??
    `${u.name} is in ${place}. ProCounsel's study-abroad counsellors help Indian students choose the right course here, check entry requirements, fees and deadlines for their intake, and prepare the application.`;
  const metaDescription = `${u.name}, ${place}${u.ranking ? ` (#${u.ranking.rank} ${u.ranking.source} ${u.ranking.year})` : ""}: study levels, ways in${u.founded ? `, founded ${u.founded}` : ""}. Apply with free help from a ProCounsel study-abroad counsellor.`;

  return (
    <>
      <PageSEO
        title={`${u.name}: Admission for Indian Students`}
        description={metaDescription}
        canonical={path}
        image={u.coverImage?.url}
        noIndex={!u.description}
        jsonLd={[breadcrumbLd(trail), universityLd(u, country)]}
      />
      <div className="min-h-screen bg-[#F6F8FE] pb-28 lg:pb-16">
        <header className="relative h-[320px] overflow-hidden bg-[#0E1629] text-white md:h-[440px]">
          <UniversityPhoto image={u.coverImage} name={u.name} eager size="lg" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1629] via-[#0E1629]/55 to-[#0E1629]/30" />
          <div className="relative mx-auto flex h-full max-w-7xl flex-col px-5 pt-4 sm:px-6 lg:px-10 xl:px-12">
            <AbroadCrumbs trail={trail.map((t, i) => (i === trail.length - 1 ? { name: t.name } : t))} tone="dark" />
            <div className="mt-auto pb-8 md:pb-10">
              {u.ranking && <RankingBadge ranking={u.ranking} />}
              <h1 className="mt-3 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-[1.12] tracking-[-0.015em] drop-shadow md:text-[44px]">
                {u.name}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-[14.5px] text-white/85">
                <MapPin className="h-4 w-4" aria-hidden /> {place}
              </p>
            </div>
          </div>
          {u.coverImage && (
            <PhotoCredit
              image={u.coverImage}
              className="absolute bottom-2 right-3 max-w-[70%] truncate text-[10.5px] text-white/75"
            />
          )}
        </header>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-10 lg:py-10 xl:px-12">
          <div className="min-w-0">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Fact icon={MapPin} label="Location">{place}</Fact>
              {u.founded ? <Fact icon={CalendarDays} label="Founded">{u.founded}</Fact> : null}
              {u.ranking ? (
                <Fact icon={Trophy} label={`${u.ranking.source} ${u.ranking.year}`}>
                  #{u.ranking.rank} in the world
                </Fact>
              ) : null}
              {u.tuitionUsdApprox ? (
                <Fact icon={Wallet} label="Approximate tuition">
                  {formatTuition(u.tuitionUsdApprox)}
                  <span className="block text-[11.5px] font-normal text-gray-500">Indicative; varies by course. A counsellor confirms yours.</span>
                </Fact>
              ) : null}
              {u.website ? (
                <Fact icon={Globe} label="Official website">
                  <a href={u.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-[#2F43F2] hover:underline">
                    {websiteHost(u.website)} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </Fact>
              ) : null}
              {u.campuses.length > 0 ? (
                <Fact icon={Building2} label={u.campuses.length > 1 ? "Campuses" : "Campus"}>
                  {u.campuses.join(" · ")}
                </Fact>
              ) : null}
            </dl>

            <section aria-labelledby="about-heading" className="mt-10">
              <h2 id="about-heading" className="font-[Poppins] text-[21px] font-semibold text-[#0E1629]">
                About {u.name}
              </h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-gray-700">
                {description
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
              {u.description && u.descriptionSource && (
                <p className="mt-3 text-[12px] text-gray-500">
                  Description from{" "}
                  <a href={u.descriptionSource.url} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-[#2F43F2]">
                    {u.descriptionSource.name}
                  </a>
                  {u.descriptionSource.license && (
                    <>
                      {", "}
                      {u.descriptionSource.licenseUrl ? (
                        <a href={u.descriptionSource.licenseUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-[#2F43F2]">
                          {u.descriptionSource.license}
                        </a>
                      ) : (
                        u.descriptionSource.license
                      )}
                    </>
                  )}
                  .
                </p>
              )}
            </section>

            <section aria-labelledby="ways-heading" className="mt-10">
              <h2 id="ways-heading" className="font-[Poppins] text-[21px] font-semibold text-[#0E1629]">
                Study levels and ways in
              </h2>
              {levels.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Study levels">
                  {levels.map((l) => (
                    <li key={l} className="rounded-full bg-[#2F43F2]/[0.08] px-3 py-1 text-[13px] font-medium text-[#24357A]">
                      {l}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-4 divide-y divide-gray-100 rounded-2xl border border-[#E3E7F0] bg-white" aria-label="Ways in">
                {u.routes.map((r) => (
                  <li key={`${r.type}-${r.via}`} className="flex items-start gap-3 px-4 py-3 text-[14px] text-gray-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden />
                    <span>
                      {routeLabel(r)}
                      {r.levels.length > 0 && <span className="text-gray-500"> · {r.levels.join(", ")}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {u.gallery.length > 0 && (
              <section aria-labelledby="gallery-heading" className="mt-10">
                <h2 id="gallery-heading" className="font-[Poppins] text-[21px] font-semibold text-[#0E1629]">
                  Campus gallery
                </h2>
                <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {u.gallery.map((img) => (
                    <li key={img.url}>
                      <figure>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#E9ECF7]">
                          <UniversityPhoto image={img} name={u.name} useThumb />
                        </div>
                        <figcaption className="mt-1.5 space-y-0.5 text-[11px] leading-snug text-gray-500">
                          {img.caption && <span className="line-clamp-1 block text-gray-600">{img.caption}</span>}
                          <PhotoCredit image={img} className="line-clamp-1 block" />
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p className="mt-10 rounded-xl border border-[#E3E7F0] bg-white/70 px-4 py-3 text-[12.5px] leading-relaxed text-gray-600">
              {u.name} sets its own entry requirements and makes its own admission decisions. Listing a university here is not
              a recommendation; a ProCounsel counsellor confirms requirements, fees and deadlines for the course you choose.
            </p>

            <Link to={country.path} className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2F43F2] hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden /> All universities in {country.inSentence}
            </Link>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-3xl border border-[#E3E7F0] bg-white shadow-[0_24px_60px_-34px_rgba(14,22,41,0.5)]">
              <div className="bg-[#182452] px-6 py-5 text-white">
                <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/60">Free counselling</p>
                <h2 className="mt-1 font-[Poppins] text-[19px] font-semibold leading-snug">Apply to {u.name} with ProCounsel</h2>
              </div>
              <div className="p-6">
                <ul className="space-y-2.5">
                  {PROMISES.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[13.5px] text-gray-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => apply("detail")}
                  aria-haspopup="dialog"
                  aria-label={`Get help applying to ${u.name}`}
                  className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2F43F2] font-[Poppins] text-[15px] font-semibold text-white hover:bg-[#2335d0]"
                >
                  Apply with us <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <Link
                  to="/study-abroad#lead-form"
                  className="mt-2.5 inline-flex h-11 w-full items-center justify-center rounded-xl border border-gray-200 text-[14px] font-semibold text-[#0E1629] hover:border-[#2F43F2]"
                >
                  Get a free shortlist instead
                </Link>
                <p className="mt-3 text-center text-[11.5px] text-gray-500">Free. No login. A counsellor calls you.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Phones: the Apply button stays in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <p className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#0E1629]">{u.name}</p>
          <button
            type="button"
            onClick={() => apply("detail_bar")}
            aria-haspopup="dialog"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#2F43F2] px-5 text-[14px] font-semibold text-white"
          >
            Apply with us
          </button>
        </div>
      </div>

      {applying && <AbroadApplyDialog university={u} onClose={() => setApplying(false)} />}
    </>
  );
}

export default function StudyAbroadUniversity() {
  const { country, slug } = useParams<{ country: string; slug: string }>();
  const c = abroadCountry(country);
  if (!c) return <Navigate to={UNIVERSITIES_PATH} replace />;
  if (!slug) return <Navigate to={c.path} replace />;
  return <UniversityDetail key={`${c.id}/${slug}`} country={c} slug={slug} />;
}
