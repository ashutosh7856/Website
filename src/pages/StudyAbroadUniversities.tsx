import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, GraduationCap, Info, MapPin, Search } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import type { AbroadUniversity } from "@/data/abroadUniversities";
import {
  ABROAD_COUNTRIES,
  ROUTE_FILTERS,
  UNIVERSITIES_PATH,
  abroadCountry,
  matchesFilter,
  matchesSearch,
  pathwayCentresIn,
  routeLabel,
  universitiesIn,
  type AbroadCountry,
  type RouteFilter,
} from "@/lib/abroadUniversities";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * /study-abroad/universities and /study-abroad/universities/<country>:
 * "Universities we can help you apply to". Names, campuses, study levels and
 * routes (direct, pathway, online, starting in India) from the study-abroad
 * university spreadsheets; no fees or entry requirements (a counsellor confirms those per
 * course and intake). Apply files a study-abroad enquiry for that university.
 */

const INK = "#0E1629";

function Crumbs({ country }: { country?: AbroadCountry }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-gray-500">
      <Link to="/" className="hover:text-[#2F43F2]">Home</Link>
      <span className="mx-1.5" aria-hidden>›</span>
      <Link to="/study-abroad" className="hover:text-[#2F43F2]">Study abroad</Link>
      <span className="mx-1.5" aria-hidden>›</span>
      {country ? (
        <>
          <Link to={UNIVERSITIES_PATH} className="hover:text-[#2F43F2]">Universities</Link>
          <span className="mx-1.5" aria-hidden>›</span>
          <span className="font-medium text-gray-700" aria-current="page">{country.short}</span>
        </>
      ) : (
        <span className="font-medium text-gray-700" aria-current="page">Universities</span>
      )}
    </nav>
  );
}

