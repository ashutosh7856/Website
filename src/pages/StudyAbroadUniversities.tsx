import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Info, Search, SlidersHorizontal } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import CrawlableIndex from "@/components/SEO/CrawlableIndex";
import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import { AbroadCrumbs } from "@/components/study-abroad/AbroadCrumbs";
import { UniversityCard } from "@/components/study-abroad/UniversityCard";
import { PhotoCredit, UniversityPhoto } from "@/components/study-abroad/UniversityPhoto";
import { useAbroadUniversities } from "@/hooks/useAbroadUniversities";
import { ABROAD_UNIVERSITY_TOTAL } from "@/data/abroadUniversityCounts";
import {
  ABROAD_COUNTRIES,
  LEVEL_FILTERS,
  UNIVERSITIES_PATH,
  WAY_FILTERS,
  abroadCountry,
  matchesFilter,
  matchesSearch,
  pathwayCentresIn,
  universitiesIn,
  type AbroadCountry,
  type RouteFilter,
} from "@/lib/abroadUniversities";
import {
  breadcrumbLd,
  sortUniversities,
  universityPath,
  type AbroadUniversityView,
  type UniversitySort,
} from "@/lib/abroadUniversityView";
import { trackEvent } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /study-abroad/universities and /study-abroad/universities/<country>:
 * "Universities we can help you apply to". The bundled list (names, campuses,
 * study levels and routes) renders first; the abroad-universities API adds
 * campus photos and rankings when it answers (hooks/useAbroadUniversities).
 * No fees or entry requirements on the list: a counsellor confirms those per
 * course and intake. "Apply with us" files a study-abroad enquiry for that
 * university (AbroadApplyDialog).
 */

const PAGE = 24;

function trailFor(country?: AbroadCountry) {
  return [
    { name: "Home", path: "/" },
    { name: "Study abroad", path: "/study-abroad" },
    { name: "Universities", path: UNIVERSITIES_PATH },
    ...(country ? [{ name: country.short, path: country.path }] : []),
  ];
}

/** The visible trail: the current page is the last crumb, not a link. */
function visibleTrail(country?: AbroadCountry) {
  const trail = trailFor(country);
  return trail.map((t, i) => (i === trail.length - 1 ? { name: t.name } : t));
}

/**
 * How to read the list. Being listed must never read as a partnership: the
 * list is a reference and the counsellor is a service on top of it.
 */
function Note() {
  return (
    <div className="flex gap-3 rounded-xl border border-[#E3E7F0] bg-white/70 px-4 py-3 text-[12.5px] leading-relaxed text-gray-600">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden />
      <p>
        <span className="font-semibold text-gray-700">How to read this list.</span> Universities are listed for reference. A
        listing is not a recommendation, and it does not mean the university is a ProCounsel partner. Rankings are shown as
        published by the ranking body. Each university sets its own entry requirements and makes its own admission decisions; a
        counsellor confirms requirements, fees and deadlines for the courses on your shortlist.
      </p>
    </div>
  );
}

const PROMISES = [
  "A free shortlist that fits your marks and budget",
  "Applications, SOPs and documents, checked",
  "Offers, visa and departure, one counsellor",
];

