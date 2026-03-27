import type { EntityId } from "./common.js";

export type RequestUrgency = "urgent" | "today" | "scheduled";

export interface ServiceCategory {
  id: EntityId;
  slug: string;
  label: string;
  description: string;
  active: boolean;
}

export interface SearchFilters {
  categoryIds?: EntityId[];
  neighborhood?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  urgency?: RequestUrgency;
  maxStartingPriceCents?: number;
  minRating?: number;
  onlyAvailableToday?: boolean;
}
