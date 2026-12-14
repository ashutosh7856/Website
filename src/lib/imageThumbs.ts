/**
 * Small WebP copies of the counsellor photos and blog images in Firebase
 * Storage. The originals are 800px photos and 1500px+ blog images (up to
 * 2 MB) shown at 48-300px; scripts/make-image-thumbs.py writes resized copies
 * to `thumbs/w<width>/<original path>.webp` in the same bucket.
 *
 * A copy can be missing (an upload made after the script last ran), so every
 * <img> that uses one also carries the original in `data-full`. The inline
 * handler in index.html swaps it in on a load error, before React hydrates
 * and before any onError placeholder logic runs.
 */
export const IMAGE_BUCKET_URL = "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/";

/** Widths generated per folder. Keep in step with WIDTHS in scripts/make-image-thumbs.py. */
export const THUMB_WIDTHS: Readonly<Record<string, readonly number[]>> = {
  "counsellors/": [160, 480],
  "Blogs/": [640, 1280],
  "public-uploads/": [1280],
};

const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

/**
 * The URL of the smallest generated copy at least `pixels` wide (else the
 * largest), or null when `url` is not a bucket image we make copies of.
 */
export function thumbUrl(url: string | null | undefined, pixels: number): string | null {
  if (!url || !url.startsWith(IMAGE_BUCKET_URL)) return null;
  const path = url.slice(IMAGE_BUCKET_URL.length).split(/[?#]/)[0];
  if (!IMAGE_EXT.test(path)) return null;
  const folder = Object.keys(THUMB_WIDTHS).find((f) => path.startsWith(f));
  if (!folder) return null;
  const widths = THUMB_WIDTHS[folder];
  const width = widths.find((w) => w >= pixels) ?? widths[widths.length - 1];
  return `${IMAGE_BUCKET_URL}thumbs/w${width}/${path}.webp`;
}

/**
 * Props for an <img> shown `cssWidth` CSS pixels wide: the copy sized for a
 * 2x screen, with the original as the fallback. Other URLs pass through.
 */
export function thumbImgProps(url: string, cssWidth: number): { src: string; "data-full"?: string } {
  const thumb = thumbUrl(url, cssWidth * 2);
  return thumb ? { src: thumb, "data-full": url } : { src: url };
}

/** Point the bucket images inside a blog body at their copies (same fallback). */
export function thumbBlogHtml(html: string, cssWidth = 720): string {
  return html.replace(/<img\b([^>]*?)\bsrc="([^"]+)"/gi, (whole, before: string, src: string) => {
    const thumb = thumbUrl(src.replace(/&amp;/g, "&"), cssWidth * 2);
    return thumb && !/data-full=/.test(before) ? `<img${before}src="${thumb}" data-full="${src}"` : whole;
  });
}
