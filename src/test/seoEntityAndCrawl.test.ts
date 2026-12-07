import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ORGANIZATION_ID,
  ORGANIZATION_REF,
  WEBSITE_ID,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/organizationSchema";
import { webPageJsonLd } from "@/lib/webPageSchema";
import { wholeYearsExperience } from "@/lib/counsellorExperience";
import { abroadUniversityTitle, similarUniversities } from "@/lib/abroadSimilar";
import { universitiesIn } from "@/lib/abroadUniversities";
import { universityPath } from "@/lib/abroadUniversityView";
import { addLastmod, pageContentDate } from "../../scripts/sitemap-lastmod.mjs";
import { INDEXNOW_KEY, sitemapUrls } from "../../scripts/indexnow.mjs";
import INDEXABLE from "../../scripts/abroad-indexable.json";

/** Every value in a JSON-LD tree is present: no undefined, null or empty string/array. */
function emptyValues(node: unknown, at = "$"): string[] {
  if (node === undefined || node === null || node === "") return [at];
  if (Array.isArray(node)) return node.length === 0 ? [at] : node.flatMap((v, i) => emptyValues(v, `${at}[${i}]`));
  if (typeof node === "object") return Object.entries(node as object).flatMap(([k, v]) => emptyValues(v, `${at}.${k}`));
  return [];
}

describe("one ProCounsel Organization entity", () => {
  const org = organizationJsonLd();

  it("has the site-wide @id, legal name, address, contact and profiles, and no empty values", () => {
    expect(org["@id"]).toBe("https://procounsel.co.in/#organization");
    expect(org.legalName).toBe("CATALYSTAI TECHNOLOGY PRIVATE LIMITED");
    expect(org.address.postalCode).toBe("411057");
    expect(org.sameAs.length).toBeGreaterThanOrEqual(4);
    expect(emptyValues(org)).toEqual([]);
    expect(JSON.parse(JSON.stringify(org))).toEqual(org);
  });

  it("makes no superlative or unsourced claims", () => {
    const text = JSON.stringify(org);
    expect(text).not.toMatch(/leading|best|top \d+|most trusted|#1/i);
    expect(org).not.toHaveProperty("foundingDate");
  });

  it("is referenced by @id from WebSite and from generic pages", () => {
    expect(websiteJsonLd()["@id"]).toBe(WEBSITE_ID);
    expect(websiteJsonLd().publisher).toEqual({ "@id": ORGANIZATION_ID });
    const [page, crumbs] = webPageJsonLd({ name: "Predictors", description: "d", path: "/predictors", crumbs: [{ name: "Predictors" }] });
    expect(page.publisher).toEqual(ORGANIZATION_REF);
    expect(emptyValues(page)).toEqual([]);
    expect(crumbs.itemListElement.map((c) => c.item)).toEqual(["https://procounsel.co.in/", "https://procounsel.co.in/predictors/"]);
  });
});

describe("counsellor experience", () => {
  it("shows whole years, never decimals", () => {
    expect(wholeYearsExperience("5.08")).toBe("5");
    expect(wholeYearsExperience(4.5)).toBe("4");
    expect(wholeYearsExperience("0.5")).toBe("0");
    expect(wholeYearsExperience("3 years")).toBe("3 years");
    expect(wholeYearsExperience("")).toBeNull();
    expect(wholeYearsExperience(null)).toBeNull();
  });
});

describe("study-abroad university pages", () => {
  it("titles fit in 60 characters with the brand suffix when the name allows", () => {
    for (const country of ["uk", "usa", "australia", "ireland"] as const) {
      for (const u of universitiesIn(country)) {
        const full = `${abroadUniversityTitle(u, country.toUpperCase())} | ProCounsel`;
        if (u.name.length + " | ProCounsel".length <= 60) expect(full.length, full).toBeLessThanOrEqual(60);
        expect(full.startsWith(u.name), full).toBe(true);
      }
    }
  });

  it("gives a name shared across countries a country, so titles stay unique", () => {
    expect(abroadUniversityTitle({ name: "Northeastern University", country: "uk" }, "UK")).not.toBe(
      abroadUniversityTitle({ name: "Northeastern University", country: "usa" }, "USA"),
    );
  });

  it("links 4–6 similar, indexable universities in the same country, deterministically", () => {
    const indexable = new Set(INDEXABLE as string[]);
    const inlinks = new Map<string, number>();
    for (const u of universitiesIn("uk")) {
      const similar = similarUniversities(u);
      expect(similar).toEqual(similarUniversities(u));
      expect(similar.length).toBeGreaterThanOrEqual(4);
      expect(similar.length).toBeLessThanOrEqual(6);
      for (const s of similar) {
        expect(s.country).toBe("uk");
        expect(s.slug).not.toBe(u.slug);
        if (indexable.size) expect(indexable.has(universityPath(s))).toBe(true);
        inlinks.set(s.slug, (inlinks.get(s.slug) ?? 0) + 1);
      }
    }
    // The links spread out: no single university collects most of them.
    expect(Math.max(...inlinks.values())).toBeLessThan(universitiesIn("uk").length / 3);
  });
});

describe("sitemap <lastmod>", () => {
  it("takes the latest dateModified/datePublished from the page's JSON-LD", () => {
    const html =
      '<script type="application/ld+json" data-rh="true">{"@type":"Article","dateModified":"2026-12-02","datePublished":"2026-11-01"}</script>' +
      '<script type="application/ld+json">{"@type":"BlogPosting","dateModified":"2026-11-20T10:00:00.000Z"}</script>' +
      '<script type="application/ld+json">{"@type":"Event","startDate":"2027-01-01"}</script>';
    expect(pageContentDate(html)).toBe("2026-12-02");
    expect(pageContentDate('<script type="application/ld+json">{"@type":"Event","startDate":"2027-01-01"}</script>')).toBeNull();
  });

  it("adds lastmod only where a page has a date", () => {
    const xml = "<urlset>\n  <url>\n    <loc>https://procounsel.co.in/a/</loc>\n  </url>\n  <url>\n    <loc>https://procounsel.co.in/b/</loc>\n  </url>\n</urlset>";
    const out = addLastmod(xml, (loc: string) => (loc.endsWith("/a/") ? "2026-12-02" : null));
    expect(out).toContain("<loc>https://procounsel.co.in/a/</loc>\n    <lastmod>2026-12-02</lastmod>");
    expect(out.match(/<lastmod>/g)).toHaveLength(1);
  });
});

describe("IndexNow and llms.txt", () => {
  it("ships the key file the script submits", () => {
    const keyFile = resolve(__dirname, `../../public/${INDEXNOW_KEY}.txt`);
    expect(existsSync(keyFile)).toBe(true);
    expect(readFileSync(keyFile, "utf8").trim()).toBe(INDEXNOW_KEY);
    expect(sitemapUrls("<loc>https://procounsel.co.in/x/</loc><loc>https://example.com/</loc>")).toEqual(["https://procounsel.co.in/x/"]);
  });

  it("llms.txt lists canonical, trailing-slash ProCounsel URLs", () => {
    const text = readFileSync(resolve(__dirname, "../../public/llms.txt"), "utf8");
    const urls = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(25);
    expect(urls.length).toBeLessThanOrEqual(40);
    for (const u of urls) expect(u, u).toMatch(/^https:\/\/procounsel\.co\.in\/([a-z0-9-]+\/)*$/);
  });
});
