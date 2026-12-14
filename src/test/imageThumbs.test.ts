import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { IMAGE_BUCKET_URL, THUMB_WIDTHS, thumbBlogHtml, thumbImgProps, thumbUrl } from "@/lib/imageThumbs";

const photo = `${IMAGE_BUCKET_URL}counsellors/9470988669/1787559832646photo.jpg`;
const cover = `${IMAGE_BUCKET_URL}Blogs/ry9atM8lcCZXEoKRKVrW/image_1776446660486.png`;

describe("thumbUrl", () => {
  it("picks the smallest copy wide enough, else the largest", () => {
    expect(thumbUrl(photo, 96)).toBe(`${IMAGE_BUCKET_URL}thumbs/w160/counsellors/9470988669/1787559832646photo.jpg.webp`);
    expect(thumbUrl(photo, 280)).toBe(`${IMAGE_BUCKET_URL}thumbs/w480/counsellors/9470988669/1787559832646photo.jpg.webp`);
    expect(thumbUrl(photo, 2000)).toContain("/thumbs/w480/");
    expect(thumbUrl(cover, 600)).toBe(`${IMAGE_BUCKET_URL}thumbs/w640/Blogs/ry9atM8lcCZXEoKRKVrW/image_1776446660486.png.webp`);
  });

  it("leaves everything else alone", () => {
    expect(thumbUrl("/logo.svg", 100)).toBeNull();
    expect(thumbUrl("https://ui-avatars.com/api/?name=A", 100)).toBeNull();
    expect(thumbUrl(`${IMAGE_BUCKET_URL}college/X/banner/b.jpg`, 100)).toBeNull(); // folder without copies
    expect(thumbUrl(`${IMAGE_BUCKET_URL}counsellors/1/doc.pdf`, 100)).toBeNull();
    expect(thumbUrl(undefined, 100)).toBeNull();
    expect(thumbImgProps("/logo.svg", 48)).toEqual({ src: "/logo.svg" });
  });

  it("keeps the original as data-full for the fallback", () => {
    expect(thumbImgProps(photo, 48)).toEqual({ src: thumbUrl(photo, 96), "data-full": photo });
  });

  it("rewrites bucket images inside a blog body only", () => {
    const body = `<p><img src="${IMAGE_BUCKET_URL}public-uploads/a_1.jpg"></p><img alt="x" src="https://example.org/b.jpg">`;
    const out = thumbBlogHtml(body);
    expect(out).toContain(`src="${IMAGE_BUCKET_URL}thumbs/w1280/public-uploads/a_1.jpg.webp" data-full="${IMAGE_BUCKET_URL}public-uploads/a_1.jpg"`);
    expect(out).toContain('src="https://example.org/b.jpg"');
    expect(thumbBlogHtml(out)).toBe(out); // idempotent
  });

  it("uses the same widths as the generator script", () => {
    const py = readFileSync(join(process.cwd(), "scripts", "make-image-thumbs.py"), "utf8");
    for (const [folder, widths] of Object.entries(THUMB_WIDTHS)) {
      const m = py.match(new RegExp(`"${folder.replace("/", "\\/")}": \\(([^)]*)\\)`));
      expect(m, folder).not.toBeNull();
      expect(m![1].split(",").map((s) => s.trim()).filter(Boolean).map(Number)).toEqual([...widths]);
    }
  });
});

describe("index.html fallback", () => {
  it("swaps a failed copy for the original before React's onError sees it", () => {
    const html = readFileSync(join(process.cwd(), "index.html"), "utf8");
    const script = html.match(/<script>\s*((?:\/\/[^\n]*\n\s*)*if \(navigator\.userAgent !== "ReactSnap"\) document\.addEventListener\("error"[\s\S]*?)<\/script>/)?.[1];
    expect(script).toBeTruthy(); // and never in the prerender, where every third-party image "fails"
    const remove = document.addEventListener.bind(document);
    let handler: EventListener | null = null;
    document.addEventListener = ((type: string, fn: EventListener, capture?: boolean) => {
      if (type === "error" && capture) handler = fn;
      remove(type, fn, capture);
    }) as typeof document.addEventListener;
    try {
      new Function(script!)();
    } finally {
      document.addEventListener = remove;
    }
    const img = document.createElement("img");
    img.setAttribute("data-full", photo);
    img.src = thumbUrl(photo, 96)!;
    document.body.appendChild(img);
    let reactSaw = 0;
    img.addEventListener("error", () => reactSaw++);
    img.dispatchEvent(new Event("error"));
    expect(img.src).toBe(photo);
    expect(reactSaw).toBe(0);
    img.dispatchEvent(new Event("error")); // the original fails too: now the page's own handler runs
    expect(reactSaw).toBe(1);
    document.removeEventListener("error", handler!, true);
    img.remove();
  });
});
