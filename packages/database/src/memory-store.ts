import type {
  AuthIdentity,
  Booking,
  BookingSlot,
  ClientProfile,
  Conversation,
  Message,
  Notification,
  ProfessionalProfile,
  ProfessionalSummary,
  Quote,
  RequestTimelineEntry,
  SearchFilters,
  ServiceCategory,
  ServiceRequest,
} from "@concertame/domain";
import {
  acceptServiceRequest,
  canOpenConversation,
  confirmBooking,
  createQuote,
  createServiceRequest,
  isProfessionalListed,
  rejectServiceRequest,
} from "@concertame/domain";
import { approveQuote } from "@concertame/domain";
import { createDemoSeed } from "./demo-data.js";
import { rankProfessionals } from "./ranking.js";

export interface AuditLogRecord {
  id: string;
  actorUserId?: string;
  entityType: string;
  entityId: string;
  action: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  createdAt: string;
}

export interface OutboxRecord {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, unknown>;
  availableAt: string;
  processedAt?: string;
  attempts: number;
}

export interface IdempotencyRecord {
  key: string;
  scope: string;
  response: Record<string, unknown>;
  createdAt: string;
}

export interface CreateMessageInput {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderRole: "client" | "professional" | "system";
  body: string;
}

export class MemoryDatabase {
  identities: AuthIdentity[];
  clientProfiles: ClientProfile[];
  categories: ServiceCategory[];
  professionalProfiles: ProfessionalProfile[];
  availabilitySlots: BookingSlot[];
  requests: ServiceRequest[];
  timeline: RequestTimelineEntry[];
  conversations: Conversation[];
  messages: Message[];
  quotes: Quote[];
  bookings: Booking[];
  notifications: Notification[];
  auditLog: AuditLogRecord[];
  outbox: OutboxRecord[];
  idempotencyKeys: IdempotencyRecord[];

  constructor(seed = createDemoSeed()) {
    this.identities = [...seed.identities];
    this.clientProfiles = [...seed.clientProfiles];
    this.categories = [...seed.categories];
    this.professionalProfiles = [...seed.professionalProfiles];
    this.availabilitySlots = [...seed.availabilitySlots];
    this.requests = [...seed.requests];
    this.timeline = [...seed.timeline];
    this.conversations = [...seed.conversations];
    this.messages = [...seed.messages];
    this.quotes = [...seed.quotes];
    this.bookings = [...seed.bookings];
    this.notifications = [...seed.notifications];
    this.auditLog = [];
    this.outbox = [];
    this.idempotencyKeys = [];
  }

  getIdentity(userId: string): AuthIdentity | undefined {
    return this.identities.find((identity) => identity.userId === userId);
  }

  getClientProfile(userId: string): ClientProfile | undefined {
    return this.clientProfiles.find((profile) => profile.userId === userId);
  }

  getProfessionalProfileByUserId(userId: string): ProfessionalProfile | undefined {
    return this.professionalProfiles.find((profile) => profile.userId === userId);
  }

  listCategories(): ServiceCategory[] {
    return [...this.categories];
  }

  listProfessionals(): ProfessionalSummary[] {
    return this.professionalProfiles.filter(isProfessionalListed);
  }

  searchProfessionals(filters: SearchFilters): ProfessionalSummary[] {
    const filtered = this.professionalProfiles.filter((profile) => {
      if (!isProfessionalListed(profile)) return false;
      if (
        filters.categoryIds?.length &&
        !filters.categoryIds.some((categoryId: string) => profile.categoryIds.includes(categoryId))
      ) {
        return false;
      }
      if (filters.neighborhood && profile.neighborhood !== filters.neighborhood) {
        return false;
      }
      if (filters.maxStartingPriceCents && profile.startingPriceCents > filters.maxStartingPriceCents) {
        return false;
      }
      if (filters.minRating && profile.rating < filters.minRating) {
        return false;
      }
      if (filters.radiusKm && profile.distanceKm > filters.radiusKm) {
        return false;
      }
      if (filters.onlyAvailableToday && !profile.nextAvailabilityAt?.startsWith("2026-03-09")) {
        return false;
      }
      return true;
    });

    return rankProfessionals(filtered, filters);
  }

  getProfessionalBySlug(slug: string): ProfessionalProfile | undefined {
    return this.professionalProfiles.find((profile) => profile.slug === slug && isProfessionalListed(profile));
  }

  getProfessionalById(id: string): ProfessionalProfile | undefined {
    return this.professionalProfiles.find((profile) => profile.id === id);
  }

