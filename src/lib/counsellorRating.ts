/**
 * A counsellor's star rating, or 0 when nobody has rated them yet.
 *
 * The API gives new counsellors a default rating (4 or 5) with
 * numberOfRatings 0. Showing that as "4.0 ★" next to "No reviews yet" is a
 * score no student gave, so every public card and profile goes through this:
 * no ratings, no stars (cards hide the badge at 0).
 */
export function realRating(c: { rating?: number | null; numberOfRatings?: string | number | null } | null | undefined): number {
  if (!c) return 0;
  const count = Number(c.numberOfRatings ?? 0);
  const rating = Number(c.rating ?? 0);
  return Number.isFinite(count) && count > 0 && Number.isFinite(rating) && rating > 0 ? rating : 0;
}
