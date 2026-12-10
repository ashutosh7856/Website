import { homeFaqs } from "@/components/SEO/homeSeoContent";
import { EXAM_KEYS, EXAM_TOOLS } from "@/data/homeExams";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * Structured data for the home page, built from the same data the page shows,
 * so the JSON-LD can never describe something a visitor cannot see.
 */

/** FAQPage from the visible home FAQ list. */
export function homeFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** The free tools on the home page, as an ItemList (same-site, public pages only). */
export function freeToolsSchema() {
  const seen = new Set<string>();
  const tools = EXAM_KEYS.flatMap((k) => EXAM_TOOLS[k]).filter((t) => {
    if (!t.free || t.mbaApp || seen.has(t.to)) return false;
    seen.add(t.to);
    return true;
  });
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Free admission tools on ProCounsel",
    description: "Free college predictors, rank predictors, cut-offs and exam guides for MBA (CAT), NEET and JEE students.",
    itemListElement: tools.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.label,
      description: t.desc,
      url: absoluteUrl(t.to),
    })),
  };
}
