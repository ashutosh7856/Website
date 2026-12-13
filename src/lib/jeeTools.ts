import type { JeeToolCopy } from "@/content/jeePredictors";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

/** Data and helpers for the JEE Main tools (components in src/components/jee/JeeUi.tsx). */

export interface JeeCrumb {
  name: string;
  to?: string;
}

export function jeeCrumbs(name: string): JeeCrumb[] {
  return [{ name: "Home", to: "/" }, { name: "Predictors", to: "/predictors" }, { name }];
}

export type ChanceTier = "safe" | "moderate" | "reach";

/** The API's chance text ("High", "Very high", "Moderate", "Medium", "Low") as a band. */
export function chanceTier(chance: string | null | undefined): ChanceTier | null {
  const c = (chance ?? "").toLowerCase();
  if (c.includes("high")) return "safe";
  if (c.includes("moderate") || c.includes("medium")) return "moderate";
  if (c.includes("low")) return "reach";
  return null;
}

/** Every JEE page on the site, so each one links to the rest. */
export const JEE_PAGES: { label: string; to: string; detail: string }[] = [
  { label: "JEE Main rank predictor", to: "/jee-rank-predictor", detail: "Your expected rank from your marks" },
  { label: "JEE Main college predictor", to: "/jee-college-predictor", detail: "NITs for your rank" },
  { label: "JEE Main marks vs percentile", to: "/jee-main-marks-vs-percentile", detail: "Percentile and rank for your marks" },
  { label: "JEE Main score calculator", to: "/jee-main-score-calculator", detail: "Marks, percentile and rank from your answers" },
  { label: "JEE Main shift-wise percentile predictor", to: "/jee-main-shift-wise-percentile-predictor", detail: "Percentile for your marks in your own shift" },
  { label: "JEE Main 2027 admit card", to: "/jee-main-2027-admit-card", detail: "City slip and admit card dates, what to carry" },
  { label: "JEE Main 2027 answer key", to: "/jee-main-2027-answer-key", detail: "Session 1 shift-wise key and objections" },
  { label: "JEE Main exam guide", to: "/exams/jee-main", detail: "Pattern, eligibility and colleges" },
  { label: "JEE Advanced exam guide", to: "/exams/jee-advanced", detail: "The IIT entrance test" },
  { label: "JEE counselling", to: "/jee-counselling", detail: "JoSAA, state rounds and choice filling" },
  { label: "Engineering counselling", to: "/engineering-counselling", detail: "Free help choosing a college and branch" },
];

/* ------------------------------------------------------------- schema */

/** WebApplication + BreadcrumbList + FAQPage (the FAQs are rendered on the page). */
export function jeeToolJsonLd(copy: JeeToolCopy) {
  const url = absoluteUrl(copy.path);
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: `ProCounsel ${copy.name}`,
      description: copy.description,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Predictors", item: absoluteUrl("/predictors") },
        { "@type": "ListItem", position: 3, name: copy.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: copy.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}
