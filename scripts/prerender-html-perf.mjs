// Small, hydration-neutral rewrites of the prerendered HTML that make the
// first paint cheaper. Run from tag-prerendered-seo.mjs after react-snap.

const QUERY_STATE_SCRIPT = /<script\b[^>]*>\s*window\["__PC_QUERY_STATE__"\]=[\s\S]*?<\/script>/;

/**
 * react-snap writes the saved React Query state (lib/prerenderSnapshot) as the
 * first thing in <head>, ahead of the stylesheet and every preload. On a data
 * page that is 100 KB+ the browser has to receive and run before it even sees
 * the CSS. Nothing reads it until main.tsx hydrates, and the app is a module
 * script — deferred, so it runs only after the whole document is parsed — so
 * the end of <body> is just as early for the app and out of the way of
 * first paint.
 */
export function moveQueryStateToBodyEnd(html) {
  const match = html.match(QUERY_STATE_SCRIPT);
  if (!match) return { html, moved: false };
  const head = html.indexOf("</head>");
  // Only a copy that is in <head> needs moving (and the page must have a </body>).
  if (head === -1 || match.index > head || html.lastIndexOf("</body>") === -1) return { html, moved: false };
  const without = html.slice(0, match.index) + html.slice(match.index + match[0].length);
  const body = without.lastIndexOf("</body>");
  return { html: `${without.slice(0, body)}${match[0]}${without.slice(body)}`, moved: true };
}

const MAILTO_LINK = /(?<!<!--email_off-->)(<a\b[^>]*\shref="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>)/gi;

/**
 * Cloudflare's Email Obfuscation rewrites every address it finds into a
 * /cdn-cgi/l/email-protection link (a 404 to crawlers) plus an extra decoder
 * script on the page — for the one footer address, on every page. It leaves
 * anything between <!--email_off--> and <!--email_on--> alone. React skips
 * plain comments when it hydrates, so the markers do not affect hydration.
 */
export function shieldEmailLinks(html) {
  let count = 0;
  const out = html.replace(MAILTO_LINK, (link) => {
    count += 1;
    return `<!--email_off-->${link}<!--email_on-->`;
  });
  return { html: out, count };
}
