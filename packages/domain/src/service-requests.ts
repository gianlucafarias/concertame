import type { BookingSlot, SlotInterval } from "./availability.js";
import type { EntityId, Money } from "./common.js";
import { isoNow } from "./common.js";
import type { Conversation } from "./conversations.js";
import type { RequestUrgency } from "./catalog.js";

export type ServiceRequestStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "quoted"
  | "approved"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "expired"
  | "disputed";

export type QuoteStatus = "draft" | "sent" | "approved" | "rejected" | "expired";

export type BookingStatus = "proposed" | "confirmed" | "cancelled" | "completed";

export interface QuoteLineItem {
  id: EntityId;
  label: string;
  detail: string;
  amountCents: number;
}

export interface Quote {
  id: EntityId;
  requestId: EntityId;
  professionalId: EntityId;
  status: QuoteStatus;
  total: Money;
  scope: string;
  notes?: string;
  lineItems: QuoteLineItem[];
  expiresAt: string;
  createdAt: string;
  approvedAt?: string;
}

export interface Booking {
  id: EntityId;
  requestId: EntityId;
  professionalId: EntityId;
  clientUserId: EntityId;
  status: BookingStatus;
  startAt: string;
  endAt: string;
  timezone: string;
  createdAt: string;
}

export interface RequestTimelineEntry {
  id: EntityId;
  requestId: EntityId;
  type:
    | "service_request.created"
    | "service_request.accepted"
    | "service_request.rejected"
    | "quote.created"
    | "quote.approved"
    | "booking.confirmed"
    | "message.sent";
  title: string;
  description: string;
  actorUserId: EntityId;
  createdAt: string;
}

export interface ServiceRequest {
  id: EntityId;
  clientUserId: EntityId;
  professionalId: EntityId;
  categoryId: EntityId;
  urgency: RequestUrgency;
  serviceAddress: string;
  neighborhood: string;
  issueTitle: string;
  details: string;
  intakeSummary: string;
  requestedWindow: string;
  status: ServiceRequestStatus;
  createdAt: string;
  updatedAt: string;
  conversationId?: EntityId;
  quoteId?: EntityId;
  bookingId?: EntityId;
  acceptedAt?: string;
}

export interface CreateServiceRequestInput {
  id: EntityId;
  clientUserId: EntityId;
  professionalId: EntityId;
  categoryId: EntityId;
  urgency: RequestUrgency;
  serviceAddress: string;
  neighborhood: string;
  issueTitle: string;
  details: string;
  intakeSummary: string;
  requestedWindow: string;
}

export interface CreateQuoteInput {
  id: EntityId;
  requestId: EntityId;
  professionalId: EntityId;
  expiresAt: string;
  scope: string;
  notes?: string;
  lineItems: QuoteLineItem[];
}

export interface DomainEvent<TType extends string, TPayload extends object> {
  type: TType;
  payload: TPayload;
  occurredAt: string;
}

const transitionError = (from: string, to: string): Error =>
  new Error(`Invalid service request transition from '${from}' to '${to}'`);

export const createServiceRequest = (
  input: CreateServiceRequestInput,
  now = isoNow(),
): { request: ServiceRequest; timelineEntry: RequestTimelineEntry } => {
  const request: ServiceRequest = {
    ...input,
    status: "requested",
    createdAt: now,
    updatedAt: now,
  };

  return {
    request,
    timelineEntry: {
      id: `${input.id}:created`,
      requestId: input.id,
      type: "service_request.created",
      title: "Solicitud creada",
      description: "La solicitud fue registrada y enviada al profesional.",
      actorUserId: input.clientUserId,
      createdAt: now,
    },
  };
};

export const canOpenConversation = (request: Pick<ServiceRequest, "status">): boolean =>
  ["accepted", "quoted", "approved", "scheduled", "in_progress", "completed", "disputed"].includes(request.status);

export const acceptServiceRequest = (
  request: ServiceRequest,
  actorUserId: EntityId,
  conversationId: EntityId,
  now = isoNow(),
): { request: ServiceRequest; conversation: Conversation; timelineEntry: RequestTimelineEntry } => {
  if (request.status !== "requested") {
    throw transitionError(request.status, "accepted");
  }

  const nextRequest: ServiceRequest = {
    ...request,
    status: "accepted",
    conversationId,
    acceptedAt: now,
    updatedAt: now,
  };

  return {
    request: nextRequest,
    conversation: {
      id: conversationId,
      requestId: request.id,
      participantUserIds: [request.clientUserId, request.professionalId],
      status: "open",
      openedAt: now,
      lastMessageAt: now,
    },
    timelineEntry: {
      id: `${request.id}:accepted`,
      requestId: request.id,
      type: "service_request.accepted",
      title: "Solicitud aceptada",
      description: "El profesional aceptó la solicitud y se abrió la conversación.",
      actorUserId,
      createdAt: now,
    },
  };
};