  listAvailability(professionalId: string): BookingSlot[] {
    const bookings = this.bookings.filter(
      (booking) => booking.professionalId === professionalId && booking.status === "confirmed",
    );
    return this.availabilitySlots
      .filter((slot) => slot.professionalId === professionalId)
      .map((slot) => ({
        ...slot,
        available: !bookings.some(
          (booking) =>
            new Date(slot.startAt).getTime() < new Date(booking.endAt).getTime() &&
            new Date(slot.endAt).getTime() > new Date(booking.startAt).getTime(),
        ),
      }));
  }

  listRequestsForUser(userId: string): ServiceRequest[] {
    const professionalProfile = this.getProfessionalProfileByUserId(userId);
    return this.requests.filter(
      (request) => request.clientUserId === userId || request.professionalId === professionalProfile?.id,
    );
  }

  getRequestById(requestId: string): ServiceRequest | undefined {
    return this.requests.find((request) => request.id === requestId);
  }

  getRequestTimeline(requestId: string): RequestTimelineEntry[] {
    return this.timeline.filter((entry) => entry.requestId === requestId);
  }

  getConversationByRequestId(requestId: string): Conversation | undefined {
    return this.conversations.find((conversation) => conversation.requestId === requestId);
  }

  getConversationById(conversationId: string): Conversation | undefined {
    return this.conversations.find((conversation) => conversation.id === conversationId);
  }

  listMessages(conversationId: string): Message[] {
    return this.messages.filter((message) => message.conversationId === conversationId);
  }

  listNotifications(userId: string): Notification[] {
    return this.notifications.filter((notification) => notification.userId === userId);
  }

  getQuoteByRequestId(requestId: string): Quote | undefined {
    return this.quotes.find((quote) => quote.requestId === requestId);
  }

  findIdempotency(scope: string, key?: string): IdempotencyRecord | undefined {
    if (!key) return undefined;
    return this.idempotencyKeys.find((entry) => entry.scope === scope && entry.key === key);
  }

  saveIdempotency(scope: string, key: string, response: Record<string, unknown>): void {
    this.idempotencyKeys.push({
      scope,
      key,
      response,
      createdAt: new Date().toISOString(),
    });
  }

  createRequest(
    input: Parameters<typeof createServiceRequest>[0],
    actorUserId: string,
  ): { request: ServiceRequest; timelineEntry: RequestTimelineEntry } {
    const created = createServiceRequest(input);
    this.requests.push(created.request);
    this.timeline.push(created.timelineEntry);
    this.appendNotification({
      id: `notif-${created.request.id}-created`,
      userId: this.getProfessionalById(created.request.professionalId)?.userId ?? actorUserId,
      topic: "request_status_changed",
      title: "Nueva solicitud recibida",
      body: `Se creó una nueva solicitud: ${created.request.issueTitle}.`,
      link: `/requests/${created.request.id}`,
      createdAt: created.timelineEntry.createdAt,
      payload: { requestId: created.request.id },
    });
    this.recordMutation("service_request", created.request.id, "create", actorUserId, undefined, created.request);
    this.enqueueOutbox("service_request", created.request.id, created.timelineEntry.type, { requestId: created.request.id });
    return created;
  }

  acceptRequest(requestId: string, actorUserId: string, conversationId: string): ServiceRequest {
    const request = this.requireRequest(requestId);
    const accepted = acceptServiceRequest(request, actorUserId, conversationId);
    this.replaceRequest(accepted.request);
    this.conversations.push(accepted.conversation);
    this.timeline.push(accepted.timelineEntry);
    this.appendNotification({
      id: `notif-${requestId}-accepted`,
      userId: accepted.request.clientUserId,
      topic: "request_status_changed",
      title: "Solicitud aceptada",
      body: "El profesional aceptó tu solicitud y ya puedes chatear.",
      link: `/requests/${requestId}/chat`,
      createdAt: accepted.timelineEntry.createdAt,
      payload: { requestId },
    });
    this.recordMutation("service_request", requestId, "accept", actorUserId, request, accepted.request);
    this.enqueueOutbox("service_request", requestId, accepted.timelineEntry.type, { requestId });
    return accepted.request;
  }

