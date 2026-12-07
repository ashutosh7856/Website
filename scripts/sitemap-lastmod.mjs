// Adds <lastmod> to dist/sitemap.xml from each page's own structured data.
//
// Runs in `postbuild`, after the prerender: by then every sitemap URL has a
// prerendered dist/<path>/index.html whose JSON-LD carries the page's real
// content date (dateModified, else datePublished): the MBA pages' "last
// verified" date, a guide's "updated" date, a blog post's edit date, a policy
// page's "Last updated" date. A page with no such date gets no <lastmod> at
// all. The build date is never used: one date on every URL is the signal
// Google learns to ignore (see buildSitemapXml in scripts/site-routes.mjs).
//
// The step only adds information; if anything goes wrong it leaves the
// sitemap as it was and the build carries on.

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

/** The latest dateModified / datePublished among a page's top-level JSON-LD nodes, as YYYY-MM-DD. */
export function pageContentDate(html) {
  const dates = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch {
      continue;
    }
    const nodes = Array.isArray(data) ? data : Array.isArray(data?.["@graph"]) ? data["@graph"] : [data];
    for (const node of nodes) {
      if (!node || typeof node !== "object") continue;
      const value = node.dateModified ?? node.datePublished;
      if (typeof value === "string" && DATE.test(value.trim())) dates.push(value.trim().slice(0, 10));
    }
  }
  return dates.length ? dates.sort().at(-1) : null;
}

/** Inserts <lastmod> after each <loc> whose page has a content date; leaves the rest untouched. */
export function addLastmod(xml, dateForLoc) {
  return xml.replace(/(<url>\s*<loc>([^<]+)<\/loc>)(?!\s*<lastmod>)/g, (match, head, loc) => {
    const date = dateForLoc(loc);
    return date ? `${head}\n    <lastmod>${date}</lastmod>` : match;
  });
}

async function main() {
  const dist = path.resolve(process.cwd(), "dist");
  const sitemapPath = path.join(dist, "sitemap.xml");
  const xml = await readFile(sitemapPath, "utf8");
  const cache = new Map();
  const files = [];
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const pathname = new URL(m[1]).pathname;
    files.push([m[1], path.join(dist, ...pathname.split("/").filter(Boolean), "index.html")]);
  }
  await Promise.all(
    files.map(async ([loc, file]) => {
      try {
        cache.set(loc, pageContentDate(await readFile(file, "utf8")));
      } catch {
        cache.set(loc, null);
      }
    }),
  );
  const out = addLastmod(xml, (loc) => cache.get(loc) ?? null);
  await writeFile(sitemapPath, out, "utf8");
  const dated = [...cache.values()].filter(Boolean).length;
  console.log(`[sitemap-lastmod] ${dated} of ${files.length} sitemap URLs have a real content date; the rest have no <lastmod>.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.warn("[sitemap-lastmod] Skipped, sitemap left without <lastmod>:", error.message);
  });
}
