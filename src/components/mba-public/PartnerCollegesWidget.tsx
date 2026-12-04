import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Handshake } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { ALL_COLLEGES, flagship, formatLakh, institutePath } from "@/lib/mbaPublic";
import { usePartnerList } from "@/lib/partnerLinks";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";
import type { MbaCollege } from "@/data/mbaSnapshotTypes";

/**
 * "Applications open" box for content and tool pages (answer key, calculators,
 * guides): ProCounsel's partner colleges, each with a verified one-line fact
 * and an Apply button. Never on the home page or the hub pages.
 *
 * Apply opens a short form (name and mobile; the lead reaches the MBA desk),
 * then the institute's application link if the team has added exactly one, or
 * its official website. With several programme links it goes to the college's
 * page, which lists them. After the deadline: "Applications closed".
 */

const SHOWN_AT_FIRST = 6;

function degreeOf(c: MbaCollege): string {
  const names = c.programs.map((p) => p.name).join(" ");
  if (/\bPGDM\b|Post Graduate Diploma in Management/i.test(names)) return "PGDM";
  if (/\bPGPM\b|Post Graduate Program(me)? in Management/i.test(names)) return "PGPM";
  if (/\bMBA\b|Master of Business Administration/i.test(names)) return "MBA";
  if (/\bPG (Diploma|Certificate)\b|\bPGD\b/i.test(names)) return "PG Diploma";
  return "MBA";
}

const WIDGET_APPLY_CLASS =
  "inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#2F43F2] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2335d0]";

/** "PGDM · ₹9.72 lakh · Accepts CAT": only figures from the college's verified data. */
function factLine(c: MbaCollege): string {
  const main = flagship(c);
  return [
    degreeOf(c),
    main?.feeTotal ? formatLakh(main.feeTotal) : null,
    c.acceptedExams.includes("cat") ? "Accepts CAT" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function initials(shortName: string): string {
  const caps = shortName.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  if (caps) return caps;
  return shortName
    .replace(/[^A-Za-z ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export default function PartnerCollegesWidget({ page }: { page: string }) {
  const partners = usePartnerList();
  const [showAll, setShowAll] = useState(false);
  const rows = partners
    .map((p) => ({ partner: p, college: ALL_COLLEGES.find((c) => c.slug === p.slug) }))
    .filter((r): r is { partner: (typeof partners)[number]; college: MbaCollege } => !!r.college)
    .sort(
      (a, b) =>
        Number(a.partner.applyLinks.length === 0) - Number(b.partner.applyLinks.length === 0) ||
        a.college.shortName.localeCompare(b.college.shortName),
    );
  if (!rows.length) return null;
  const shown = showAll ? rows : rows.slice(0, SHOWN_AT_FIRST);

  return (
    <section
      aria-labelledby={`partner-widget-${page}`}
      className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-[#F5F7FF] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Handshake className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 id={`partner-widget-${page}`} className="font-[Poppins] text-[18px] font-semibold leading-snug text-[#0E1629]">
            Applications are open at ProCounsel partner colleges
          </h2>
          <p className="mt-1 text-[13.5px] leading-6 text-slate-600">
            Fees from each college&rsquo;s own documents. A ProCounsel counsellor can help you apply, free.
          </p>
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        {shown.map(({ partner, college }) => {
          const direct = partner.applyLinks.length === 1 ? partner.applyLinks[0] : null;
          const place = college.city && !college.shortName.includes(college.city) ? college.city : null;
          return (
            <li key={college.slug} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
              <Link
                to={institutePath(college.slug)}
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white"
                aria-hidden
                tabIndex={-1}
              >
                {partner.logoUrl ? (
                  <img src={partner.logoUrl} alt="" className="h-full w-full object-contain p-1" width={88} height={88} loading="lazy" />
                ) : (
                  <span className="font-[Poppins] text-[12px] font-bold text-[#2F43F2]">{initials(college.shortName)}</span>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={institutePath(college.slug)}
                  onClick={() => trackEvent("partner_widget_click", { college: college.slug, page, target: "college_page" })}
                  className="block font-[Poppins] text-[14px] font-semibold leading-snug text-[#0E1629] hover:text-[#2F43F2]"
                >
                  {college.shortName}
                  {place ? <span className="font-normal text-slate-500">, {place}</span> : null}
                </Link>
                <p className="mt-0.5 text-[12px] leading-5 text-slate-500">{factLine(college)}</p>
              </div>
              {partner.applyLinks.length > 1 || (!direct && !college.website) ? (
                <Link
                  to={`${institutePath(college.slug)}#apply`}
                  onClick={() => trackEvent("partner_widget_click", { college: college.slug, page, target: "college_page" })}
                  className={WIDGET_APPLY_CLASS}
                  aria-label={`Apply to ${college.shortName}`}
                >
                  Apply
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </Link>
              ) : (
                <PartnerApplyTrigger
                  slug={college.slug}
                  collegeName={college.name}
                  programme={direct ? direct.label : "All programmes"}
                  target={direct ? { url: direct.url, sponsored: true } : { url: college.website!, sponsored: false }}
                  deadline={college.keyDates?.applicationDeadline ?? null}
                  formId={`partner_widget_${page}`}
                  className={WIDGET_APPLY_CLASS}
                  closedClassName="inline-flex shrink-0 items-center rounded-lg bg-slate-100 px-3 py-1.5 text-[12px] font-semibold text-slate-500"
                  ariaLabel={`Apply to ${college.shortName}`}
                  onOpen={() => trackEvent("partner_widget_click", { college: college.slug, page, target: "apply_link" })}
                >
                  Apply
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </PartnerApplyTrigger>
              )}
            </li>
          );
        })}
      </ul>

      {rows.length > SHOWN_AT_FIRST && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-4 text-[13.5px] font-semibold text-[#2F43F2] hover:underline"
        >
          {showAll ? "Show fewer colleges" : `Show all ${rows.length} partner colleges`}
        </button>
      )}
    </section>
  );
}
