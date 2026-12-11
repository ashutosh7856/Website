import { Link } from "react-router-dom";
import { ArrowRight, Building2, ExternalLink, Scale, Stethoscope } from "lucide-react";
import type { CityColleges } from "@/lib/cityColleges";
import type { CounsellingCity } from "@/lib/counsellingCities";
import { CLAT_CUTOFF_PATH } from "@/lib/lawCollegeRoutes.mjs";
import { indiaCampusPath } from "@/lib/indiaCampusRoutes.mjs";
import { rupees } from "@/lib/partnerFacts";

/**
 * The local part of a /counselling/<city> page: the colleges we have verified
 * pages for in the city (or its state), the state's NEET counselling authority
 * and MBBS seats, and the NLUs there with their CLAT 2026 closing rank. All of
 * it comes from data the rest of the site already shows and sources.
 */
export default function CityLocalColleges({ city, data }: { city: CounsellingCity; data: CityColleges }) {
  const { byStream, campuses, medical, nlus, mbaCityPage, stateCounselling, scope } = data;
  const where = scope === "city" ? city.city : city.state;

  return (
    <section aria-labelledby="local-heading" className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-8">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <h2 id="local-heading" className="font-bold text-[20px] md:text-[24px] text-[#0E1629]">
          Colleges and admissions in {city.city}
        </h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          What students from {city.city} most often ask us about: colleges with a verified ProCounsel page in {where}, how NEET state
          counselling works in {city.state}, and the National Law Universities nearby.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {byStream.map((g) => (
            <div key={g.stream}>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#0E1629]">
                <Building2 className="h-4 w-4 text-[#2F43F2]" aria-hidden="true" />
                {g.label} colleges in {where}
              </h3>
              <ul className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {g.colleges.map((c) => (
                  <li key={c.key}>
                    <Link to={c.href} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-[#F6F8FE]">
                      <span className="min-w-0">
                        <span className="block font-medium text-[#0E1629]">{c.shortName}</span>
                        <span className="block text-xs text-gray-500">
                          {[c.degree, c.city && c.city !== city.city ? c.city : null, c.fee ? `${rupees(c.fee)} total fee` : null].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              {g.stream === "mba" && mbaCityPage && (
                <Link to={mbaCityPage} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#2F43F2] hover:underline">
                  All MBA colleges in {city.city} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}

          {campuses.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#0E1629]">
                <Building2 className="h-4 w-4 text-[#2F43F2]" aria-hidden="true" />
                International university campuses in {city.city}
              </h3>
              <ul className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {campuses.map((c) => (
                  <li key={c.slug}>
                    <Link to={indiaCampusPath(c.slug)} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium text-[#0E1629] hover:bg-[#F6F8FE]">
                      {c.shortName}
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(medical.summary || medical.authority) && (
            <div>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#0E1629]">
                <Stethoscope className="h-4 w-4 text-[#2F43F2]" aria-hidden="true" />
                NEET UG counselling in {city.state}
              </h3>
              <div className="mt-2 rounded-xl border border-gray-100 px-3 py-3 text-sm leading-relaxed text-gray-700">
                {medical.summary && (
                  <p>
                    {city.state} has {medical.summary.count.toLocaleString("en-IN")} MBBS {medical.summary.count === 1 ? "college" : "colleges"} with{" "}
                    {medical.summary.totalSeats.toLocaleString("en-IN")} seats in our NEET directory.
                  </p>
                )}
                {medical.authority && (
                  <p className="mt-1.5">
                    State-quota seats are allotted by {medical.authority.authority}
                    {"; "}
                    <a href={medical.authority.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-[#2F43F2] hover:underline">
                      official counselling site <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    . All India Quota seats are allotted by the MCC.
                  </p>
                )}
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <Link to="/mbbs-colleges" className="font-semibold text-[#2F43F2] hover:underline">MBBS colleges by state</Link>
                  <Link to="/neet-counselling" className="font-semibold text-[#2F43F2] hover:underline">NEET counselling authorities</Link>
                </p>
              </div>
            </div>
          )}

          {nlus.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#0E1629]">
                <Scale className="h-4 w-4 text-[#2F43F2]" aria-hidden="true" />
                National Law Universities in {city.state}
              </h3>
              <ul className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {nlus.map((n) => (
                  <li key={n.id}>
                    <Link to={`${CLAT_CUTOFF_PATH}#${n.id}`} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-[#F6F8FE]">
                      <span className="min-w-0">
                        <span className="block font-medium text-[#0E1629]">
                          {n.nlu}
                          {n.course ? `, ${n.course}` : ""}
                        </span>
                        <span className="block text-xs text-gray-500">
                          CLAT 2026 General closing rank (final list): {n.generalFinal?.toLocaleString("en-IN") ?? "–"}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2F43F2]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {stateCounselling && (
          <Link to={stateCounselling.to} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F43F2] hover:underline">
            {stateCounselling.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
