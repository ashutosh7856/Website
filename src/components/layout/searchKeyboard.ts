import type { KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useSearchStore } from "@/store/SearchStore";
import { trackEvent } from "@/lib/analytics";

/** Searches that each lead to a real page (checked in src/test/siteSearch.test.ts). */
export const POPULAR_SEARCHES = ["CAT", "JEE Main", "NEET", "MHT-CET", "MBA colleges in Pune", "MBA fees", "NEET cut-offs", "IIM cut-offs"];

/** Arrow keys, Enter and Escape for a search input that shows <SearchResults />. */
export function useSearchKeyboard(onDone?: () => void) {
  const navigate = useNavigate();
  return (e: KeyboardEvent<HTMLInputElement>) => {
    const { results, activeIndex, moveActive, query } = useSearchStore.getState();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveActive(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter") {
      // Enter opens the highlighted result, or the best match.
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (!target) return;
      e.preventDefault();
      trackEvent("site_search", { action: "open", query, category: target.type, url: target.url, position: Math.max(activeIndex, 0) });
      navigate(target.url);
      onDone?.();
    } else if (e.key === "Escape") {
      onDone?.();
    }
  };
}
