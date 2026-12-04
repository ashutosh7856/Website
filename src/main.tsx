import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { dropPrerenderedSeoWhenReplaced } from './lib/prerenderedSeo'
import { initAnalytics } from './lib/analytics'
import { installContactClickTracking } from './lib/contactTracking'
import { installPrerenderSnapshotHook, restorePrerenderedQueries } from './lib/prerenderSnapshot'

// Cloudflare Pages serves every prerendered page at its trailing-slash URL
// (/about → /about/), but pages are prerendered — and route/path checks are
// written — without the slash. Normalise before React reads the location so the
// first render matches the prerendered HTML instead of failing hydration.
const { pathname, search, hash } = window.location
if (pathname.length > 1 && pathname.endsWith('/')) {
  window.history.replaceState(window.history.state, '', pathname.replace(/\/+$/, '') + search + hash)
}

// After a deploy, a tab opened on the previous version asks for code chunks
// that no longer exist (each build renames them) and the page went blank
// ("Failed to fetch dynamically imported module"). Reload once to pick up the
// new version; the flag stops a reload loop if the chunk is genuinely broken.
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'pc-chunk-reload-at'
  let last = 0
  try { last = Number(sessionStorage.getItem(KEY)) || 0 } catch { /* storage blocked */ }
  if (Date.now() - last < 60_000) return
  try { sessionStorage.setItem(KEY, String(Date.now())) } catch { /* storage blocked */ }
  event.preventDefault()
  window.location.reload()
})

// react-snap only: just before a page is saved, make its HTML match what the
// browser's first render produces, so hydrateRoot keeps it (see lib/prerenderSnapshot).
installPrerenderSnapshotHook()

// GA4 property on the existing gtag.js loader: VITE_GA4_MEASUREMENT_ID, else the Firebase G- measurement id.
initAnalytics()
installContactClickTracking()

const rootElement = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (rootElement.hasChildNodes()) {
  // Same data the prerender rendered with, so the first render matches the HTML.
  restorePrerenderedQueries()
  hydrateRoot(rootElement, app)
  // Retires the prerendered <head> tags as React replaces them, so each page
  // ends up with exactly one title, canonical and description instead of two.
  // See the module for why this waits rather than deleting them outright.
  dropPrerenderedSeoWhenReplaced()
} else {
  createRoot(rootElement).render(app)
}
