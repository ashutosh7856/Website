import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Handshake, MapPin } from "lucide-react";
import { initialsOf, lakh, partnerFacts } from "@/lib/partnerFacts";
import { trackEvent } from "@/lib/analytics";
import type { LivePartner } from "@/lib/partnerLinks";
import { PartnerApplyTrigger } from "@/components/mba-public/PartnerApplyDialog";

/**
 * Partner college cards and Apply buttons, shared by the home page and
 * /colleges. Facts come from the partner's verified page (an MBA college or an
 * international campus in India, src/lib/partnerFacts.ts); the partner list is
 * the admin panel's.
 */

/** Card cover gradients, used in turn so neighbouring cards differ. */
const COVERS = [
  "from-[#2F43F2] via-[#4C5CF5] to-[#8B96FF]",
  "from-[#0F766E] via-[#14968A] to-[#5EEAD4]",
  "from-[#6D28D9] via-[#8B5CF6] to-[#C4B5FD]",
  "from-[#C2410C] via-[#EA580C] to-[#FDBA74]",
  "from-[#BE185D] via-[#DB2777] to-[#F9A8D4]",
  "from-[#0369A1] via-[#0EA5E9] to-[#7DD3FC]",
];

export function PartnerApplyButton({
  partner,
  page,
  formId,
  className,
  closedClassName,
  children,
}: {
  partner: LivePartner;
  /** Analytics: where the button is ("home", "colleges"). */
  page: string;
  formId: string;
  className: string;
  closedClassName: string;
  children: React.ReactNode;
}) {
  const card = partnerFacts(partner.slug);
  if (!card) return null;
  const collegePage = card.href;
  const direct = partner.applyLinks.length === 1 ? partner.applyLinks[0] : null;
  const track = (target: "apply_link" | "college_page") => trackEvent("partner_widget_click", { college: partner.slug, page, target });
  if (partner.applyLinks.length > 1 || (!direct && !card.website)) {
    return (
      <Link to={`${collegePage}#apply`} onClick={() => track("college_page")} className={className} aria-label={`Apply now to ${card.shortName}`}>
        {children}
      </Link>
    );
  }
  return (
    <PartnerApplyTrigger
      slug={partner.slug}
      collegeName={card.name}
      programme={direct ? direct.label : "All programmes"}
      target={direct ? { url: direct.url, sponsored: true } : { url: card.website!, sponsored: false }}
      deadline={card.deadline}
      formId={formId}
      className={className}
      closedClassName={closedClassName}
      ariaLabel={`Apply now to ${card.shortName}`}
      onOpen={() => track("apply_link")}
    >
      {children}
    </PartnerApplyTrigger>
  );
}

/**
 * Click anywhere on a college card opens the college's details page. Links
 * and buttons inside the card (Apply now) keep their own action, and clicks
 * in the apply dialog (a portal, outside the card's DOM) are ignored.
 */
export function useOpenCardDetails(href: string, onOpen?: () => void) {
  const navigate = useNavigate();
  return (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as Element;
    if (!e.currentTarget.contains(target)) return;
    if (target.closest("a, button, input, select, textarea, [role=dialog]")) return;
    if (window.getSelection()?.toString()) return;
    onOpen?.();
    navigate(href);
  };
}

/**
 * One partner college: colour cover (or the institute's own photo), logo,
 * verified facts as stat boxes and exam pills, Apply now and View details.
 */
