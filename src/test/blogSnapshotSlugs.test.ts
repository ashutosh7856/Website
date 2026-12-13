import { describe, expect, it, vi } from "vitest";
import { BLOGS_SNAPSHOT } from "@/data/blogsSnapshot";

vi.mock("@/api/blogs", async (orig) => {
  const mod = await orig<typeof import("@/api/blogs")>();
  return {
    ...mod,
    fetchBlogsList: vi.fn(async () =>
      BLOGS_SNAPSHOT.map((b) => ({ ...b, slug: "derived-from-title" })),
    ),
  };
});

import { fetchBlogsListWithSnapshotSlugs } from "@/hooks/useBlogs";

describe("blog list slugs", () => {
  it("uses the real slug from the snapshot, not one derived from the title", async () => {
    const rows = await fetchBlogsListWithSnapshotSlugs();
    expect(rows.map((r) => r.slug)).toEqual(BLOGS_SNAPSHOT.map((b) => b.slug));
    expect(rows.map((r) => r.slug)).toContain("neet-2026-mbbs-cutoff-government-colleges-mcc-round-wise");
  });
});
