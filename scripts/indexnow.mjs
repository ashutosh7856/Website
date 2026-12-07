// Tells IndexNow (Bing, Yandex, Seznam, Naver...) about every URL in the
// sitemap, after a successful deploy. Run from .github/workflows/deploy.yml.
//
// The key is public by design: IndexNow verifies ownership by fetching
// https://procounsel.co.in/<key>.txt, which ships from public/. To rotate it,
// add a new public/<key>.txt, change INDEXNOW_KEY and delete the old file.
//
// Never fails the deploy: every error is logged and the script exits 0.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const INDEXNOW_KEY = "6107b862a3fb369840197a6cab34f519";
const HOST = "procounsel.co.in";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 10000; // IndexNow's per-request limit

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => {
      try {
        return new URL(u).host === HOST;
      } catch {
        return false;
      }
    });
}

async function main() {
  const file = process.argv[2] || path.resolve(process.cwd(), "dist", "sitemap.xml");
  const urls = sitemapUrls(await readFile(file, "utf8"));
  if (urls.length === 0) {
    console.log("[indexnow] No URLs in the sitemap; nothing to submit.");
    return;
  }
  for (let i = 0; i < urls.length; i += BATCH) {
    const urlList = urls.slice(i, i + BATCH);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(30000),
    });
    // 200 and 202 are both success (202: key validation pending).
    console.log(`[indexnow] Submitted ${urlList.length} URLs: HTTP ${res.status}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.warn(`[indexnow] Submission failed (deploy unaffected): ${error.message}`);
  });
}
