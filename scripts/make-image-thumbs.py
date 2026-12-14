"""Write small WebP copies of the counsellor photos and blog images.

The site shows 800px counsellor photos at 48-240px and 1500px+ blog images
(up to 2 MB) at about 300px. This script writes resized copies next to the
originals in the Firebase Storage bucket:

    thumbs/w<width>/<original path>.webp

and src/lib/imageThumbs.ts points the <img> tags at them (falling back to the
original when a copy is missing). Originals are never changed or deleted.

Run it again after new uploads; it skips copies that are already up to date
(each copy records the generation of the original it was made from).

    FIREBASE_CREDENTIALS_PATH=D:/keys/procounsel-firebase.json \
        python -I scripts/make-image-thumbs.py [--dry-run] [--force]

Needs google-cloud-storage and Pillow.
"""

from __future__ import annotations

import argparse
import io
import os
import sys

from google.cloud import storage
from PIL import Image, ImageOps

BUCKET = "procounsellor-71824.firebasestorage.app"

# Keep in step with THUMB_WIDTHS in src/lib/imageThumbs.ts.
WIDTHS: dict[str, tuple[int, ...]] = {
    "counsellors/": (160, 480),
    "Blogs/": (640, 1280),
    "public-uploads/": (1280,),
}
IMAGE_EXT = (".jpg", ".jpeg", ".png", ".webp")
CACHE_CONTROL = "public, max-age=31536000, immutable"  # upload names carry a timestamp
QUALITY = 80


def thumb_name(name: str, width: int) -> str:
    return f"thumbs/w{width}/{name}.webp"


def resize(data: bytes, widths: list[int]) -> dict[int, bytes]:
    img = Image.open(io.BytesIO(data))
    img = ImageOps.exif_transpose(img)
    img = img.convert("RGBA" if img.mode in ("RGBA", "LA", "P") else "RGB")
    out: dict[int, bytes] = {}
    for w in widths:
        # Never upscale: a smaller original is re-encoded at its own size so the copy still exists.
        im = img if img.width <= w else img.resize((w, max(1, round(img.height * w / img.width))), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=QUALITY, method=6)
        out[w] = buf.getvalue()
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--dry-run", action="store_true", help="list what would be written")
    ap.add_argument("--force", action="store_true", help="rewrite copies that are up to date")
    args = ap.parse_args()

    key = os.environ.get("FIREBASE_CREDENTIALS_PATH")
    if not key:
        print("Set FIREBASE_CREDENTIALS_PATH to the service-account key file.", file=sys.stderr)
        return 2
    client = storage.Client.from_service_account_json(key)
    bucket = client.bucket(BUCKET)

    done = {b.name: (b.metadata or {}).get("source-generation") for b in client.list_blobs(bucket, prefix="thumbs/")}
    made = skipped = failed = 0
    before = after = 0
    for prefix, widths in WIDTHS.items():
        for blob in client.list_blobs(bucket, prefix=prefix):
            if not blob.name.lower().endswith(IMAGE_EXT):
                continue
            todo = [w for w in widths if args.force or done.get(thumb_name(blob.name, w)) != str(blob.generation)]
            if not todo:
                skipped += 1
                continue
            if args.dry_run:
                print("would write", ", ".join(thumb_name(blob.name, w) for w in todo))
                made += 1
                continue
            try:
                copies = resize(blob.download_as_bytes(), todo)
            except Exception as e:  # a corrupt or odd upload: leave it on the original
                print(f"skip {blob.name}: {type(e).__name__}: {e}")
                failed += 1
                continue
            for w, data in copies.items():
                out = bucket.blob(thumb_name(blob.name, w))
                out.cache_control = CACHE_CONTROL
                out.metadata = {"source-generation": str(blob.generation)}
                out.upload_from_string(data, content_type="image/webp", predefined_acl="publicRead")
            before += blob.size or 0
            after += len(copies[max(copies)])
            made += 1
    print(f"images updated: {made}, already up to date: {skipped}, failed: {failed}")
    if before:
        print(f"largest copy vs original: {after / 1e6:.1f} MB vs {before / 1e6:.1f} MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