function Hero({
  country,
  universities,
  source,
}: {
  country?: AbroadCountry;
  universities: AbroadUniversityView[];
  source: "api" | "static";
}) {
  const photos = universities.filter((u) => u.coverImage).slice(0, 3);
  const ranked = universities.filter((u) => u.ranking).length;
  const showRanked = source === "api" && ranked > 0;
  return (
    <section className="relative overflow-hidden bg-[#0E1629] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-[#2F43F2]/35 blur-[110px]" />
        <div className="absolute -bottom-48 right-0 h-[380px] w-[520px] rounded-full bg-[#5B4BD6]/25 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
      </div>
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 pb-20 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:px-10 lg:pb-24 xl:px-12">
        <div>
          <AbroadCrumbs trail={visibleTrail(country)} tone="dark" />
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[12px] font-medium tracking-wide text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5B93E]" aria-hidden />
            Study abroad desk · Free counselling
          </p>
          <h1 className="mt-4 max-w-2xl font-[Poppins] text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[44px]">
            {country ? `Universities in ${country.inSentence} for Indian students` : "Explore universities abroad"}
          </h1>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/75">
            {country
              ? `${universities.length} universities and colleges in ${country.inSentence}, by study level and by the way in: direct entry, a pathway or foundation programme, online, or starting in India.`
              : `${ABROAD_UNIVERSITY_TOTAL} universities and colleges in the UK, USA, Australia and Ireland. Find the ones that fit, then apply with a counsellor beside you.`}
          </p>
          <ul className="mt-6 space-y-2">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-[14px] text-white/85">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2F43F2]">
                  <Check className="h-3 w-3" aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/study-abroad#lead-form"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-[#0E1629] shadow-[0_10px_30px_-10px_rgba(47,67,242,0.7)] hover:bg-white/90"
            >
              Get a free shortlist <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/study-abroad/university-predictor"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-[14px] font-semibold text-white hover:bg-white/10"
            >
              Check my university fit
            </Link>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <dt className="text-[12px] text-white/55">Universities</dt>
              <dd className="mt-1 font-[Poppins] text-[22px] font-semibold">{universities.length}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-white/55">{showRanked ? "World-ranked" : "Countries"}</dt>
              <dd className="mt-1 font-[Poppins] text-[22px] font-semibold">
                {showRanked ? ranked : country ? 1 : ABROAD_COUNTRIES.length}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-white/55">Counselling</dt>
              <dd className="mt-1 font-[Poppins] text-[22px] font-semibold">Free</dd>
            </div>
          </dl>
        </div>
        {photos.length === 3 && (
          <div className="hidden lg:grid lg:grid-cols-2 lg:gap-3 lg:self-center">
            {photos.map((u, i) => (
              <figure
                key={`${u.country}/${u.slug}`}
                className={`relative overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 ${i === 0 ? "col-span-2 h-[220px]" : "h-[170px]"}`}
              >
                <UniversityPhoto image={u.coverImage} name={u.name} useThumb={i > 0} eager={i === 0} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-8">
                  <figcaption className="line-clamp-1 text-[12.5px] font-semibold">
                    <Link to={universityPath(u)} className="hover:underline">
                      {u.name}
                    </Link>
                  </figcaption>
                  {u.coverImage && <PhotoCredit image={u.coverImage} className="line-clamp-1 block text-[10px] text-white/70" />}
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <span className="relative block min-w-0 flex-1 md:flex-none">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-white pl-3.5 pr-9 text-[13.5px] font-medium text-gray-700 outline-none focus:border-[#2F43F2] focus:ring-2 focus:ring-[#2F43F2]/15 md:w-auto"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
    </span>
  );
}

function CountryTabs({ country }: { country?: AbroadCountry }) {
  const tabs = [
    { id: "all", label: "All countries", path: UNIVERSITIES_PATH, count: ABROAD_UNIVERSITY_TOTAL },
    ...ABROAD_COUNTRIES.map((c) => ({ id: c.id as string, label: c.short, path: c.path, count: c.count })),
  ];
  const active = country?.id ?? "all";
  return (
    <nav aria-label="Countries" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {tabs.map((t) => (
        <Link
          key={t.id}
          to={t.path}
          aria-current={t.id === active ? "page" : undefined}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
            t.id === active ? "bg-[#0E1629] text-white" : "text-gray-600 hover:bg-gray-100 hover:text-[#0E1629]"
          }`}
        >
          {t.label}
          <span
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
              t.id === active ? "bg-white/15 text-white" : "bg-gray-100 text-gray-500"
            }`}
          >
            {t.count}
          </span>
        </Link>
      ))}
    </nav>
  );
}

const SORTS: { id: UniversitySort; label: string }[] = [
  { id: "featured", label: "Featured first" },
  { id: "name", label: "A to Z" },
];

function UniversitiesPage({ country }: { country?: AbroadCountry }) {
  const { universities: all, source } = useAbroadUniversities(country?.id);
  const centres = country ? pathwayCentresIn(country.id) : [];
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<RouteFilter>("all");
  const [way, setWay] = useState<RouteFilter>("all");
  const [sort, setSort] = useState<UniversitySort>("featured");
  const [limit, setLimit] = useState(PAGE);
  const [applying, setApplying] = useState<AbroadUniversityView | null>(null);

  const shown = useMemo(
    () =>
      sortUniversities(
        all.filter((u) => matchesFilter(u, level) && matchesFilter(u, way) && matchesSearch(u, query)),
        sort,
      ),
    [all, level, way, query, sort],
  );
  const levels = LEVEL_FILTERS.filter((f) => f.id === "all" || all.some((u) => matchesFilter(u, f.id)));
  const ways = WAY_FILTERS.filter((f) => f.id === "all" || all.some((u) => matchesFilter(u, f.id)));
  const filtered = query !== "" || level !== "all" || way !== "all";

  const openApply = (u: AbroadUniversityView) => {
    trackEvent("abroad_university_apply_open", { university: u.slug, country: u.country, location: "card" });
    setApplying(u);
  };

  const seo = country
    ? {
        title: `${country.short} Universities for Indian Students`,
        description: `Explore ${all.length} universities in ${country.inSentence}: study levels, campuses, and pathway, online and India-start routes. Free shortlist from a ProCounsel counsellor.`,
        canonical: country.path,
        jsonLd: [
          breadcrumbLd(trailFor(country)),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Universities in ${country.inSentence}`,
            numberOfItems: all.length,
            itemListElement: all.map((u, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CollegeOrUniversity",
                name: u.name,
                url: absoluteUrl(universityPath(u)),
                address: {
                  "@type": "PostalAddress",
                  addressCountry: country.name,
                  ...(u.city ? { addressLocality: u.city } : {}),
                },
              },
            })),
          },
        ],
      }
    : {
        title: "Universities Abroad for Indian Students",
        description:
          "Explore universities in the UK, USA, Australia and Ireland for Indian students: campus photos, study levels and pathway, online and India-start routes. Free shortlist from a counsellor.",
        canonical: UNIVERSITIES_PATH,
        jsonLd: breadcrumbLd(trailFor()),
      };

  return (
    <>
      <PageSEO {...seo} />
      <div className="min-h-screen bg-[#F6F8FE] pb-16">
        <Hero country={country} universities={all} source={source} />

        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10 xl:px-12">
          {/* The filter panel overlaps the hero's bottom edge. */}
          <div className="relative -mt-10 rounded-2xl border border-[#E3E7F0] bg-white p-3 shadow-[0_20px_50px_-28px_rgba(14,22,41,0.45)] sm:p-4">
            <CountryTabs country={country} />
            <div className="mt-3 flex flex-col gap-2.5 border-t border-gray-100 pt-3 md:flex-row md:items-center">
              <label className="relative block w-full md:max-w-[380px] md:flex-1">
                <span className="sr-only">Search universities</span>
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLimit(PAGE);
                  }}
                  placeholder={`Search ${all.length} universities or a city`}
                  className="h-11 w-full rounded-xl border border-gray-200 bg-[#F8F9FD] pl-10 pr-3 text-[14px] outline-none focus:border-[#2F43F2] focus:bg-white focus:ring-2 focus:ring-[#2F43F2]/15"
                />
              </label>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-gray-400 md:block" aria-hidden />
                <Select
                  label="Study level"
                  value={level}
                  onChange={(v) => {
                    setLevel(v as RouteFilter);
                    setLimit(PAGE);
                  }}
                  options={levels}
                />
                <Select
                  label="Route"
                  value={way}
                  onChange={(v) => {
                    setWay(v as RouteFilter);
                    setLimit(PAGE);
                  }}
                  options={ways}
                />
              </div>
              <div className="md:ml-auto">
                <Select label="Sort" value={sort} onChange={(v) => setSort(v as UniversitySort)} options={SORTS} />
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Note />
          </div>

          <div className="mt-6 flex items-baseline justify-between gap-3">
            <p className="text-[13px] text-gray-500" aria-live="polite">
              Showing {Math.min(limit, shown.length)} of {shown.length}
              {filtered ? ` matching (${all.length} in all)` : ""}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setLevel("all");
                  setWay("all");
                  setLimit(PAGE);
                }}
                className="cursor-pointer text-[13px] font-medium text-[#2F43F2] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {shown.slice(0, limit).map((u) => (
              <UniversityCard key={`${u.country}/${u.slug}`} u={u} onApply={() => openApply(u)} />
            ))}
          </ul>

          {shown.length > limit && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((n) => n + PAGE)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D7DCEA] bg-white px-6 py-3 text-[14px] font-semibold text-[#0E1629] shadow-sm hover:border-[#2F43F2]"
              >
                Show more universities <span className="font-normal text-gray-500">({shown.length - limit} more)</span>
              </button>
            </div>
          )}

          {shown.length === 0 && (
            <div className="mt-2 rounded-2xl border border-dashed border-[#D7DCEA] bg-white px-6 py-10 text-center">
              <p className="font-[Poppins] text-[16px] font-semibold text-[#0E1629]">No university matches</p>
              <p className="mt-1 text-[14px] text-gray-600">
                Try another name or filter, or{" "}
                <Link to="/study-abroad#lead-form" className="font-medium text-[#2F43F2] underline">
                  ask a counsellor
                </Link>
                .
              </p>
            </div>
          )}

          {country && centres.length > 0 && (
            <section aria-labelledby="centres-heading" className="mt-14">
              <h2 id="centres-heading" className="font-[Poppins] text-[20px] font-semibold text-[#0E1629]">
                Pathway centres for several universities
              </h2>
              <p className="mt-1 max-w-3xl text-[14px] text-gray-600">
                Foundation and pathway programmes that prepare students for more than one university in {country.inSentence}.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {centres.map((c) => (
                  <li key={c.name} className="rounded-xl border border-[#E3E7F0] bg-white px-3.5 py-2 text-[13.5px] text-gray-700">
                    {c.name}
                    {c.levels.length ? <span className="text-gray-500"> · {c.levels.join(", ")}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="relative mt-14 overflow-hidden rounded-3xl bg-[#182452] p-6 text-white sm:p-10">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#2F43F2]/40 blur-[90px]" />
            <div className="relative grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div>
                <h2 className="font-[Poppins] text-[22px] font-semibold md:text-[26px]">Not sure which university fits?</h2>
                <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-white/80">
                  Check your marks and budget against universities in {country ? country.inSentence : "these countries"}, or talk
                  to a study-abroad counsellor. Free, and you leave with a shortlist.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/study-abroad/university-predictor"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-[#182452]"
                >
                  Check my university fit <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  to="/study-abroad#lead-form"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-[14px] font-semibold text-white hover:bg-white/10"
                >
                  Talk to a counsellor
                </Link>
              </div>
            </div>
          </section>
        </div>
        {/* Every university in the country as a plain link. The grid shows 24 at
            a time behind "Show more", which a crawler never clicks, so without
            this most university pages had no inbound link. */}
        {country && (
          <div className="mt-10">
            <CrawlableIndex
              title={`All universities in ${country.inSentence}, A to Z`}
              ariaLabel={`All universities in ${country.inSentence}`}
              links={universitiesIn(country.id)
                .map((u) => ({ to: universityPath(u), label: u.name }))
                .sort((a, b) => a.label.localeCompare(b.label))}
            />
          </div>
        )}
      </div>
      {applying && <AbroadApplyDialog university={applying} onClose={() => setApplying(null)} />}
    </>
  );
}

export default function StudyAbroadUniversities() {
  const { country } = useParams<{ country?: string }>();
  if (!country) return <UniversitiesPage key="all" />;
  const c = abroadCountry(country);
  if (!c) return <Navigate to={UNIVERSITIES_PATH} replace />;
  return <UniversitiesPage key={c.id} country={c} />;
}
