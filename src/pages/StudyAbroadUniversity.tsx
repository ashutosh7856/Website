import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, CalendarDays, Check, ExternalLink, Globe, MapPin, Trophy, Wallet } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import { APPLY_LABEL, ApplyCta } from "@/components/study-abroad/ApplyCta";
import { AbroadCrumbs } from "@/components/study-abroad/AbroadCrumbs";
import { RankingBadge } from "@/components/study-abroad/UniversityCard";
import { PhotoCredit, UniversityPhoto } from "@/components/study-abroad/UniversityPhoto";
import { useAbroadUniversity } from "@/hooks/useAbroadUniversities";
import { UNIVERSITIES_PATH, abroadCountry, routeLabel, type AbroadCountry } from "@/lib/abroadUniversities";
import {
  isIndexableUniversity,
  breadcrumbLd,
  formatTuition,
  placeLine,
  universityPath,
  type AbroadUniversityDetailView,
} from "@/lib/abroadUniversityView";
import { abroadUniversityTitle, similarUniversities } from "@/lib/abroadSimilar";
import { trackEvent } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /study-abroad/universities/<country>/<slug>: one university. The bundled
 * entry (name, levels, routes) is enough to render; the abroad-universities API
 * adds the cover photo, gallery, description and facts when it answers. Every
 * third-party photo shows its credit and licence, and a Wikipedia description
 * credits its source. "Apply with ProCounsel" opens the study-abroad enquiry.
 */

const PROMISES = [
  "The right course, with entry requirements checked",
  "Application, SOP and documents reviewed",
  "One counsellor from offer to visa and departure",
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
    <div className="flex gap-3 bg-white px-5 py-4">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" strokeWidth={1.75} aria-hidden />
      <div className="min-w-0">
        <dt className="text-[12.5px] text-gray-500">{label}</dt>
        <dd className="mt-0.5 text-[14.5px] font-medium leading-snug text-[#0E1629]">{children}</dd>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#F6F8FE]" aria-busy="true" aria-label="Loading university">
      <div className="h-[320px] bg-[#1B2547] md:h-[440px]" />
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
    ...(u.logoUrl ? { logo: u.logoUrl } : {}),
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
  const similar = similarUniversities(u);
  const description =
    u.description ??
    `${u.name} is in ${place}. ProCounsel's study-abroad counsellors help Indian students choose the right course here, check entry requirements, fees and deadlines for their intake, and prepare the application.`;
  const metaDescription = `${u.name}, ${place}${u.ranking ? ` (#${u.ranking.rank} ${u.ranking.source} ${u.ranking.year})` : ""}: study levels, ways in${u.founded ? `, founded ${u.founded}` : ""}. Apply with free help from a ProCounsel study-abroad counsellor.`;

  return (
    <>
      <PageSEO
        title={abroadUniversityTitle(u, country.short)}
        description={metaDescription}
        canonical={path}
        image={u.coverImage?.url}
        noIndex={!isIndexableUniversity(u)}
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
              <h1 className="mt-3 max-w-3xl font-[Poppins] text-[28px] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[44px]">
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
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E3E7F0] bg-[#E3E7F0] sm:grid-cols-2 sm:[&>div:last-child:nth-child(odd)]:col-span-2">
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
                  <span className="block text-[12px] font-normal text-gray-500">Varies by course</span>
                </Fact>
              ) : null}
              {u.website ? (
                <Fact icon={Globe} label="Official website">
                  <a href={u.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-[#182452] underline decoration-[#182452]/25 underline-offset-4 hover:decoration-[#182452]">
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
              <h2 id="about-heading" className="font-[Poppins] text-[22px] font-semibold text-[#0E1629]">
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
              <h2 id="ways-heading" className="font-[Poppins] text-[22px] font-semibold text-[#0E1629]">
                Study levels and ways in
              </h2>
              {levels.length > 0 && (
                <p className="mt-3 text-[15px] text-gray-700" aria-label="Study levels">
                  {levels.join(" · ")}
                </p>
              )}
              <ul className="mt-4 divide-y divide-gray-100 rounded-2xl border border-[#E3E7F0] bg-white" aria-label="Ways in">
                {u.routes.map((r) => (
                  <li key={`${r.type}-${r.via}`} className="flex items-start gap-3 px-5 py-3.5 text-[14.5px] text-gray-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#182452]" aria-hidden />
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
                <h2 id="gallery-heading" className="font-[Poppins] text-[22px] font-semibold text-[#0E1629]">
                  Campus gallery
                </h2>
                <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {u.gallery.map((img) => (
                    <li key={img.url}>
                      <figure>
                        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#E9ECF7]">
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

            {similar.length > 0 && (
              <section aria-labelledby="similar-heading" className="mt-10">
                <h2 id="similar-heading" className="font-[Poppins] text-[22px] font-semibold text-[#0E1629]">
                  Similar universities in {country.inSentence}
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {similar.map((s) => {
                    const sLevels = s.levels.filter((l) => l !== "All study levels");
                    return (
                      <li key={s.slug}>
                        <Link
                          to={universityPath(s)}
                          className="block rounded-xl border border-[#E3E7F0] bg-white px-4 py-3 transition-colors hover:border-[#182452]/40"
                        >
                          <span className="block text-[14.5px] font-semibold text-[#0E1629]">{s.name}</span>
                          {sLevels.length > 0 && (
                            <span className="mt-0.5 block text-[12.5px] text-gray-500">{sLevels.join(" · ")}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <Link to={country.path} className="mt-10 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#182452] hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden /> All universities in {country.inSentence}
            </Link>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-[#E3E7F0] bg-white p-6 shadow-[0_20px_48px_-32px_rgba(14,22,41,0.45)]">
              <h2 className="font-[Poppins] text-[19px] font-semibold leading-snug text-[#0E1629]">Apply to {u.name}</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-gray-600">
                A ProCounsel study-abroad counsellor works on the application with you. Free.
              </p>
              <ul className="mt-5 space-y-3 border-t border-[#EEF0F5] pt-5">
                {PROMISES.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-[14px] leading-snug text-gray-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#182452]" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
              <ApplyCta universityName={u.name} onClick={() => apply("detail")} className="mt-6 h-12 w-full text-[15px]" />
              <p className="mt-3 text-center text-[13px] text-gray-500">No login. A counsellor calls you back.</p>
              <Link
                to="/study-abroad#lead-form"
                className="mt-1 flex min-h-11 w-full items-center justify-center text-[14px] font-medium text-[#182452] underline decoration-[#182452]/25 underline-offset-4 hover:decoration-[#182452]"
              >
                Not sure yet? Get a free shortlist
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Phones: the apply action stays in reach, like an app's bottom bar. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E7F0] bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-16px_rgba(14,22,41,0.25)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold leading-tight text-[#0E1629]">{u.name}</p>
            <p className="mt-0.5 truncate text-[12.5px] leading-tight text-gray-500">Free help with your application</p>
          </div>
          <ApplyCta
            universityName={u.name}
            onClick={() => apply("detail_bar")}
            namedForUniversity={false}
            label={APPLY_LABEL}
            className="h-11 shrink-0 px-4 text-[14px]"
          />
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
