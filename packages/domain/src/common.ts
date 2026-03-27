export type EntityId = string;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface Money {
  amountCents: number;
  currency: "EUR";
}

export interface AuditStamp {
  at: string;
  actorUserId: EntityId;
}

export const isoNow = (date = new Date()): string => date.toISOString();
