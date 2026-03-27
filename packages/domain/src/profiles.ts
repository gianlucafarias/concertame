import type { EntityId, GeoPoint } from "./common.js";

export type ProfessionalPublicationStatus = "draft" | "review" | "listed" | "hidden";

export interface ClientProfile {
  userId: EntityId;
  displayName: string;
  phoneNumber?: string;
  neighborhood: string;
  defaultAddress?: string;
}

export interface CoverageArea {
  id: EntityId;
  label: string;
  district: string;
  city: string;
  radiusKm: number;
  center: GeoPoint;
}

export interface ProfessionalCredential {
  id: EntityId;
  title: string;
  detail: string;
  verified: boolean;
}

export interface ProfessionalRateCardItem {
  id: EntityId;
  label: string;
  amountCents: number;
  note?: string;
}

export interface ReviewSnippet {
  id: EntityId;
  authorLabel: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProfessionalSummary {
  id: EntityId;
  userId: EntityId;
  slug: string;
  categoryIds: EntityId[];
  coordinates: GeoPoint;
  displayName: string;
  headline: string;
  neighborhood: string;
  district: string;
  distanceKm: number;
  responseScore: number;
  responseTimeMinutes: number;
  rating: number;
  reviewCount: number;
  startingPriceCents: number;
  publicationStatus: ProfessionalPublicationStatus;
  verified: boolean;
  nextAvailabilityAt?: string;
}

export interface ProfessionalProfile extends ProfessionalSummary {
  biography: string;
  coverageAreas: CoverageArea[];
  credentials: ProfessionalCredential[];
  rateCard: ProfessionalRateCardItem[];
  reviewSnippets: ReviewSnippet[];
}

export const isProfessionalListed = (profile: Pick<ProfessionalSummary, "publicationStatus">): boolean =>
  profile.publicationStatus === "listed";
