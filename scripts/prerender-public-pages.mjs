import { createRequire } from "node:module";
import { existsSync, copyFileSync, cpSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { getPrerenderRoutes } from "./site-routes.mjs";

const require = createRequire(import.meta.url);

// react-snap bundles an ancient Chromium (puppeteer 1.20). Prefer a modern
// system Chrome/Chromium when one is available — far more reliable to launch.
// The bundled one cannot parse modern JS (e.g. `?.`), so a build that falls back
// to it prerenders nothing ("SyntaxError: Unexpected token '.'").
if (!process.env.PUPPETEER_EXECUTABLE_PATH) {
  const winDirs = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
  const candidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    // Windows (local builds): Chrome, then Chromium-based Edge.
    ...winDirs.map((dir) => `${dir}\\Google\\Chrome\\Application\\chrome.exe`),
    ...winDirs.map((dir) => `${dir}\\Microsoft\\Edge\\Application\\msedge.exe`),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (found) {
    process.env.PUPPETEER_EXECUTABLE_PATH = found;
    console.log(`[react-snap] Using system Chrome: ${found}`);
  } else {
    console.warn(
      "[react-snap] No system Chrome/Chromium found — falling back to the bundled Chromium, which cannot run modern JS. " +
        "Install Chrome or set PUPPETEER_EXECUTABLE_PATH."
    );
  }
}

const { run } = require("react-snap");

/**
 * Collapses the prerender's relayed browser console into one summary.
 *
 * react-snap pipes every `console.*` from every prerendered page to stdout,
 * prefixed "💬 console.log at <route>:" whatever the original method was. On a
 * full run that is ~2,500 lines out of ~3,100, and almost all of it is one
 * message: `Failed to load resource: net::ERR_FAILED`, which is Chrome
 * reporting a request that `skipThirdPartyRequests: true` blocked ON PURPOSE.
 * The rest are our own `console.error` calls reacting to those same blocked
 * fetches — also expected, and already handled by the snapshot fallbacks.
 *
 * None of it is wrong, and all of it drowned the things that are: the "404 page
 * title" warning and the crawlability report were somewhere in the scroll.
 *
 * So these lines are tallied rather than printed, and the tally is printed at
 * the end — nothing is hidden, it is just counted. Only messages carrying
 * react-snap's own console prefix are touched; its warnings, its `🔥 error at`
 * lines and every page error still print immediately and in full.
 *
 * PRERENDER_VERBOSE=1 restores the raw firehose when a page is misbehaving and
 * you need to see which route said what.
 */
function quietRelayedConsole() {
  if (process.env.PRERENDER_VERBOSE === "1") return () => {};

  const original = console.log;
  const tally = new Map();
  const RELAYED = /^\s*(?:️)*💬\s+console\.log at (\S+):\s*([\s\S]*)$/;

  console.log = (...args) => {
    const first = typeof args[0] === "string" ? args[0] : "";
    const match = RELAYED.exec(first);
    if (!match) return original(...args);

    const message = [match[2], ...args.slice(1)]
      .filter((part) => part !== undefined && part !== "")
      .join(" ")
      .trim();
    tally.set(message, (tally.get(message) ?? 0) + 1);
  };

  return () => {
    console.log = original;
    const total = [...tally.values()].reduce((sum, n) => sum + n, 0);
    if (!total) return;

    original(
      `\n[react-snap] ${total} console message(s) from the prerendered pages, ` +
        `grouped (PRERENDER_VERBOSE=1 for the raw output):`,
    );
    for (const [message, count] of [...tally].sort((a, b) => b[1] - a[1])) {
      const short = message.length > 96 ? `${message.slice(0, 93)}...` : message;
      original(`  ${String(count).padStart(5)} x  ${short}`);
    }
    original(
      "  ^ 'net::ERR_FAILED' is skipThirdPartyRequests blocking the API, which is\n" +
        "    deliberate — the pages render from the build-time snapshots instead.\n",
    );
  };
}

/**
 * Sharding. One crawler renders ~1,000 routes at roughly 2 s each, which made the
 * build step take over 30 minutes. With PRERENDER_SHARDS=N (N > 1) the routes are
 * split round-robin across N child processes. Each child is its own react-snap run
 * with its own static server on its own port and concurrency 1, so no server ever
 * sees more than one page at a time (the reason concurrency is 1, see below).
 * Each child serves its own hard-linked copy of the untouched dist/ (no extra disk,
 * and its own 200.html, which react-snap rewrites when it starts) and writes pages
 * to .prerender-shards/out-<i>/; the parent copies them into dist/ once every child
 * has succeeded. dist/200.html is the untouched index.html, exactly as a single
 * react-snap run leaves it.
 * Children do not crawl: every route is already in the include list, and crawling
 * would make each child render the other children's pages too.
 */
const SHARD_ROOT = ".prerender-shards";
const SELF = fileURLToPath(import.meta.url);

function runShard(index, routes) {
  const listFile = path.join(SHARD_ROOT, `routes-${index}.json`);
  writeFileSync(listFile, JSON.stringify(routes));
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SELF], {
      stdio: "inherit",
      env: { ...process.env, PRERENDER_SHARDS: "1", PRERENDER_SHARD_INDEX: String(index), PRERENDER_ROUTE_FILE: listFile },
    });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`shard ${index} exited with ${code}`))));
    child.on("error", reject);
  });
}

