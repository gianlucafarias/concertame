import type { UserCoordinates } from "@/lib/geolocation";

export type SearchUrgency = "urgent" | "soon" | "flexible" | "";

export interface SearchWizardDraft {
  category?: string;
  problems?: string[];
  description?: string;
  urgency?: SearchUrgency;
  location?: string;
  locationCoords?: UserCoordinates | null;
}
