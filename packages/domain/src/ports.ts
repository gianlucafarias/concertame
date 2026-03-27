import type { EntityId } from "./common.js";

export interface PaymentsPort {
  authorizePayment(input: {
    requestId: EntityId;
    amountCents: number;
    currency: "EUR";
    idempotencyKey: string;
  }): Promise<{ paymentId: EntityId; status: "authorized" | "pending_review" }>;
}

export interface VerificationPort {
  getPublicationStatus(professionalId: EntityId): Promise<"review" | "listed" | "hidden">;
}

export interface MembershipEligibilityPort {
  canReceiveRequests(professionalId: EntityId): Promise<boolean>;
}
