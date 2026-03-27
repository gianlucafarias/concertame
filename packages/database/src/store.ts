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

export type MaybePromise<T> = T | Promise<T>;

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

export interface AppStore {
  getIdentity(userId: string): MaybePromise<AuthIdentity | undefined>;
  getClientProfile(userId: string): MaybePromise<ClientProfile | undefined>;
  getProfessionalProfileByUserId(userId: string): MaybePromise<ProfessionalProfile | undefined>;
  listCategories(): MaybePromise<ServiceCategory[]>;
  listProfessionals(): MaybePromise<ProfessionalSummary[]>;
  searchProfessionals(filters: SearchFilters): MaybePromise<ProfessionalSummary[]>;
  getProfessionalBySlug(slug: string): MaybePromise<ProfessionalProfile | undefined>;
  getProfessionalById(id: string): MaybePromise<ProfessionalProfile | undefined>;
  listAvailability(professionalId: string): MaybePromise<BookingSlot[]>;
  listRequestsForUser(userId: string): MaybePromise<ServiceRequest[]>;
  getRequestById(requestId: string): MaybePromise<ServiceRequest | undefined>;
  getRequestTimeline(requestId: string): MaybePromise<RequestTimelineEntry[]>;
  getConversationByRequestId(requestId: string): MaybePromise<Conversation | undefined>;
  getConversationById(conversationId: string): MaybePromise<Conversation | undefined>;
  listMessages(conversationId: string): MaybePromise<Message[]>;
  listNotifications(userId: string): MaybePromise<Notification[]>;
  getQuoteByRequestId(requestId: string): MaybePromise<Quote | undefined>;
  findIdempotency(scope: string, key?: string): MaybePromise<IdempotencyRecord | undefined>;
  saveIdempotency(scope: string, key: string, response: Record<string, unknown>): MaybePromise<void>;
  createRequest(
    input: Parameters<AppStoreCreateRequest>[0],
    actorUserId: string,
  ): MaybePromise<{ request: ServiceRequest; timelineEntry: RequestTimelineEntry }>;
  acceptRequest(requestId: string, actorUserId: string, conversationId: string): MaybePromise<ServiceRequest>;
  rejectRequest(requestId: string, actorUserId: string): MaybePromise<ServiceRequest>;
  createQuote(
    requestId: string,
    input: Parameters<AppStoreCreateQuote>[1],
    actorUserId: string,
  ): MaybePromise<Quote>;
  approveQuote(requestId: string, actorUserId: string): MaybePromise<Quote>;
  confirmBooking(requestId: string, slotId: string, actorUserId: string, bookingId: string): MaybePromise<Booking>;
  appendMessage(input: CreateMessageInput): MaybePromise<Message>;
  takeOutboxBatch(limit?: number): MaybePromise<OutboxRecord[]>;
  markOutboxProcessed(ids: string[]): MaybePromise<void>;
  close?(): MaybePromise<void>;
}

export type AppStoreCreateRequest = (
  input: {
    id: string;
    clientUserId: string;
    professionalId: string;
    categoryId: string;
    urgency: "urgent" | "today" | "scheduled";
    serviceAddress: string;
    neighborhood: string;
    issueTitle: string;
    details: string;
    intakeSummary: string;
    requestedWindow: string;
  },
  actorUserId: string,
) => { request: ServiceRequest; timelineEntry: RequestTimelineEntry };

export type AppStoreCreateQuote = (
  requestId: string,
  input: {
    id: string;
    requestId: string;
    professionalId: string;
    scope: string;
    notes?: string;
    expiresAt: string;
    lineItems: Array<{
      id: string;
      label: string;
      detail: string;
      amountCents: number;
    }>;
  },
  actorUserId: string,
) => Quote;
