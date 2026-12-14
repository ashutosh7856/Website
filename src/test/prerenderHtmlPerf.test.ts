import { describe, expect, it } from "vitest";
import { dropRuntimeModulePreloads, moveQueryStateToBodyEnd, shieldEmailLinks } from "../../scripts/prerender-html-perf.mjs";

const STATE = `<script type="text/javascript">window["__PC_QUERY_STATE__"]={"mutations":[],"queries":[{"queryKey":["x"]}]};</script>`;
const page = (head: string, body: string) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${head}<link href="/assets/index.css" rel="stylesheet"></head><body><div id="root">${body}</div></body></html>`;

describe("prerendered HTML post-processing", () => {
  it("moves the saved query state from <head> to the end of <body>, unchanged", () => {
    const { html, moved } = moveQueryStateToBodyEnd(page(STATE, "<p>Hi</p>"));
    expect(moved).toBe(true);
    expect(html.indexOf("__PC_QUERY_STATE__")).toBeGreaterThan(html.indexOf("</head>"));
    expect(html).toContain(`<div id="root"><p>Hi</p></div>${STATE}</body>`);
    expect(html.match(/__PC_QUERY_STATE__/g)).toHaveLength(1);
    // Idempotent, and a page without state is left alone.
    expect(moveQueryStateToBodyEnd(html)).toEqual({ html, moved: false });
    const plain = page("", "<p>Hi</p>");
    expect(moveQueryStateToBodyEnd(plain)).toEqual({ html: plain, moved: false });
  });

  it("wraps mailto links so Cloudflare leaves them alone, once", () => {
    const link = `<a class="x" href="mailto:support@procounsel.co.in">support@procounsel.co.in</a>`;
    const once = shieldEmailLinks(page("", `<div><img src="/m.svg">${link}</div><a href="/about">About</a>`));
    expect(once.count).toBe(1);
    expect(once.html).toContain(`<img src="/m.svg"><!--email_off-->${link}<!--email_on--></div><a href="/about">About</a>`);
    expect(shieldEmailLinks(once.html)).toEqual({ html: once.html, count: 0 });
  });

  it("drops the modulepreloads react-snap copied in after the stylesheet, keeping the build's own", () => {
    const html = `<!DOCTYPE html><html><head><script type="module" src="/assets/index.js"></script><link rel="modulepreload" href="/assets/react-vendor.js"><link href="/assets/index.css" rel="stylesheet"><style id="_goober"></style><link href="/assets/Home.js" rel="modulepreload" crossorigin="" as="script"><link href="/assets/star.js" rel="modulepreload" crossorigin="" as="script"><link rel="canonical" href="https://procounsel.co.in/"></head><body><link rel="modulepreload" href="/in-body.js"></body></html>`;
    const out = dropRuntimeModulePreloads(html);
    expect(out.count).toBe(2);
    expect(out.html).toContain('<link rel="modulepreload" href="/assets/react-vendor.js">');
    expect(out.html).not.toContain("/assets/Home.js");
    expect(out.html).not.toContain("/assets/star.js");
    expect(out.html).toContain('<style id="_goober"></style><link rel="canonical"');
    // Body untouched; idempotent; a page with no stylesheet in <head> is left alone.
    expect(out.html).toContain('<body><link rel="modulepreload" href="/in-body.js"></body>');
    expect(dropRuntimeModulePreloads(out.html)).toEqual({ html: out.html, count: 0 });
    const noCss = "<html><head><link rel=\"modulepreload\" href=\"/a.js\"></head><body></body></html>";
    expect(dropRuntimeModulePreloads(noCss)).toEqual({ html: noCss, count: 0 });
  });
});
