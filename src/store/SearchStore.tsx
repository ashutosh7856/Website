import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { academicApi } from "@/api/academic";
import type { AllCounselor } from "@/types/academic";
import type { DirectorySource } from "@/lib/collegeDirectory";
import { matchesSearch } from "@/lib/searchMatch";
import { encodeCounselorId } from "@/lib/counselorId";

export type SearchCategory = "college" | "exam" | "course" | "admission" | "counsellor";

export interface SearchResult {
  id: string;
  name: string;
  type: SearchCategory;
  subtitle?: string;
  imageUrl?: string;
  description?: string;
  url: string;
}

export interface SearchGroup {
  category: SearchCategory;
  results: SearchResult[];
  /** Matches in the category; results holds the first few. */
  total: number;
}

type SearchState = {
  query: string;
  /** Every shown result, in display order (keyboard navigation walks this). */
  results: SearchResult[];
  groups: SearchGroup[];
  /** True until the first (local) results of the current query are ready. */
  isSearching: boolean;
  /** Counsellors come from the API, after the pages and colleges. */
  isLoadingCounsellors: boolean;
  isSearchOpen: boolean;
  /** Index into results of the keyboard-highlighted row, -1 for none. */
  activeIndex: number;

  setQuery: (query: string) => void;
  performSearch: (query: string) => Promise<void>;
  setSearchOpen: (open: boolean) => void;
  setActiveIndex: (index: number) => void;
  /** Arrow keys: move the highlight, wrapping at both ends. */
  moveActive: (delta: number) => void;
  clearResults: () => void;
};

const COUNSELLOR_LIMIT = 4;
let searchSeq = 0;

// The live college list (the same one /colleges shows), fetched once per visit.
// Until it arrives the index uses the copy bundled at build time.
let liveColleges: DirectorySource[] | null = null;
let liveCollegesRequested = false;
function requestLiveColleges() {
  if (liveCollegesRequested) return;
  liveCollegesRequested = true;
  academicApi
    .getColleges()
    .then((list) => {
      if (Array.isArray(list) && list.length) liveColleges = list as unknown as DirectorySource[];
    })
    .catch(() => {});
}

function flatten(groups: SearchGroup[]): SearchResult[] {
  return groups.flatMap((g) => g.results);
}

async function counsellorGroup(query: string): Promise<SearchGroup | null> {
  try {
    const res = await academicApi.searchAllLoggedOutCounsellors({ search: query });
    const list: AllCounselor[] = Array.isArray(res?.counsellors) ? res.counsellors : [];
    const results: SearchResult[] = list
      .map((c) => ({
        id: c.counsellorId,
        name: `${c.firstName} ${c.lastName}`.trim(),
        type: "counsellor" as const,
        subtitle: [c.city, c.languagesKnow?.join(", ")].filter(Boolean).join(" • "),
        imageUrl: c.photoUrlSmall || undefined,
        url: `/counsellor/${encodeCounselorId(c.counsellorId)}`,
      }))
      // Counsellor ids are phone numbers, so they are never matched on.
      .filter((r) => r.name && matchesSearch(query, { name: r.name, subtitle: r.subtitle }));
    if (!results.length) return null;
    return { category: "counsellor", results: results.slice(0, COUNSELLOR_LIMIT), total: results.length };
  } catch (err) {
    console.error("Counsellor search failed", err);
    return null;
  }
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      query: "",
      results: [],
      groups: [],
      isSearching: false,
      isLoadingCounsellors: false,
      isSearchOpen: false,
      activeIndex: -1,

      setQuery: (query: string) => set({ query }),

      performSearch: async (query: string) => {
        const seq = ++searchSeq;
        if (!query.trim()) {
          set({ results: [], groups: [], isSearching: false, isLoadingCounsellors: false, activeIndex: -1 });
          return;
        }
        set({ isSearching: true, isLoadingCounsellors: true, query });
        requestLiveColleges();
        const counsellors = counsellorGroup(query);

        // Pages and colleges are searched in the browser; the index is loaded on
        // the first search only (it is too big for every page's bundle).
        let groups: SearchGroup[] = [];
        try {
          const { searchSite, siteIndex } = await import("@/lib/siteSearch");
          groups = searchSite(query, siteIndex(liveColleges)).map((g) => ({
            category: g.category,
            total: g.total,
            results: g.hits.map((h) => ({
              id: `${h.category}:${h.url}`,
              name: h.title,
              type: h.category,
              subtitle: h.subtitle,
              imageUrl: h.logo || undefined,
              url: h.url,
            })),
          }));
        } catch (err) {
          console.error("Site search failed", err);
        }
        if (seq !== searchSeq) return;
        set({ groups, results: flatten(groups), isSearching: false, activeIndex: -1 });

        const people = await counsellors;
        if (seq !== searchSeq) return;
        const withPeople = people ? [...get().groups, people] : get().groups;
        set({ groups: withPeople, results: flatten(withPeople), isLoadingCounsellors: false });
      },

      setSearchOpen: (open: boolean) => set({ isSearchOpen: open }),

      setActiveIndex: (index: number) => set({ activeIndex: index }),

      moveActive: (delta: number) => {
        const { results, activeIndex } = get();
        if (!results.length) return;
        const next = activeIndex < 0 ? (delta > 0 ? 0 : results.length - 1) : (activeIndex + delta + results.length) % results.length;
        set({ activeIndex: next });
      },

      clearResults: () => {
        searchSeq++;
        set({ results: [], groups: [], query: "", isSearching: false, isLoadingCounsellors: false, activeIndex: -1 });
      },
    }),
    {
      name: "search-store",
      storage: createJSONStorage(() => localStorage),
      partialize: () => ({}),
    },
  ),
);
