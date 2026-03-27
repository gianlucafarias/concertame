import type { BookingSlot, ProfessionalProfile, ProfessionalSummary, ServiceCategory } from "@concertame/domain";
import { AlertTriangle, Wrench, Zap, Wind, Hammer, type LucideIcon } from "lucide-react";

export interface MarketplaceProfessional {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  headline: string;
  categoryIds: string[];
  rating: number;
  reviews: number;
  rate: number;
  distanceKm: number;
  distance: string;
  available: string;
  nextAvailabilityAt?: string;
  verified: boolean;
  avatar: string;
  lat: number;
  lng: number;
  responseTime: string;
  neighborhood: string;
  district: string;
}

export interface MarketplaceAvailabilityDay {
  id: string;
  label: string;
  isoDate: string;
  slots: Array<{
    id: string;
    label: string;
    startAt: string;
    endAt: string;
  }>;
}

export interface MarketplaceUserLocation {
  latitude: number;
  longitude: number;
}

export const SUPPORTED_MARKETPLACE_CATEGORIES = [
  "Fontanería",
  "Electricidad",
  "Climatización",
] as const;

export const DEMO_POPULAR_LOCATIONS = [
  "Barcelona, Eixample",
  "Barcelona, Gràcia",
  "Barcelona, Sant Martí",
] as const;

export const DEMO_LOCATION_PLACEHOLDER = "Ej: Carrer de Muntaner 125, Barcelona";

const SUPPORTED_CATEGORY_SET = new Set<string>(SUPPORTED_MARKETPLACE_CATEGORIES);

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Plomería: Wrench,
  Fontanería: Wrench,
  Electricidad: Zap,
  HVAC: Wind,
  Climatización: Wind,
  Urgente: AlertTriangle,
};

const distanceFormatter = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});

const timeFormatter = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
});

const fullDateFormatter = new Intl.DateTimeFormat("es-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const initialsFromName = (value: string): string =>
  value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

const relativeDateLabel = (isoDate: string): string => {
  const today = new Date();
  const target = new Date(isoDate);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const dayDiff = Math.round((startOfTarget - startOfToday) / 86_400_000);
  if (dayDiff === 0) return "Hoy";
  if (dayDiff === 1) return "Mañana";
  return fullDateFormatter.format(target);
};

export const getCategoryIcon = (label: string): LucideIcon => CATEGORY_ICON_MAP[label] ?? Hammer;

export const normalizeCategoryLabel = (value?: string): string | undefined => {
  if (!value) return undefined;
  if (value === "Plomería") return "Fontanería";
  if (value === "HVAC") return "Climatización";
  return value;
};

export const sanitizeSupportedCategoryLabel = (value?: string | null): string | null => {
  const normalized = normalizeCategoryLabel(value ?? undefined);
  if (!normalized || !SUPPORTED_CATEGORY_SET.has(normalized)) {
    return null;
  }
  return normalized;
};

export const mapUrgencyForApi = (value?: string): "urgent" | "today" | "scheduled" | undefined => {
  if (!value) return undefined;
  if (value === "urgent") return "urgent";
  if (value === "soon") return "today";
  return "scheduled";
};

export const normalizeNeighborhood = (value?: string): string | undefined => {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized.includes("eixample")) return "Eixample";
  if (normalized.includes("gracia") || normalized.includes("gràcia")) return "Gràcia";
  if (normalized.includes("sant marti") || normalized.includes("sant martí") || normalized.includes("poblenou")) return "Sant Martí";
  return undefined;
};

const categoryLabelFromIds = (categoryIds: string[], categories: ServiceCategory[]): string => {
  const category = categories.find((candidate) => categoryIds.includes(candidate.id));
  return category?.label ?? "Servicio general";
};

const formatAvailabilityLabel = (isoDate?: string): string => {
  if (!isoDate) return "Sin huecos publicados";
  return `${relativeDateLabel(isoDate)} · ${timeFormatter.format(new Date(isoDate))}`;
};

export const mapProfessionalSummaryToMarketplace = (
  professional: ProfessionalSummary,
  categories: ServiceCategory[],
): MarketplaceProfessional => ({
  id: professional.id,
  slug: professional.slug,
  name: professional.displayName,
  specialty: categoryLabelFromIds(professional.categoryIds, categories),
  headline: professional.headline,
  categoryIds: professional.categoryIds,
  rating: professional.rating,
  reviews: professional.reviewCount,
  rate: Math.round(professional.startingPriceCents / 100),
  distanceKm: professional.distanceKm,
  distance: `${distanceFormatter.format(professional.distanceKm)} km`,
  available: formatAvailabilityLabel(professional.nextAvailabilityAt),
  nextAvailabilityAt: professional.nextAvailabilityAt,
  verified: professional.verified,
  avatar: initialsFromName(professional.displayName),
  lat: professional.coordinates.latitude,
  lng: professional.coordinates.longitude,
  responseTime: `~${professional.responseTimeMinutes} min`,
  neighborhood: professional.neighborhood,
  district: professional.district,
});

export const mapProfessionalProfileToMarketplace = (
  professional: ProfessionalProfile,
  categories: ServiceCategory[],
): MarketplaceProfessional =>
  mapProfessionalSummaryToMarketplace(professional, categories);

const toRadians = (value: number): number => (value * Math.PI) / 180;

export const calculateDistanceKm = (
  from: MarketplaceUserLocation,
  to: MarketplaceUserLocation,
): number => {
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const latitudeStart = toRadians(from.latitude);
  const latitudeEnd = toRadians(to.latitude);

  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeStart) * Math.cos(latitudeEnd) * Math.sin(longitudeDelta / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

export const withRealUserDistance = (
  professional: MarketplaceProfessional,
  userLocation: MarketplaceUserLocation,
): MarketplaceProfessional => {
  const distanceKm = calculateDistanceKm(userLocation, {
    latitude: professional.lat,
    longitude: professional.lng,
  });

  return {
    ...professional,
    distanceKm,
    distance: `${distanceFormatter.format(distanceKm)} km`,
  };
};

export const groupAvailabilitySlots = (slots: BookingSlot[]): MarketplaceAvailabilityDay[] => {
  const groups = new Map<string, MarketplaceAvailabilityDay>();

  for (const slot of slots.filter((candidate) => candidate.available)) {
    const label = relativeDateLabel(slot.startAt);
    const isoDate = slot.startAt.slice(0, 10);
    const existing = groups.get(isoDate) ?? {
      id: isoDate,
      isoDate,
      label,
      slots: [],
    };

    existing.slots.push({
      id: slot.id,
      label: timeFormatter.format(new Date(slot.startAt)),
      startAt: slot.startAt,
      endAt: slot.endAt,
    });
    groups.set(isoDate, existing);
  }

  return [...groups.values()]
    .sort((left, right) => left.isoDate.localeCompare(right.isoDate))
    .map((group) => ({
      ...group,
      slots: [...group.slots].sort((left, right) => left.startAt.localeCompare(right.startAt)),
    }));
};
