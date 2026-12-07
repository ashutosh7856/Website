import { absoluteUrl } from "@/lib/siteUrl.mjs";

/**
 * ProCounsel as ONE entity, defined here and nowhere else.
 *
 * Every other schema points at it by @id (`ORGANIZATION_REF`) instead of
 * re-describing it; PageSEO appends the full node to any page whose JSON-LD
 * references the @id, so the reference always resolves on the same page.
 *
 * Facts only, each one shown on the live site:
 * - legal name and office address: the "Our Office" card on /contact/
 * - phone numbers and email: /contact/ (Call Us, Email Us)
 * - sameAs: the social profiles linked from /contact/ and the site footer
 * No founding date (the site never states one) and no superlatives.
 */

export const ORGANIZATION_ID = "https://procounsel.co.in/#organization";
export const WEBSITE_ID = "https://procounsel.co.in/#website";

/** Use wherever ProCounsel is the publisher, author, provider or organiser. */
export const ORGANIZATION_REF = Object.freeze({ "@id": ORGANIZATION_ID });

export const ORGANIZATION_LOGO = absoluteUrl("/logo.png");

export const ORGANIZATION_SAME_AS = [
  "https://www.linkedin.com/company/procounsel-by-catalystai/",
  "https://www.instagram.com/procounsel.co.in/",
  "https://www.facebook.com/share/17GiZ34K46/",
  "https://x.com/procounsel2025",
];

export const ORGANIZATION_DESCRIPTION =
  "ProCounsel is an admission counselling platform run by CATALYSTAI TECHNOLOGY PRIVATE LIMITED, Pune. It connects students in India with admission counsellors and college seniors, and publishes free college predictors, cut-offs and admission guides for MBA (CAT), NEET, JEE, MHT-CET and study abroad.";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "EducationalOrganization"],
    "@id": ORGANIZATION_ID,
    name: "ProCounsel",
    legalName: "CATALYSTAI TECHNOLOGY PRIVATE LIMITED",
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: ORGANIZATION_LOGO, width: 1024, height: 1024 },
    description: ORGANIZATION_DESCRIPTION,
    email: "support@procounsel.co.in",
    telephone: "+91-7004789484",
    address: {
      "@type": "PostalAddress",
      streetAddress: "The Address Commercia, Shop No. 427, Near Hinjewadi Bridge, Wakad",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411057",
      addressCountry: "IN",
    },
    areaServed: { "@type": "Country", name: "India" },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: "+91-7004789484",
        email: "support@procounsel.co.in",
        url: absoluteUrl("/contact"),
        areaServed: "IN",
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: "+91-9470988669",
        areaServed: "IN",
      },
    ],
    sameAs: ORGANIZATION_SAME_AS,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "ProCounsel",
    url: absoluteUrl("/"),
    description:
      "Admission counselling, free college predictors, cut-offs and admission guides for MBA (CAT), NEET, JEE, MHT-CET and study abroad.",
    inLanguage: "en-IN",
    publisher: ORGANIZATION_REF,
  };
}

/** True when a schema (or anything nested in it) points at the ProCounsel @id. */
export function referencesOrganization(schemas: object[]): boolean {
  return JSON.stringify(schemas).includes(`"@id":"${ORGANIZATION_ID}"`);
}

/** True when the full Organization node is already one of the schemas. */
export function hasOrganizationNode(schemas: object[]): boolean {
  return schemas.some((s) => (s as { "@id"?: string; name?: string })["@id"] === ORGANIZATION_ID && "name" in s);
}
