import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { ABROAD_COUNTRIES, UNIVERSITIES_PATH } from "@/lib/abroadCountries";

/**
 * The Study Abroad menu in the site header: universities by country, and the
 * two planning pages. Desktop shows it as a panel under the tab (hover, or the
 * chevron button for keyboard and touch); phones open it as a bottom sheet from
 * the tab row. The desktop panel stays in the DOM while closed (visibility
 * hidden), so crawlers see the university links from every page.
 */

const ABROAD_MENU = {
  universities: [
    ...ABROAD_COUNTRIES.map((c) => ({ to: c.path, label: c.name })),
    { to: UNIVERSITIES_PATH, label: "All universities" },
  ],
  plan: [
    { to: "/study-abroad", label: "Study abroad counselling", hint: "A free first session, 1:1" },
    { to: "/study-abroad/university-predictor", label: "University predictor", hint: "See where your profile fits" },
  ],
};

const COLUMN_LABEL = "px-3 font-[Poppins] text-[12.5px] font-medium text-gray-500";

export function StudyAbroadPanel({ id, open, onNavigate }: { id: string; open: boolean; onNavigate: () => void }) {
  return (
    <div
      id={id}
      data-abroad-panel={open ? "open" : "closed"}
      className={`absolute left-1/2 top-full z-[60] -translate-x-1/2 pt-2 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
        open ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-1 opacity-0"
      }`}
    >
      <div className="grid w-[520px] grid-cols-[1fr_1.15fr] gap-2 rounded-2xl border border-[#E3E7F0] bg-white p-3 shadow-[0_18px_44px_-18px_rgba(14,22,41,0.35)]">
        <div>
          <p className={`${COLUMN_LABEL} pb-1 pt-2`}>Universities</p>
          <ul>
            {ABROAD_MENU.universities.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={onNavigate}
                  className="flex min-h-10 items-center rounded-lg px-3 font-[Poppins] text-[14px] font-medium text-[#0E1629] transition-colors hover:bg-[#F3F5FB] focus-visible:bg-[#F3F5FB] focus-visible:outline-none"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-[#F6F8FE] p-1">
          <p className={`${COLUMN_LABEL} pb-1 pt-2`}>Plan your move</p>
          <ul>
            {ABROAD_MENU.plan.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={onNavigate}
                  className="group block rounded-lg px-3 py-2.5 transition-colors hover:bg-white focus-visible:bg-white focus-visible:outline-none"
                >
                  <span className="flex items-center gap-1.5 font-[Poppins] text-[14px] font-semibold text-[#182452]">
                    {l.label}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-0.5 block text-[12.5px] text-gray-500">{l.hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Phones: the same menu as a bottom sheet. */
export function StudyAbroadSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[9998] md:hidden">
      <button type="button" aria-label="Close menu" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-[#0E1629]/40" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Study abroad"
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_32px_-12px_rgba(14,22,41,0.35)]"
      >
        <div aria-hidden className="mx-auto mb-2 h-1 w-10 rounded-full bg-gray-200" />
        <div className="flex items-center justify-between">
          <p className="font-[Poppins] text-[17px] font-semibold text-[#0E1629]">Study abroad</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <ul className="mt-1 space-y-1">
          {ABROAD_MENU.plan.map((l) => (
            <li key={l.to}>
              <Link to={l.to} onClick={onClose} className="flex min-h-14 flex-col justify-center rounded-xl bg-[#F6F8FE] px-4 py-2.5">
                <span className="font-[Poppins] text-[15px] font-semibold text-[#182452]">{l.label}</span>
                <span className="text-[13px] text-gray-500">{l.hint}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-5 px-1 font-[Poppins] text-[13px] font-medium text-gray-500">Universities</p>
        <ul className="mt-1 divide-y divide-[#EEF0F5]">
          {ABROAD_MENU.universities.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                onClick={onClose}
                className="flex min-h-12 items-center justify-between px-1 font-[Poppins] text-[15px] font-medium text-[#0E1629]"
              >
                {l.label}
                <ArrowRight className="h-4 w-4 text-gray-400" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
