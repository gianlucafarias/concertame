import type { EntityId } from "./common.js";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface AvailabilityRule {
  id: EntityId;
  professionalId: EntityId;
  weekday: Weekday;
  startMinute: number;
  endMinute: number;
  slotDurationMinutes: number;
  timezone: string;
}

export interface AvailabilityException {
  id: EntityId;
  professionalId: EntityId;
  startAt: string;
  endAt: string;
  kind: "blocked" | "override";
}

export interface BookingSlot {
  id: EntityId;
  professionalId: EntityId;
  startAt: string;
  endAt: string;
  timezone: string;
  available: boolean;
  label: string;
}

export interface SlotInterval {
  startAt: string;
  endAt: string;
}

export const hasBookingConflict = (existingSlots: SlotInterval[], candidate: SlotInterval): boolean => {
  const candidateStart = new Date(candidate.startAt).getTime();
  const candidateEnd = new Date(candidate.endAt).getTime();
  return existingSlots.some((slot) => {
    const start = new Date(slot.startAt).getTime();
    const end = new Date(slot.endAt).getTime();
    return candidateStart < end && candidateEnd > start;
  });
};
