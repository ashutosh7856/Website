import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { DUBAI_CAMPUSES, type DubaiCampus } from "@/data/dubaiCampuses";
import { DUBAI_CAMPUSES_PATH, dubaiCampusPath } from "@/lib/dubaiCampusRoutes.mjs";
import { usePartnerList, type LivePartner } from "@/lib/partnerLinks";
import { initialsOf, isDubaiPartner, partnerFacts, sortPartners } from "@/lib/partnerFacts";
import { trackEvent } from "@/lib/analytics";
import { PartnerApplyButton } from "@/components/colleges/PartnerCollegeCard";

/**
 * Partner colleges for content and tool pages (blogs, exam guides, MBA pages,
 * calculators): ProCounsel's Dubai campuses as large cards first, then a row
 * of the other partner colleges. `dubaiOnly` leaves the row out, for pages
 * that already list the other partners. Facts come from the verified pages.
 */

const APPLY =
  "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#2F43F2] px-4 font-[Poppins] text-[14px] font-semibold text-white transition-colors hover:bg-[#2335d0]";
const CLOSED = "inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-100 px-4 font-[Poppins] text-[14px] font-semibold text-slate-500";
const OTHERS_SHOWN = 8;

export function DubaiCampusCard({ campus, partner, page }: { campus: DubaiCampus; partner: LivePartner | undefined; page: string }) {
  const href = dubaiCampusPath(campus.slug);
  const cover = partner?.coverUrl ?? campus.cover;
  const track = () => trackEvent("partner_widget_click", { college: campus.slug, page, target: "college_page" });
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#E3E7F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_18px_40px_-20px_rgba(14,22,41,0.35)] sm:flex-row">
      <Link to={href} onClick={track} tabIndex={-1} aria-hidden="true" className="relative block h-36 shrink-0 overflow-hidden bg-[#0E1629] sm:h-auto sm:w-[42%]">
        {cover && <img src={cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 font-[Poppins] text-[11.5px] font-semibold text-[#0E1629]">
          <MapPin className="h-3 w-3" aria-hidden="true" /> Dubai
        </span>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <span className="flex h-11 w-[120px] items-center justify-start">
          {campus.logo ? (
            <img src={partner?.logoUrl ?? campus.logo} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
          ) : null}
        </span>
        <h3 className="mt-3 font-[Poppins] text-[17px] font-semibold leading-snug text-[#0E1629]">
          <Link to={href} onClick={track} className="hover:text-[#2F43F2]">
            {campus.shortName}
          </Link>
        </h3>
        <p className="mt-1 font-[Poppins] text-[13.5px] leading-relaxed text-gray-600">{campus.pitch}</p>
        <p className="mt-3 font-[Poppins] text-[13px] text-gray-500">
          {campus.courses.join(", ")}
          {campus.feeFrom && (
            <>
              <span className="mx-1.5" aria-hidden="true">|</span>
              Fees from <span className="font-semibold text-[#0E1629]">{campus.feeFrom}</span> a year
            </>
          )}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {partner ? (
            <PartnerApplyButton partner={partner} page={page} formId={`dubai_promo_${page}`} className={APPLY} closedClassName={CLOSED}>
              Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </PartnerApplyButton>
          ) : null}
          <Link to={href} onClick={track} className="inline-flex min-h-[44px] items-center gap-1 px-2 font-[Poppins] text-[14px] font-semibold text-[#2F43F2] hover:underline">
            Courses and fees
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function DubaiPartnerPromo({ page, dubaiOnly = false, className = "" }: { page: string; dubaiOnly?: boolean; className?: string }) {
  const list = usePartnerList();
  const bySlug = useMemo(() => new Map(list.map((p) => [p.slug, p])), [list]);
  const others = useMemo(() => sortPartners(list).filter((p) => !isDubaiPartner(p.slug)), [list]);

  return (
    <section aria-labelledby={`partner-promo-${page}`} className={`border-t border-[#E3E7F0] bg-[#F6F8FE] ${className}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id={`partner-promo-${page}`} className="font-[Poppins] text-[22px] font-semibold leading-tight text-[#0E1629] md:text-[26px]">
              Study in Dubai with ProCounsel
            </h2>
            <p className="mt-1.5 max-w-2xl font-[Poppins] text-[14.5px] leading-relaxed text-gray-600">
              Admissions are open at our partner campuses in Dubai. We help you choose a course and apply, free.
            </p>
          </div>
          <Link to={DUBAI_CAMPUSES_PATH} className="inline-flex min-h-[44px] items-center gap-1 font-[Poppins] text-[14px] font-semibold text-[#2F43F2] hover:underline">
            Colleges in Dubai <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {DUBAI_CAMPUSES.map((c) => (
            <DubaiCampusCard key={c.slug} campus={c} partner={bySlug.get(c.slug)} page={page} />
          ))}
        </div>

        {!dubaiOnly && others.length > 0 && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[Poppins] text-[16px] font-semibold text-[#0E1629]">More partner colleges</h3>
              <Link to="/colleges" className="inline-flex min-h-[44px] items-center gap-1 font-[Poppins] text-[13.5px] font-semibold text-[#2F43F2] hover:underline">
                See all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {others.slice(0, OTHERS_SHOWN).map((p) => {
                const f = partnerFacts(p.slug)!;
                const logo = p.logoUrl ?? f.logo;
                return (
                  <li key={p.slug}>
                    <Link
                      to={f.href}
                      onClick={() => trackEvent("partner_widget_click", { college: p.slug, page, target: "college_page" })}
                      className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[#E3E7F0] bg-white p-2 transition-colors hover:border-[#C9D0FA]"
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EEF1F6] ${!p.logoUrl && f.logoOnDark ? "bg-[#0E1629]" : "bg-white"}`}>
                        {logo ? (
                          <img src={logo} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain p-1" />
                        ) : (
                          <span aria-hidden="true" className="font-[Poppins] text-[11px] font-bold text-[#2F43F2]">{initialsOf(f.shortName)}</span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-[Poppins] text-[13.5px] font-medium text-[#0E1629]">{f.shortName}</span>
                        <span className="block truncate font-[Poppins] text-[12px] text-gray-500">{[f.city, f.kind === "mba" ? f.courseValue : null].filter(Boolean).join(", ")}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