async function mainSharded(routes, shards) {
  rmSync(SHARD_ROOT, { recursive: true, force: true });
  copyFileSync("dist/index.html", "dist/200.html");
  const parts = Array.from({ length: shards }, () => []);
  routes.forEach((route, i) => parts[i % shards].push(route));
  console.log(`[react-snap] Prerendering ${routes.length} routes in ${shards} parallel shards`);
  await (await import("node:fs/promises")).mkdir(SHARD_ROOT, { recursive: true });
  for (let i = 0; i < shards; i++) {
    const src = path.join(SHARD_ROOT, `src-${i}`);
    const linked = spawnSync("cp", ["-al", "dist", src], { stdio: "inherit" });
    if (linked.status !== 0) throw new Error(`could not link dist/ for shard ${i}`);
    rmSync(path.join(src, "200.html"), { force: true });
  }
  await Promise.all(parts.map((part, i) => runShard(i, part)));
  for (let i = 0; i < shards; i++) {
    const dir = path.join(SHARD_ROOT, `out-${i}`);
    for (const entry of readdirSync(dir)) {
      if (entry === "200.html") continue;
      cpSync(path.join(dir, entry), path.join("dist", entry), { recursive: true, force: true });
    }
  }
  rmSync(SHARD_ROOT, { recursive: true, force: true });
  console.log(`[react-snap] Prerendered ${routes.length} public routes`);
}

async function main() {
  const shards = Math.max(1, Number.parseInt(process.env.PRERENDER_SHARDS ?? "1", 10) || 1);
  const shardIndex = process.env.PRERENDER_SHARD_INDEX;
  const routes = process.env.PRERENDER_ROUTE_FILE
    ? JSON.parse(readFileSync(process.env.PRERENDER_ROUTE_FILE, "utf8"))
    : getPrerenderRoutes();
  if (shards > 1) return mainSharded(routes, shards);

  const restoreConsole = quietRelayedConsole();
  const shard = shardIndex === undefined ? null : Number(shardIndex);

  try {
    await run({
      source: shard === null ? "dist" : path.join(SHARD_ROOT, `src-${shard}`),
      ...(shard === null ? {} : { destination: path.join(SHARD_ROOT, `out-${shard}`), port: 45678 + 1 + shard }),
      include: routes,
      crawl: shard === null,
      publicPath: "/",
      // Keep third-party (incl. the app's own Cloud Run API) blocked: relying on
      // that backend at build time is unreliable (it 503s/cold-starts), which
      // would silently ship a home page without prerendered content.
      skipThirdPartyRequests: true,
      // After the network goes quiet, save the page once its DOM has gone
      // 300 ms without a change, and after 2 s at the latest (the old fixed
      // wait, so no page waits longer than it used to). Most pages settle well
      // before 2 s; on 40 sample routes this cut the prerender by a third with
      // identical saved HTML. Puppeteer runs this function inside the page, so
      // it can use only literals, no variables from this file.
      waitFor: () => {
        const w = window;
        const now = performance.now();
        if (!w.__snapWait) {
          w.__snapWait = { start: now, last: now };
          new MutationObserver(() => {
            w.__snapWait.last = performance.now();
          }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
        }
        return now - w.__snapWait.last >= 300 || now - w.__snapWait.start >= 2000;
      },
      // react-snap's default minifier with collapseWhitespace OFF: React's
      // {" "} spaces are real text nodes, and collapsing them changed the text
      // ("collegefor") and broke hydration. Comments are kept: the Suspense and
      // text-separator markers that let hydrateRoot adopt the page are comments.
      // Desktop-width viewport (react-snap defaults to 480 px). Components that
      // pick a layout from window.innerWidth after mount default to desktop; at
      // 480 px they switched to mobile during the prerender, so the saved HTML no
      // longer matched the browser's first render and hydration failed. CSS
      // breakpoints still follow the visitor's real screen.
      viewport: { width: 1280, height: 900 },
      minifyHtml: {
        collapseBooleanAttributes: true,
        decodeEntities: true,
        keepClosingSlash: true,
        sortAttributes: true,
        sortClassName: false,
      },
      // A single crawler keeps react-snap's tiny local server from dropping
      // shared lazy chunks when many profile pages request them at once.
      concurrency: 1,
      // Chrome's SUID sandbox often can't launch on Linux/CI ("No usable sandbox!").
      // Disable it for this build-time prerender (safe: we only render our own dist).
      // --disable-dev-shm-usage: Chrome otherwise keeps page memory in /dev/shm, which is
      // small on many Linux/CI hosts; over a long crawl it fills up and the browser dies
      // mid-run ("Session closed").
      puppeteerArgs: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    });
  } finally {
    // In `finally` so a failed prerender still prints what the pages said —
    // that tally is exactly what you need when it is the pages that broke.
    restoreConsole();
  }

  console.log(`[react-snap] Prerendered ${routes.length} public routes`);
}

main().catch((error) => {
  console.error("[react-snap] Prerender failed:", error);
  process.exit(1);
});
