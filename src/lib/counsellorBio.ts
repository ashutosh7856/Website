/**
 * Counsellors whose bio is a copy of another counsellor's (same first 150
 * characters, ignoring case and spacing). Their profiles are duplicates of
 * each other, so they are treated like profiles with no bio: noindex and out
 * of the sitemap. Same rule as `sharedBio` in scripts/generate-content-snapshot.mjs.
 */
export function sharedBioIds(bios: Record<string, string>): Set<string> {
  const key = (t: string) => t.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 150);
  const counts = new Map<string, number>();
  for (const bio of Object.values(bios)) if (key(bio)) counts.set(key(bio), (counts.get(key(bio)) ?? 0) + 1);
  return new Set(Object.entries(bios).filter(([, bio]) => key(bio) && (counts.get(key(bio)) ?? 0) > 1).map(([id]) => id));
}