  rejectRequest(requestId: string, actorUserId: string): ServiceRequest {
    const request = this.requireRequest(requestId);
    const rejected = rejectServiceRequest(request, actorUserId);
    this.replaceRequest(rejected.request);
    this.timeline.push(rejected.timelineEntry);
    this.appendNotification({
      id: `notif-${requestId}-rejected`,
      userId: rejected.request.clientUserId,
      topic: "request_status_changed",
      title: "Solicitud rechazada",
      body: "El profesional no podrá atender esta solicitud.",
      link: `/requests/${requestId}`,
      createdAt: rejected.timelineEntry.createdAt,
      payload: { requestId },
    });
    this.recordMutation("service_request", requestId, "reject", actorUserId, request, rejected.request);
    this.enqueueOutbox("service_request", requestId, rejected.timelineEntry.type, { requestId });
    return rejected.request;
  }

  createQuote(
    requestId: string,
    input: Parameters<typeof createQuote>[1],
    actorUserId: string,
  ): Quote {
    const request = this.requireRequest(requestId);
    const created = createQuote(request, input, actorUserId);
    this.replaceRequest(created.request);
    this.quotes = this.quotes.filter((quote) => quote.requestId !== requestId);
    this.quotes.push(created.quote);
    this.timeline.push(created.timelineEntry);
    this.appendNotification({
      id: `notif-${requestId}-quote`,
      userId: request.clientUserId,
      topic: "quote_created",
      title: "Presupuesto disponible",
      body: "Ya puedes revisar y aprobar el presupuesto del profesional.",
      link: `/requests/${requestId}/quote`,
      createdAt: created.timelineEntry.createdAt,
      payload: { requestId, quoteId: created.quote.id },
    });
    this.recordMutation("quote", created.quote.id, "create", actorUserId, undefined, created.quote);
    this.enqueueOutbox("quote", created.quote.id, created.timelineEntry.type, { requestId, quoteId: created.quote.id });
    return created.quote;
  }

  approveQuote(requestId: string, actorUserId: string): Quote {
    const request = this.requireRequest(requestId);
    const quote = this.requireQuote(requestId);
    const approved = approveQuote(request, quote, actorUserId);
    this.replaceRequest(approved.request);
    this.replaceQuote(approved.quote);
    this.timeline.push(approved.timelineEntry);
    const professionalUserId = this.getProfessionalById(request.professionalId)?.userId;
    if (professionalUserId) {
      this.appendNotification({
        id: `notif-${requestId}-quote-approved`,
        userId: professionalUserId,
        topic: "quote_approved",
        title: "Presupuesto aprobado",
        body: "El cliente aprobó el presupuesto. Ya puede reservar la visita.",
        link: `/requests/${requestId}`,
        createdAt: approved.timelineEntry.createdAt,
        payload: { requestId, quoteId: quote.id },
      });
    }
    this.recordMutation("quote", quote.id, "approve", actorUserId, quote, approved.quote);
    this.enqueueOutbox("quote", quote.id, approved.timelineEntry.type, { requestId, quoteId: quote.id });
    return approved.quote;
  }

  confirmBooking(requestId: string, slotId: string, actorUserId: string, bookingId: string): Booking {
    const request = this.requireRequest(requestId);
    const slot = this.requireSlot(slotId);
    const existingBookings = this.bookings
      .filter((booking) => booking.professionalId === request.professionalId && booking.status === "confirmed")
      .map((booking) => ({ startAt: booking.startAt, endAt: booking.endAt }));
    const confirmed = confirmBooking(request, slot, existingBookings, actorUserId, bookingId, request.clientUserId);
    this.replaceRequest(confirmed.request);
    this.bookings.push(confirmed.booking);
    this.timeline.push(confirmed.timelineEntry);
    const professionalUserId = this.getProfessionalById(request.professionalId)?.userId;
    this.appendNotification({
      id: `notif-${requestId}-booking-client`,
      userId: request.clientUserId,
      topic: "booking_confirmed",
      title: "Visita confirmada",
      body: `La visita quedó confirmada para ${slot.label}.`,
      link: `/requests/${requestId}`,
      createdAt: confirmed.timelineEntry.createdAt,
      payload: { requestId, bookingId },
    });
    if (professionalUserId) {
      this.appendNotification({
        id: `notif-${requestId}-booking-pro`,
        userId: professionalUserId,
        topic: "booking_confirmed",
        title: "Nueva visita agendada",
        body: `Se confirmó una visita para ${slot.label}.`,
        link: `/requests/${requestId}`,
        createdAt: confirmed.timelineEntry.createdAt,
        payload: { requestId, bookingId },
      });
    }
    this.recordMutation("booking", bookingId, "confirm", actorUserId, undefined, confirmed.booking);
    this.enqueueOutbox("booking", bookingId, confirmed.timelineEntry.type, { requestId, bookingId });
    return confirmed.booking;
  }

