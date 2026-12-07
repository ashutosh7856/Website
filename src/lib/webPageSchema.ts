import { absoluteUrl } from "@/lib/siteUrl.mjs";
import { ORGANIZATION_REF, WEBSITE_ID } from "@/lib/organizationSchema";

export interface PageCrumb {
  name: string;
  /** Site path; the last crumb defaults to the page itself. */
  path?: string;
}

/**
 * WebPage + BreadcrumbList for a page that has no richer type (tools, listings,
 * policies). `dateModified` only when the page states a real date.
 */
export function webPageJsonLd({
  name,
  description,
  path,
  crumbs,
  dateModified,
  type = "WebPage",
}: {
  name: string;
  description: string;
  path: string;
  crumbs: PageCrumb[];
  dateModified?: string;
  type?: "WebPage" | "CollectionPage";
}) {
  const url = absoluteUrl(path);
  const all: PageCrumb[] = [{ name: "Home", path: "/" }, ...crumbs];
  const page = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: ORGANIZATION_REF,
    ...(dateModified ? { dateModified } : {}),
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path ?? path),
    })),
  };
  const pair: [typeof page, typeof breadcrumbs] = [page, breadcrumbs];
  return pair;
}