export const rejectServiceRequest = (
  request: ServiceRequest,
  actorUserId: EntityId,
  now = isoNow(),
): { request: ServiceRequest; timelineEntry: RequestTimelineEntry } => {
  if (request.status !== "requested") {
    throw transitionError(request.status, "rejected");
  }

  return {
    request: {
      ...request,
      status: "rejected",
      updatedAt: now,
    },
    timelineEntry: {
      id: `${request.id}:rejected`,
      requestId: request.id,
      type: "service_request.rejected",
      title: "Solicitud rechazada",
      description: "El profesional rechazó la solicitud.",
      actorUserId,
      createdAt: now,
    },
  };
};

export const createQuote = (
  request: ServiceRequest,
  input: CreateQuoteInput,
  actorUserId: EntityId,
  now = isoNow(),
): { request: ServiceRequest; quote: Quote; timelineEntry: RequestTimelineEntry } => {
  if (!["accepted", "quoted"].includes(request.status)) {
    throw transitionError(request.status, "quoted");
  }

  const totalAmountCents = input.lineItems.reduce((sum, item) => sum + item.amountCents, 0);
  const quote: Quote = {
    ...input,
    status: "sent",
    total: {
      amountCents: totalAmountCents,
      currency: "EUR",
    },
    createdAt: now,
  };

  return {
    request: {
      ...request,
      status: "quoted",
      quoteId: quote.id,
      updatedAt: now,
    },
    quote,
    timelineEntry: {
      id: `${request.id}:quoted`,
      requestId: request.id,
      type: "quote.created",
      title: "Presupuesto emitido",
      description: "Se emitió un presupuesto para la solicitud.",
      actorUserId,
      createdAt: now,
    },
  };
};

export const approveQuote = (
  request: ServiceRequest,
  quote: Quote,
  actorUserId: EntityId,
  now = isoNow(),
): { request: ServiceRequest; quote: Quote; timelineEntry: RequestTimelineEntry } => {
  if (request.status !== "quoted") {
    throw transitionError(request.status, "approved");
  }

  if (quote.status !== "sent") {
    throw new Error(`Quote '${quote.id}' cannot be approved from status '${quote.status}'`);
  }

  return {
    request: {
      ...request,
      status: "approved",
      updatedAt: now,
    },
    quote: {
      ...quote,
      status: "approved",
      approvedAt: now,
    },
    timelineEntry: {
      id: `${request.id}:quote-approved`,
      requestId: request.id,
      type: "quote.approved",
      title: "Presupuesto aprobado",
      description: "El cliente aprobó el presupuesto y se habilitó la reserva.",
      actorUserId,
      createdAt: now,
    },
  };
};

export const confirmBooking = (
  request: ServiceRequest,
  slot: BookingSlot,
  existingBookings: SlotInterval[],
  actorUserId: EntityId,
  bookingId: EntityId,
  clientUserId: EntityId,
  now = isoNow(),
): { request: ServiceRequest; booking: Booking; timelineEntry: RequestTimelineEntry } => {
  if (!["approved", "scheduled"].includes(request.status)) {
    throw transitionError(request.status, "scheduled");
  }

  const hasConflict = existingBookings.some((existing) => {
    const slotStart = new Date(slot.startAt).getTime();
    const slotEnd = new Date(slot.endAt).getTime();
    const existingStart = new Date(existing.startAt).getTime();
    const existingEnd = new Date(existing.endAt).getTime();
    return slotStart < existingEnd && slotEnd > existingStart;
  });

  if (hasConflict) {
    throw new Error("Selected slot conflicts with an existing booking");
  }

  const booking: Booking = {
    id: bookingId,
    requestId: request.id,
    professionalId: request.professionalId,
    clientUserId,
    status: "confirmed",
    startAt: slot.startAt,
    endAt: slot.endAt,
    timezone: slot.timezone,
    createdAt: now,
  };

  return {
    request: {
      ...request,
      status: "scheduled",
      bookingId: booking.id,
      updatedAt: now,
    },
    booking,
    timelineEntry: {
      id: `${request.id}:booking-confirmed`,
      requestId: request.id,
      type: "booking.confirmed",
      title: "Visita confirmada",
      description: "Se confirmó una franja horaria para el servicio.",
      actorUserId,
      createdAt: now,
    },
  };
};
