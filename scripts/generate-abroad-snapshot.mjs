// Build-time snapshot of the study-abroad universities API.
//
// Why this exists
// ---------------
// /study-abroad/universities/<country>/<slug> renders from the bundled list
// (name, levels, routes) and the abroad-universities API adds the description,
// photos and facts. The API is blocked during the react-snap prerender
// (skipThirdPartyRequests), so without this every prerendered university page
// had no description, and a page without one is noindex.
//
// This script fetches the API at build time and writes:
//   1. public/data/abroad/universities.json        - every summary, featured order
//   2. public/data/abroad/<country>/<slug>.json    - one detail per university
//   3. scripts/abroad-indexable.json               - page paths with a description,
//      which is exactly the set scripts/site-routes.mjs submits in the sitemap.
// The pages fall back to (1) and (2) when the live API fails, which is what
// happens during the prerender, so the saved HTML carries the description,
// photos and the right robots tag.
//
// Resilience: every request has a timeout; the build never fails because of
// this script; and when the API answers with nothing usable the previous
// snapshot is left exactly as it was.
//
// ABROAD_SNAPSHOT_DRY=1 fetches and prints the counts without writing anything.

import fs from "node:fs/promises";
import path from "node:path";
import {
  ABROAD_DATA_DIR,
  ABROAD_INDEXABLE_PATH,
  abroadUniversityPath,
  isIndexableDetail,
  readStaticAbroadUniversities,
} from "./abroad-universities.mjs";

const ROOT = process.cwd();
const DRY = process.env.ABROAD_SNAPSHOT_DRY === "1";
const REQUEST_TIMEOUT_MS = 15000;
const DETAIL_CONCURRENCY = 6;
const PAGE_LIMIT = 100;
const MAX_PAGES = 12;
const COUNTRIES = new Set(["usa", "uk", "australia", "ireland"]);

async function readNeetApiUrl() {
  const fromEnv = process.env.VITE_NEET_COUNSELLING_API_URL;
  if (fromEnv) return fromEnv.trim().replace(/\/+$/, "");
  for (const file of [".env", ".env.local"]) {
    try {
      const content = await fs.readFile(path.resolve(ROOT, file), "utf8");
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const [key, ...rest] = trimmed.split("=");
        if (key.trim() === "VITE_NEET_COUNSELLING_API_URL" && rest.length) {
          const value = rest.join("=").trim().replace(/^['"]|['"]$/g, "");
          if (value) return value.replace(/\/+$/, "");
        }
      }
    } catch {
      /* ignore missing env files */
    }
  }
  return "";
}

async function getJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getJsonWithRetry(url, attempts = 2) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await getJson(url);
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastError;
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

async function fetchSummaries(base) {
  const items = [];
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(`${base}/api/v1/abroad/universities`);
    url.searchParams.set("sort", "featured");
    url.searchParams.set("limit", String(PAGE_LIMIT));
    if (cursor) url.searchParams.set("cursor", cursor);
    const data = await getJsonWithRetry(url);
    if (data === null) throw new Error("HTTP 404: this API deployment has no /api/v1/abroad yet");
    if (!Array.isArray(data.items)) throw new Error("Unexpected universities response");
    items.push(...data.items);
    cursor = data.nextCursor ?? null;
    if (!cursor) break;
  }
  return items.filter((s) => s && COUNTRIES.has(s.country) && typeof (s.seedSlug || s.slug) === "string");
}

async function main() {
  const base = await readNeetApiUrl();
  if (!base) {
    console.warn("[abroad-snapshot] VITE_NEET_COUNSELLING_API_URL is not set; keeping the existing snapshot.");
    return;
  }

  const statics = readStaticAbroadUniversities(ROOT);
  if (!statics.length) {
    console.warn("[abroad-snapshot] Could not read src/data/abroadUniversities.ts; keeping the existing snapshot.");
    return;
  }

  let summaries;
  try {
    summaries = await fetchSummaries(base);
  } catch (error) {
    console.warn(`[abroad-snapshot] University list unavailable (${error.message}); keeping the existing snapshot.`);
    return;
  }
  if (!summaries.length) {
    console.warn("[abroad-snapshot] The API returned no universities; keeping the existing snapshot.");
    return;
  }

  // One detail per page on the site: the bundled list decides which pages exist.
  let failed = 0;
  const details = await mapWithConcurrency(statics, DETAIL_CONCURRENCY, async (u) => {
    const url = new URL(`${base}/api/v1/abroad/universities/${encodeURIComponent(u.slug)}`);
    url.searchParams.set("country", u.country);
    try {
      const detail = await getJsonWithRetry(url);
      return detail && typeof detail.name === "string" ? detail : null;
    } catch {
      failed++;
      return null;
    }
  });

  const found = details.filter(Boolean).length;
  const indexable = statics
    .filter((u, i) => isIndexableDetail(details[i]))
    .map((u) => abroadUniversityPath(u.country, u.slug));

  console.log(
    `[abroad-snapshot] ${summaries.length} summaries; ${found}/${statics.length} details` +
      ` (${failed} failed); ${indexable.length} with a description.`,
  );

  if (DRY) return;
  if (found === 0) {
    console.warn("[abroad-snapshot] No details fetched; keeping the existing snapshot.");
    return;
  }

  const dataDir = path.resolve(ROOT, ABROAD_DATA_DIR);
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(path.join(dataDir, "universities.json"), JSON.stringify(summaries));

  await Promise.all(
    statics.map(async (u, i) => {
      const file = path.join(dataDir, u.country, `${u.slug}.json`);
      if (details[i]) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify(details[i]));
      } else if (failed === 0) {
        // The API answered and does not have it (hidden or removed): drop the stale copy.
        await fs.rm(file, { force: true });
      }
    }),
  );

  // A failed request keeps that page's previous copy, so keep its previous
  // indexable status too rather than dropping it from the sitemap for one build.
  let previous = [];
  try {
    previous = JSON.parse(await fs.readFile(path.resolve(ROOT, ABROAD_INDEXABLE_PATH), "utf8"));
  } catch {
    /* first run */
  }
  const keep = new Set(indexable);
  if (failed > 0 && Array.isArray(previous)) {
    statics.forEach((u, i) => {
      const p = abroadUniversityPath(u.country, u.slug);
      if (!details[i] && previous.includes(p)) keep.add(p);
    });
  }
  const ordered = statics.map((u) => abroadUniversityPath(u.country, u.slug)).filter((p) => keep.has(p));
  await fs.writeFile(path.resolve(ROOT, ABROAD_INDEXABLE_PATH), `${JSON.stringify(ordered, null, 2)}\n`);
  console.log(`[abroad-snapshot] Wrote ${found} detail files and ${ordered.length} indexable routes.`);
}

main().catch((error) => {
  // Never fail the build over this snapshot; the pages still render from the bundled list.
  console.warn("[abroad-snapshot] Failed:", error);
});
