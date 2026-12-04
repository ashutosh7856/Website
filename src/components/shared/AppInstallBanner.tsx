import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";

const QR_CODE_IMAGE_PATH = "/qr_procounsel.jpg";

export const BANNER_DISMISS_EVENT = "appBannerDismissed";

const DISMISSED_KEY = "pc_app_banner_dismissed_at";
const SHOWN_KEY = "pc_app_banner_shown_at";
const DAY = 24 * 60 * 60 * 1000;
/** Closed by the visitor: stays away this long. */
const DISMISS_FOR_MS = 30 * DAY;
/** Shown (and not closed): at most once in this period. */
const SHOW_EVERY_MS = 7 * DAY;
// Appears only after the visitor has read well into the page, so it never sits
// on top of a hero or the first sections.
const SHOW_AFTER_SCROLL_PX = 1600;

function readTime(key: string): number {
  try {
    return Number(localStorage.getItem(key) || 0);
  } catch {
    return 0;
  }
}

function writeTime(key: string) {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {
    // Storage unavailable (private mode): it simply may show again later.
  }
}

export default function AppInstallBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();
  const isPromoPage = location.pathname === "/promo";

  useEffect(() => {
    const now = Date.now();
    if (now - readTime(DISMISSED_KEY) < DISMISS_FOR_MS) return;
    if (now - readTime(SHOWN_KEY) < SHOW_EVERY_MS) return;
    const onScroll = () => {
      if (window.scrollY < SHOW_AFTER_SCROLL_PX) return;
      setIsVisible(true);
      writeTime(SHOWN_KEY);
      window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    writeTime(DISMISSED_KEY);
    window.dispatchEvent(new CustomEvent(BANNER_DISMISS_EVENT));
  };

  if (!isVisible) {
    return null;
  }

  return (
    <>
      {!isPromoPage && (
        <>
          {/* The mobile variant of this banner was a plain `hidden` block — no
              responsive variant, so it never became visible at any width. It
              still shipped its heading and copy into the HTML of every page,
              duplicating both strings site-wide for crawlers. Removed; the
              desktop card below is the only banner that ever rendered. */}
          <div className="hidden md:flex fixed bottom-6 left-6 z-40 bg-white shadow-xl rounded-lg p-2 max-w-sm border border-gray-100">
            <div className="relative flex gap-4">
              <button
                onClick={handleDismiss}
                className="absolute -top-2 -right-2 p-1 rounded-full hover:cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-500"
                aria-label="Dismiss app download banner"
              >
                <X size={16} />
              </button>

              <div className="shrink-0">
                <SmartImage
                  src={QR_CODE_IMAGE_PATH}
                  alt="Download the app QR code"
                  width={100}
                  height={100}
                  className="w-24 h-24 rounded-md bg-gray-100"
                />
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <h4 className="text-base font-semibold text-gray-800">
                    Exclusive Offers On App!
                  </h4>
                  <p className="text-sm text-gray-600">
                    Experience the features on the app from anywhere!.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