export function PartnerCollegeCard({ partner, index, page, formId }: { partner: LivePartner; index: number; page: string; formId: string }) {
  const card = partnerFacts(partner.slug);
  if (!card) return null;
  const collegePage = card.href;
  const logo = partner.logoUrl ?? card.logo;
  // The college's own logo file (not an admin upload) may be a wide wordmark or white.
  const ownLogo = !partner.logoUrl && !!card.logo;
  const logoTile = `${ownLogo && card.logoWide ? "w-auto min-w-16 max-w-[160px] px-2" : "w-16"} ${ownLogo && card.logoOnDark ? "bg-[#0E1629]" : "bg-white"}`;
  const place = [card.city, card.state].filter(Boolean).join(", ");
  const exams = card.tags.slice(0, 3);
  const mark = initialsOf(card.shortName);
  const track = () => trackEvent("partner_widget_click", { college: partner.slug, page, target: "college_page" });
  const openDetails = useOpenCardDetails(collegePage, track);

  return (
    <div onClick={openDetails} className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[#E3E7F0] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-20px_rgba(14,22,41,0.35)] motion-reduce:hover:translate-y-0">
      {/* Cover: the institute's photo when uploaded, else its colour with large initials. */}
      <div className={`relative h-[96px] shrink-0 overflow-hidden bg-gradient-to-br ${COVERS[index % COVERS.length]}`}>
        {partner.coverUrl ? (
          <img src={partner.coverUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <>
            <div aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:16px_16px]" />
            <span aria-hidden="true" className="absolute -bottom-3 right-3 select-none font-[Poppins] text-[56px] font-extrabold leading-none text-white/20">
              {mark}
            </span>
          </>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 font-[Poppins] text-[11px] font-semibold text-[#0E1629] shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Admissions 2027
        </span>
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 md:px-5 md:pb-5">
        <span className={`-mt-8 flex h-16 items-center justify-center self-start overflow-hidden rounded-2xl border-4 border-white shadow-[0_6px_16px_-6px_rgba(14,22,41,0.35)] ${logoTile}`}>
          {logo ? (
            <img src={logo} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain p-1" />
          ) : (
            <span aria-hidden="true" className="font-[Poppins] text-[14px] font-extrabold tracking-wide text-[#2F43F2]">
              {mark}
            </span>
          )}
        </span>

        <div className="mt-2 flex items-start justify-between gap-2">
          <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629] line-clamp-2">
            <Link to={collegePage} onClick={track} className="hover:text-[#2F43F2]">
              {card.shortName}
            </Link>
          </h3>
          <span title="ProCounsel partner" className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-[Poppins] text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Handshake className="h-3 w-3" aria-hidden="true" />
            Partner
          </span>
        </div>
        {place && (
          <p className="mt-1 inline-flex items-center gap-1 font-[Poppins] text-[12.5px] text-[#6B7280]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {place}
          </p>
        )}

        <dl className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#F5F7FF] px-3 py-2">
            <dt className="font-[Poppins] text-[10.5px] font-medium uppercase tracking-wide text-[#6B7280]">{card.feeLabel}</dt>
            <dd className="mt-0.5 font-[Poppins] text-[15px] font-bold text-[#0E1629]">
              {card.feeText ?? (card.feeValue !== null ? `${lakh(card.feeValue)}${card.kind === "campus" ? "/yr" : ""}` : "See details")}
            </dd>
          </div>
          <div className="rounded-xl bg-[#F5F7FF] px-3 py-2">
            <dt className="font-[Poppins] text-[10.5px] font-medium uppercase tracking-wide text-[#6B7280]">{card.courseLabel}</dt>
            <dd className="mt-0.5 font-[Poppins] text-[15px] font-bold text-[#0E1629]">{card.courseValue}</dd>
          </div>
        </dl>

        {exams.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label={card.kind === "mba" ? "Exams accepted" : "Study levels"}>
            {exams.map((e) => (
              <span key={e} className="rounded-md border border-[#E3E7F0] bg-white px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-[#374151]">
                {e}
              </span>
            ))}
            {card.tags.length > exams.length && (
              <span className="rounded-md bg-[#F5F7FB] px-2 py-0.5 font-[Poppins] text-[11.5px] font-medium text-[#6B7280]">
                +{card.tags.length - exams.length}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto space-y-2 pt-4">
          <PartnerApplyButton
            partner={partner}
            page={page}
            formId={formId}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F43F2] to-[#5B6BFF] px-4 font-[Poppins] text-[14px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(47,67,242,0.7)] transition-all hover:shadow-[0_12px_24px_-8px_rgba(47,67,242,0.85)] hover:brightness-110"
            closedClassName="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-100 px-4 font-[Poppins] text-[14px] font-semibold text-slate-500"
          >
            Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </PartnerApplyButton>
          <Link
            to={collegePage}
            onClick={track}
            className="flex min-h-[36px] items-center justify-center gap-1 font-[Poppins] text-[13px] font-semibold text-[#2F43F2] hover:underline"
            aria-label={`View ${card.shortName}`}
          >
            View details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
