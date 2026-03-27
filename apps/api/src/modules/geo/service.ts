import type { SearchFilters } from "@concertame/domain";

export const normalizeSearchFilters = (
  query: Partial<Record<keyof SearchFilters | "categoryId", string>>,
): SearchFilters => {
  const categoryIds = query.categoryId ? [query.categoryId] : undefined;
  return {
    categoryIds,
    neighborhood: query.neighborhood,
    radiusKm: query.radiusKm ? Number(query.radiusKm) : undefined,
    urgency: query.urgency as SearchFilters["urgency"],
    maxStartingPriceCents: query.maxStartingPriceCents ? Number(query.maxStartingPriceCents) : undefined,
    minRating: query.minRating ? Number(query.minRating) : undefined,
    onlyAvailableToday: query.onlyAvailableToday === "true",
  };
};
