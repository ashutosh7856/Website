import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PhotoCredit } from "@/components/study-abroad/UniversityPhoto";
import { useAbroadShowcase, type ShowcaseUniversity } from "@/hooks/useAbroadShowcase";
import { ABROAD_COUNTRIES, UNIVERSITIES_PATH, abroadCountry } from "@/lib/abroadCountries";
import { universityPath } from "@/lib/abroadUniversityView";
import { IS_PRERENDER } from "@/lib/clientReady";
import { getDestination } from "@/lib/studyAbroad";

/**
 * "Universities we help you apply to" on the main study-abroad page: one photo
 * card per country with a university list, a short row of featured
 * universities, and a link to all of them. The country cards and links are
 * static, so they are in the prerendered page whatever the API does; campus
 * photos are added when the abroad API (or its build-time snapshot) answers,
 * each with its credit. Without a photo a card is a plain brand surface.
 */

/** A campus photo filling its box; hides itself if the file fails to load. */
function Photo({ u }: { u: ShowcaseUniversity }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  if (state === "failed") return null;
  return (
    <img
      // A photo that finished loading before hydration fires no load event.
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0 && state === "loading") setState("ok");
      }}
      src={u.coverImage.thumbUrl || u.coverImage.url}
      alt={u.coverImage.caption || `Campus of ${u.name}`}
      loading="lazy"
      decoding="async"
      onLoad={() => setState("ok")}
      // The prerender blocks third-party requests, so every photo "fails"
      // there; saving the page without its <img> made the browser's first
      // render differ and React threw the prerendered HTML away (error 418).
      onError={() => {
        if (!IS_PRERENDER) setState("failed");
      }}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
    />
  );
}

function CountryCard({ id, cover }: { id: (typeof ABROAD_COUNTRIES)[number]["id"]; cover?: ShowcaseUniversity }) {
  const country = abroadCountry(id)!;
  const headline = getDestination(id)?.headline;
  return (
    <li className="flex flex-col">
      <Link
        to={country.path}
        aria-label={`Universities in ${country.inSentence}`}
        className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-b from-[#1E2B5C] to-[#141D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/50 focus-visible:ring-offset-2"
      >
        {cover && <Photo u={cover} />}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0E1629]/90 via-[#0E1629]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
          <p className="font-[Poppins] text-[18px] font-semibold leading-tight text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)] md:text-[20px]">{country.short}</p>
          <p className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium text-white/85 transition-colors group-hover:text-white">
            <span className="sm:hidden">Explore</span>
            <span className="hidden sm:inline">Browse universities</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              aria-hidden
            />
          </p>
        </div>
      </Link>
      {headline && <p className="mt-2.5 line-clamp-2 text-[13px] leading-snug text-gray-600">{headline}</p>}
      {cover && <PhotoCredit image={cover.coverImage} className="mt-1 line-clamp-1 text-[10.5px] text-gray-400" />}
    </li>
  );
}

function FeaturedCard({ u }: { u: ShowcaseUniversity }) {
  const country = abroadCountry(u.country);
  return (
    <li className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#E9ECF7]">
        <Photo u={u} />
      </div>
      <h4 className="mt-2.5 line-clamp-2 text-[14px] font-semibold leading-snug text-[#0E1629]">
        <Link
          to={universityPath(u)}
          className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-[#182452] group-hover:underline group-hover:decoration-[#182452]/30 group-hover:underline-offset-4 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-[#182452]/40"
        >
          {u.name}
        </Link>
      </h4>
      <p className="mt-0.5 line-clamp-1 text-[12.5px] text-gray-500">{[u.city, country?.short].filter(Boolean).join(", ")}</p>
      <PhotoCredit image={u.coverImage} className="relative z-10 mt-1 line-clamp-1 text-[10.5px] text-gray-400" />
    </li>
  );
}

export function AbroadUniversitiesShowcase() {
  const { covers, featured } = useAbroadShowcase();
  const shown = featured.slice(0, featured.length - (featured.length % 2));
  return (
    <section id="universities" aria-labelledby="universities-heading" className="scroll-mt-28">
      <h2
        id="universities-heading"
        className="font-[Poppins] text-[21px] font-semibold tracking-[-0.01em] text-[#0E1629] md:text-[25px]"
      >
        Universities we help you apply to
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-gray-600">
        Browse by country, see the study levels and ways in for each university, and apply with a counsellor beside you.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-4" aria-label="Countries">
        {ABROAD_COUNTRIES.map((c) => (
          <CountryCard key={c.id} id={c.id} cover={covers[c.id]} />
        ))}
      </ul>

      {shown.length > 0 && (
        <div className="mt-10">
          <h3 className="font-[Poppins] text-[16px] font-semibold text-[#0E1629]">A few to start with</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-4">
            {shown.map((u) => (
              <FeaturedCard key={`${u.country}/${u.slug}`} u={u} />
            ))}
          </ul>
        </div>
      )}

      <Link
        to={UNIVERSITIES_PATH}
        className="group mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D7DCEA] bg-white px-5 font-[Poppins] text-[14px] font-semibold text-[#0E1629] transition-colors hover:border-[#182452] sm:w-auto"
      >
        See all universities
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
          aria-hidden
        />
      </Link>
    </section>
  );
}
