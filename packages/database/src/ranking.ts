import type { ProfessionalSummary, SearchFilters } from "@concertame/domain";

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

export const scoreProfessional = (
  profile: ProfessionalSummary,
  filters: SearchFilters,
): number => {
  const distanceScore = filters.radiusKm
    ? clamp(1 - profile.distanceKm / filters.radiusKm, 0, 1)
    : clamp(1 - profile.distanceKm / 10, 0, 1);
  const ratingScore = clamp(profile.rating / 5, 0, 1);
  const responseScore = clamp(profile.responseScore / 100, 0, 1);
  const priceScore = filters.maxStartingPriceCents
    ? clamp(1 - profile.startingPriceCents / filters.maxStartingPriceCents, 0, 1)
    : clamp(1 - profile.startingPriceCents / 25000, 0, 1);

  return responseScore * 0.35 + ratingScore * 0.3 + priceScore * 0.2 + distanceScore * 0.15;
};

export const rankProfessionals = (
  profiles: ProfessionalSummary[],
  filters: SearchFilters,
): ProfessionalSummary[] =>
  [...profiles]
    .map((profile) => ({ profile, score: scoreProfessional(profile, filters) }))
    .sort((left, right) => right.score - left.score)
    .map(({ profile }) => profile);
