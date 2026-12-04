import { trackEvent } from "@/lib/analytics";
import { canonicalPath } from "@/lib/siteUrl.mjs";

type ContactMethod = "whatsapp" | "phone" | "email";

/**
 * What kind of contact link this is, or null. A WhatsApp link counts only when
 * it opens a chat with a number (wa.me/<number>); "share on WhatsApp" links
 * (wa.me/?text=…) are shares, tracked separately.
 */
export function contactMethodOf(href: string): ContactMethod | null {
  const h = href.trim().toLowerCase();
  if (h.startsWith("tel:")) return "phone";
  if (h.startsWith("mailto:")) return "email";
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\/\d/.test(h)) return "whatsapp";
  if (/^https?:\/\/api\.whatsapp\.com\/send\?(.*&)?phone=\d/.test(h)) return "whatsapp";
  if (/^whatsapp:\/\/send\?(.*&)?phone=\d/.test(h)) return "whatsapp";
  return null;
}

/** Where on the page: the nearest data-track-location, else header / footer / page. */
function locationOf(el: Element): string {
  const tagged = el.closest("[data-track-location]");
  if (tagged) return tagged.getAttribute("data-track-location") || "page";
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  return "page";
}

let installed = false;

/** One listener for the whole site: every WhatsApp chat, phone and email link click (B11). */
export function installContactClickTracking(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener(
    "click",
    (event) => {
      try {
        const target = event.target as Element | null;
        const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
        if (!link) return;
        const method = contactMethodOf(link.getAttribute("href") || "");
        if (!method) return;
        trackEvent("contact_click", { method, page_path: canonicalPath(window.location.pathname), location: locationOf(link) });
      } catch {
        // analytics must never break a click
      }
    },
    { capture: true },
  );
}