  appendMessage(input: CreateMessageInput): Message {
    const conversation = this.requireConversation(input.conversationId);
    const request = this.requireRequest(conversation.requestId);
    if (!canOpenConversation(request)) {
      throw new Error("Chat is not available for the current request status");
    }

    const message: Message = {
      id: input.id,
      conversationId: input.conversationId,
      senderUserId: input.senderUserId,
      senderRole: input.senderRole,
      kind: "text",
      body: input.body,
      createdAt: new Date().toISOString(),
    };
    this.messages.push(message);
    this.replaceConversation({ ...conversation, lastMessageAt: message.createdAt });

    const recipientUserId = conversation.participantUserIds.find(
      (userId: string) => userId !== input.senderUserId,
    );
    if (recipientUserId) {
      this.appendNotification({
        id: `notif-${message.id}`,
        userId: recipientUserId,
        topic: "message_received",
        title: "Nuevo mensaje",
        body: input.body,
        link: `/requests/${request.id}/chat`,
        createdAt: message.createdAt,
        payload: { requestId: request.id, conversationId: input.conversationId },
      });
    }
    this.enqueueOutbox("conversation", input.conversationId, "message.sent", {
      requestId: request.id,
      conversationId: input.conversationId,
      messageId: message.id,
    });
    return message;
  }

  takeOutboxBatch(limit = 10): OutboxRecord[] {
    return this.outbox.filter((event) => !event.processedAt).slice(0, limit);
  }

  markOutboxProcessed(ids: string[]): void {
    const now = new Date().toISOString();
    this.outbox = this.outbox.map((event) =>
      ids.includes(event.id) ? { ...event, processedAt: now, attempts: event.attempts + 1 } : event,
    );
  }

  private requireRequest(requestId: string): ServiceRequest {
    const request = this.getRequestById(requestId);
    if (!request) {
      throw new Error(`Unknown request '${requestId}'`);
    }
    return request;
  }

  private requireQuote(requestId: string): Quote {
    const quote = this.getQuoteByRequestId(requestId);
    if (!quote) {
      throw new Error(`Request '${requestId}' does not have a quote`);
    }
    return quote;
  }

  private requireConversation(conversationId: string): Conversation {
    const conversation = this.getConversationById(conversationId);
    if (!conversation) {
      throw new Error(`Unknown conversation '${conversationId}'`);
    }
    return conversation;
  }

  private requireSlot(slotId: string): BookingSlot {
    const slot = this.availabilitySlots.find((candidate) => candidate.id === slotId);
    if (!slot) {
      throw new Error(`Unknown slot '${slotId}'`);
    }
    return slot;
  }

  private replaceRequest(nextRequest: ServiceRequest): void {
    this.requests = this.requests.map((request) => (request.id === nextRequest.id ? nextRequest : request));
  }

  private replaceQuote(nextQuote: Quote): void {
    this.quotes = this.quotes.map((quote) => (quote.id === nextQuote.id ? nextQuote : quote));
  }

  private replaceConversation(nextConversation: Conversation): void {
    this.conversations = this.conversations.map((conversation) =>
      conversation.id === nextConversation.id ? nextConversation : conversation,
    );
  }

  private appendNotification(notification: Notification): void {
    this.notifications.unshift(notification);
  }

  private enqueueOutbox(
    aggregateType: string,
    aggregateId: string,
    eventType: string,
    payload: Record<string, unknown>,
  ): void {
    this.outbox.push({
      id: `outbox-${aggregateType}-${aggregateId}-${this.outbox.length + 1}`,
      aggregateType,
      aggregateId,
      eventType,
      payload,
      availableAt: new Date().toISOString(),
      attempts: 0,
    });
  }

  private recordMutation(
    entityType: string,
    entityId: string,
    action: string,
    actorUserId: string,
    beforeValue: unknown,
    afterValue: unknown,
  ): void {
    this.auditLog.push({
      id: `audit-${this.auditLog.length + 1}`,
      actorUserId,
      entityType,
      entityId,
      action,
      before: beforeValue ? (beforeValue as Record<string, unknown>) : undefined,
      after: afterValue ? (afterValue as Record<string, unknown>) : undefined,
      createdAt: new Date().toISOString(),
    });
  }
}

export const createMemoryDatabase = (): MemoryDatabase => new MemoryDatabase();
