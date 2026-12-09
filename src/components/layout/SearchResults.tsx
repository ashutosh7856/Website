import { useEffect, useId, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, ClipboardList, FileText, GraduationCap, Loader2, Search, Users } from "lucide-react";
import { useSearchStore, type SearchCategory, type SearchResult } from "@/store/SearchStore";
import { trackEvent } from "@/lib/analytics";
import { POPULAR_SEARCHES } from "./searchKeyboard";

/**
 * The results panel of the site search (header, mobile header and home hero):
 * colleges, exams, courses and admission pages from the site index, then
 * counsellors from the API. Shows popular searches before typing and
 * suggestions when nothing matches.
 */

const CATEGORY: Record<SearchCategory, { label: string; icon: typeof Building2; color: string }> = {
  college: { label: "Colleges", icon: Building2, color: "text-indigo-600 bg-indigo-50" },
  exam: { label: "Exams", icon: ClipboardList, color: "text-sky-700 bg-sky-50" },
  course: { label: "Courses", icon: GraduationCap, color: "text-emerald-700 bg-emerald-50" },
  admission: { label: "Admissions", icon: FileText, color: "text-amber-700 bg-amber-50" },
  counsellor: { label: "Counsellors", icon: Users, color: "text-orange-600 bg-orange-50" },
};

/** "See all" for a group whose matches don't all fit. */
function seeAllUrl(category: SearchCategory, query: string): string | null {
  if (category === "college") return `/colleges?q=${encodeURIComponent(query.trim())}`;
  if (category === "counsellor") return "/counsellor-listing";
  return null;
}

interface SearchResultsProps {
  onResultClick?: () => void;
}

export function SearchResults({ onResultClick }: SearchResultsProps) {
  const { groups, results, isSearching, isLoadingCounsellors, query, setQuery, activeIndex, setActiveIndex } = useSearchStore();
  const navigate = useNavigate();
  const idPrefix = useId();
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the keyboard-highlighted row in view.
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current?.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const open = (result: SearchResult, position: number) => {
    trackEvent("site_search", { action: "open", query, category: result.type, url: result.url, position });
    navigate(result.url);
    onResultClick?.();
  };

  const pick = (text: string) => {
    trackEvent("site_search", { action: "popular", query: text });
    setQuery(text);
  };

  const chips = (
    <div className="flex flex-wrap gap-2">
      {POPULAR_SEARCHES.map((text) => (
        <button
          key={text}
          type="button"
          onClick={() => pick(text)}
          className="inline-flex min-h-[36px] items-center rounded-full border border-gray-200 bg-white px-3 text-[13px] text-gray-700 hover:border-[#2F43F2] hover:text-[#2F43F2] cursor-pointer transition-colors"
        >
          {text}
        </button>
      ))}
    </div>
  );

  if (!query.trim()) {
    return (
      <div className="p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Popular searches</p>
        {chips}
        <p className="mt-4 text-xs text-gray-500">Search colleges, exams, courses, cut-offs, fees and counsellors.</p>
      </div>
    );
  }

  if (isSearching && !results.length) {
    return (
      <div className="p-8 text-center" role="status">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#FF660F]" aria-hidden="true" />
        <p className="text-sm text-gray-500">Searching…</p>
      </div>
    );
  }

  if (!results.length) {
    if (isLoadingCounsellors) {
      return (
        <div className="p-8 text-center" role="status">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#FF660F]" aria-hidden="true" />
          <p className="text-sm text-gray-500">Searching…</p>
        </div>
      );
    }
    return (
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 break-words">No results for “{query.trim()}”</p>
            <p className="mt-0.5 text-xs text-gray-500">Check the spelling, use fewer words, or try one of these:</p>
          </div>
        </div>
        <div className="mt-3">{chips}</div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link to="/colleges" onClick={onResultClick} className="inline-flex items-center gap-1 font-medium text-[#2F43F2] hover:underline">
            Browse all colleges <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link to="/counselling" onClick={onResultClick} className="inline-flex items-center gap-1 font-medium text-[#2F43F2] hover:underline">
            Ask a counsellor <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  let position = -1;
  return (
    <div ref={listRef} role="listbox" aria-label="Search results" className="max-h-[min(70vh,28rem)] overflow-y-auto overscroll-contain py-1">
      {groups.map((group) => {
        const meta = CATEGORY[group.category];
        const Icon = meta.icon;
        const more = group.total > group.results.length ? seeAllUrl(group.category, query) : null;
        return (
          <div key={group.category} role="group" aria-labelledby={`${idPrefix}-${group.category}`} className="px-2 py-1.5">
            <div className="flex items-center justify-between px-2 pb-1">
              <h3 id={`${idPrefix}-${group.category}`} className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                {meta.label}
              </h3>
              {more && (
                <Link
                  to={more}
                  onClick={() => {
                    trackEvent("site_search", { action: "see_all", query, category: group.category, url: more });
                    onResultClick?.();
                  }}
                  className="text-xs font-medium text-[#2F43F2] hover:underline"
                >
                  See all {group.total}
                </Link>
              )}
            </div>
            {group.results.map((result) => {
              position += 1;
              const index = position;
              const active = index === activeIndex;
              return (
                <button
                  key={result.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-index={index}
                  onClick={() => open(result, index)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left cursor-pointer transition-colors ${active ? "bg-[#EEF0FE]" : "hover:bg-gray-50"}`}
                >
                  <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg ${meta.color}`}>
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    {result.imageUrl && (
                      <img
                        loading="lazy"
                        decoding="async"
                        src={result.imageUrl}
                        alt=""
                        className={`absolute inset-0 h-full w-full bg-white ${result.type === "counsellor" ? "object-cover" : "object-contain p-0.5"}`}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[14px] font-medium ${active ? "text-[#2F43F2]" : "text-gray-900 group-hover:text-[#2F43F2]"}`}>{result.name}</span>
                    {result.subtitle && <span className="block truncate text-[12.5px] text-gray-500">{result.subtitle}</span>}
                  </span>
                  <ArrowRight className={`h-4 w-4 shrink-0 text-gray-300 ${active ? "text-[#2F43F2]" : "group-hover:text-gray-400"}`} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        );
      })}
      {isLoadingCounsellors && (
        <p className="flex items-center gap-2 px-4 py-2 text-xs text-gray-500" role="status">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Looking for counsellors…
        </p>
      )}
    </div>
  );
}