function breadcrumbLd(country?: AbroadCountry) {
  const items = [
    { name: "Home", path: "/" },
    { name: "Study abroad", path: "/study-abroad" },
    { name: "Universities", path: UNIVERSITIES_PATH },
    ...(country ? [{ name: country.short, path: country.path }] : []),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/**
 * How to read the list. Being listed must never read as a partnership: the
 * list is a reference, A to Z, and the counsellor is a service on top of it.
 */
function Note() {
  return (
    <div className="mt-5 flex max-w-3xl gap-3 rounded-xl border border-[#E3E7F0] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-gray-600">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden />
      <p>
        <span className="font-semibold text-gray-700">How to read this list.</span> Universities are listed A to Z for
        reference. A listing is not a ranking or a recommendation, and it does not mean the university is a ProCounsel
        partner. Each university sets its own entry requirements and makes its own admission decisions; a counsellor
        confirms requirements, fees and deadlines for the courses on your shortlist.
      </p>
    </div>
  );
}

/** The counselling offer, once, near the top: a shortlist, not "apply here". */
function ShortlistOffer({ where }: { where: string }) {
  return (
    <div className="mt-5 flex max-w-3xl flex-col gap-3 rounded-xl bg-[#182452] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[14px] leading-relaxed">
        <span className="font-semibold">Not sure which of these fit you?</span>{" "}
        <span className="text-white/80">A counsellor builds a free shortlist for {where} from your marks, budget and goals.</span>
      </p>
      <Link
        to="/study-abroad#lead-form"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#182452]"
      >
        Get a free shortlist <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}

function UniversityCard({ u, onApply }: { u: AbroadUniversity; onApply: () => void }) {
  return (
    <li className="flex flex-col rounded-2xl border border-[#E3E7F0] bg-white p-4">
      <h3 className="font-[Poppins] text-[15px] font-semibold leading-snug" style={{ color: INK }}>
        {u.name}
      </h3>
      {u.campuses.length > 0 && (
        <p className="mt-1 flex items-start gap-1 text-[12.5px] text-gray-500">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {u.campuses.join(" · ")}
        </p>
      )}
      {u.levels.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Study levels">
          {u.levels.map((l) => (
            <li key={l} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11.5px] font-medium text-gray-700">
              {l}
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-2.5 space-y-0.5 text-[12.5px] text-gray-500" aria-label="Ways in">
        {u.routes.map((r) => (
          <li key={`${r.type}-${r.via}`}>{routeLabel(r)}</li>
        ))}
      </ul>
      <div className="mt-auto border-t border-gray-100 pt-3">
        <button
          type="button"
          onClick={onApply}
          aria-haspopup="dialog"
          aria-label={`Get help applying to ${u.name}`}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#2F43F2] hover:underline"
        >
          Get help applying <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </li>
  );
}

function CountryPage({ country }: { country: AbroadCountry }) {
  const all = useMemo(() => universitiesIn(country.id), [country.id]);
  const centres = pathwayCentresIn(country.id);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RouteFilter>("all");
  const [applying, setApplying] = useState<AbroadUniversity | null>(null);
  const shown = all.filter((u) => matchesFilter(u, filter) && matchesSearch(u, query));
  const filters = ROUTE_FILTERS.filter((f) => f.id === "all" || all.some((u) => matchesFilter(u, f.id)));

  const title = `${country.short} Universities for Indian Students`;
  const description = `Explore ${all.length} universities in ${country.inSentence}: study levels, campuses, and pathway, online and India-start routes. Free shortlist from a ProCounsel counsellor.`;
  return (
    <>
      <PageSEO
        title={title}
        description={description}
        canonical={country.path}
        jsonLd={[
          breadcrumbLd(country),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Universities in ${country.inSentence}`,
            numberOfItems: all.length,
            itemListElement: all.map((u, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "CollegeOrUniversity", name: u.name, address: { "@type": "PostalAddress", addressCountry: country.name } },
            })),
          },
        ]}
      />
      <div className="min-h-screen bg-[#F6F8FE] pb-16">
        <div className="mx-auto max-w-7xl px-5 pt-4 sm:px-6 lg:px-10 xl:px-12">
          <Crumbs country={country} />
          <h1 className="mt-5 max-w-3xl font-[Poppins] text-[26px] font-semibold leading-tight md:text-[34px]" style={{ color: INK }}>
            Universities in {country.inSentence} for Indian students
          </h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-gray-600">
            Explore {all.length} universities and colleges by study level and by the way in: direct entry, a pathway or
            foundation programme, online, or a programme that starts in India.
          </p>
          <Note />
          <ShortlistOffer where={country.inSentence} />

          <nav aria-label="Countries" className="mt-6 flex flex-wrap gap-2">
            {ABROAD_COUNTRIES.map((c) => (
              <Link
                key={c.id}
                to={c.path}
                aria-current={c.id === country.id ? "page" : undefined}
                className={`rounded-full border px-4 py-1.5 text-[13.5px] font-semibold ${
                  c.id === country.id ? "border-[#2F43F2] bg-[#2F43F2] text-white" : "border-[#E3E7F0] bg-white text-gray-700 hover:border-[#2F43F2]"
                }`}
              >
                {c.short} ({universitiesIn(c.id).length})
              </Link>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative block w-full md:w-[340px]">
              <span className="sr-only">Search universities</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${all.length} universities or a city`}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-[14px] outline-none focus:border-[#2F43F2]"
              />
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by level or route">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-medium ${
                    filter === f.id ? "bg-[#0E1629] text-white" : "bg-white text-gray-700 ring-1 ring-[#E3E7F0] hover:ring-[#2F43F2]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[13px] text-gray-500" aria-live="polite">
            Showing {shown.length} of {all.length}
          </p>

          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((u) => (
              <UniversityCard key={u.slug} u={u} onApply={() => setApplying(u)} />
            ))}
          </ul>
          {shown.length === 0 && (
            <p className="mt-6 text-[14px] text-gray-600">
              No university matches. Try another name, or{" "}
              <Link to="/study-abroad#lead-form" className="font-medium text-[#2F43F2] underline">
                ask a counsellor
              </Link>
              .
            </p>
          )}

          {centres.length > 0 && (
            <section aria-labelledby="centres-heading" className="mt-12">
              <h2 id="centres-heading" className="font-[Poppins] text-[20px] font-semibold" style={{ color: INK }}>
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

          <section className="mt-12 rounded-2xl bg-[#182452] p-6 text-white sm:p-8">
            <h2 className="font-[Poppins] text-[20px] font-semibold">Not sure which university fits?</h2>
            <p className="mt-2 max-w-2xl text-[14px] text-white/80">
              Check your marks and budget against universities in {country.inSentence}, or talk to a study-abroad counsellor. Free.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/study-abroad/university-predictor" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-[#182452]">
                Check my university fit <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to="/study-abroad#lead-form" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-[14px] font-semibold text-white">
                Talk to a counsellor
              </Link>
            </div>
          </section>
        </div>
      </div>
      {applying && <AbroadApplyDialog university={applying} onClose={() => setApplying(null)} />}
    </>
  );
}

function OverviewPage() {
  return (
    <>
      <PageSEO
        title="Universities Abroad for Indian Students"
        description="Explore universities in the UK, USA, Australia and Ireland for Indian students: study levels and pathway, online and India-start routes. Free shortlist from a counsellor."
        canonical={UNIVERSITIES_PATH}
        jsonLd={breadcrumbLd()}
      />
      <div className="min-h-screen bg-[#F6F8FE] pb-16">
        <div className="mx-auto max-w-7xl px-5 pt-4 sm:px-6 lg:px-10 xl:px-12">
          <Crumbs />
          <h1 className="mt-5 max-w-3xl font-[Poppins] text-[26px] font-semibold leading-tight md:text-[34px]" style={{ color: INK }}>
            Explore universities abroad
          </h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-gray-600">
            Choose a country to see its universities, the study levels on offer and the ways in.
          </p>
          <Note />
          <ShortlistOffer where="any of these countries" />
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ABROAD_COUNTRIES.map((c) => {
              const list = universitiesIn(c.id);
              return (
                <li key={c.id}>
                  <Link
                    to={c.path}
                    className="flex h-full flex-col rounded-2xl border border-[#E3E7F0] bg-white p-5 transition-shadow hover:shadow-[0_12px_28px_-14px_rgba(14,22,41,0.35)]"
                  >
                    <GraduationCap className="h-6 w-6 text-gray-400" aria-hidden />
                    <span className="mt-3 font-[Poppins] text-[18px] font-semibold" style={{ color: INK }}>{c.name}</span>
                    <span className="mt-1 text-[13.5px] text-gray-600">{list.length} universities and colleges</span>
                    <span className="mt-2 line-clamp-2 text-[12.5px] text-gray-500">
                      For example {list.slice(0, 3).map((u) => u.name).join(", ")}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[13.5px] font-semibold text-[#2F43F2]">
                      Explore universities <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}

export default function StudyAbroadUniversities() {
  const { country } = useParams<{ country?: string }>();
  if (!country) return <OverviewPage />;
  const c = abroadCountry(country);
  if (!c) return <Navigate to={UNIVERSITIES_PATH} replace />;
  return <CountryPage country={c} />;
}
