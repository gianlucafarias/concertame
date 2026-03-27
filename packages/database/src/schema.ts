import type {
  AvailabilityException,
  AvailabilityRule,
  BookingSlot,
  Booking,
  ClientProfile,
  Conversation,
  Message,
  Notification,
  ProfessionalProfile,
  Quote,
  RequestTimelineEntry,
  ServiceCategory,
  ServiceRequest,
} from "@concertame/domain";
import { boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

export const providerEnum = pgEnum("auth_provider", ["clerk", "internal"]);
export const requestStatusEnum = pgEnum("service_request_status", [
  "requested",
  "accepted",
  "rejected",
  "quoted",
  "approved",
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
  "expired",
  "disputed",
]);
export const quoteStatusEnum = pgEnum("quote_status", ["draft", "sent", "approved", "rejected", "expired"]);
export const bookingStatusEnum = pgEnum("booking_status", ["proposed", "confirmed", "cancelled", "completed"]);
export const publicationStatusEnum = pgEnum("publication_status", ["draft", "review", "listed", "hidden"]);

export const usersTable = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    provider: providerEnum("provider").notNull(),
    providerUserId: varchar("provider_user_id", { length: 191 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    emailVerified: boolean("email_verified").notNull().default(false),
    displayName: varchar("display_name", { length: 255 }).notNull(),
    roles: jsonb("roles").$type<string[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (table) => ({
    providerUserIdIndex: uniqueIndex("users_provider_user_id_idx").on(table.provider, table.providerUserId),
    emailIndex: uniqueIndex("users_email_idx").on(table.email),
  }),
);

export const clientProfilesTable = pgTable("client_profiles", {
  userId: text("user_id").primaryKey().references(() => usersTable.id),
  profile: jsonb("profile").$type<ClientProfile>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const categoriesTable = pgTable("service_categories", {
  id: text("id").primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull(),
  data: jsonb("data").$type<ServiceCategory>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const professionalProfilesTable = pgTable(
  "professional_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => usersTable.id),
    slug: varchar("slug", { length: 150 }).notNull(),
    publicationStatus: publicationStatusEnum("publication_status").notNull(),
    data: jsonb("data").$type<ProfessionalProfile>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => ({
    slugIndex: uniqueIndex("professional_profiles_slug_idx").on(table.slug),
    publicationIndex: index("professional_profiles_publication_idx").on(table.publicationStatus),
  }),
);

export const availabilityRulesTable = pgTable("availability_rules", {
  id: text("id").primaryKey(),
  professionalId: text("professional_id").notNull().references(() => professionalProfilesTable.id),
  rule: jsonb("rule").$type<AvailabilityRule>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const availabilityExceptionsTable = pgTable("availability_exceptions", {
  id: text("id").primaryKey(),
  professionalId: text("professional_id").notNull().references(() => professionalProfilesTable.id),
  exception: jsonb("exception").$type<AvailabilityException>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const availabilitySlotsTable = pgTable(
  "availability_slots",
  {
    id: text("id").primaryKey(),
    professionalId: text("professional_id").notNull().references(() => professionalProfilesTable.id),
    startAt: timestamp("start_at", { withTimezone: true }).notNull(),
    endAt: timestamp("end_at", { withTimezone: true }).notNull(),
    data: jsonb("data").$type<BookingSlot>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (table) => ({
    slotLookupIndex: index("availability_slots_lookup_idx").on(table.professionalId, table.startAt),
  }),
);

export const serviceRequestsTable = pgTable(
  "service_requests",
  {
    id: text("id").primaryKey(),
    clientUserId: text("client_user_id").notNull().references(() => usersTable.id),
    professionalId: text("professional_id").notNull().references(() => professionalProfilesTable.id),
    status: requestStatusEnum("status").notNull(),
    data: jsonb("data").$type<ServiceRequest>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => ({
    requestLookupIndex: index("service_requests_lookup_idx").on(table.clientUserId, table.professionalId, table.status),
  }),
);

export const requestTimelineTable = pgTable("request_timeline", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().references(() => serviceRequestsTable.id),
  entry: jsonb("entry").$type<RequestTimelineEntry>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const conversationsTable = pgTable("conversations", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().references(() => serviceRequestsTable.id),
  data: jsonb("data").$type<Conversation>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const messagesTable = pgTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull().references(() => conversationsTable.id),
  data: jsonb("data").$type<Message>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const quotesTable = pgTable("quotes", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().references(() => serviceRequestsTable.id),
  status: quoteStatusEnum("status").notNull(),
  data: jsonb("data").$type<Quote>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().references(() => serviceRequestsTable.id),
  professionalId: text("professional_id").notNull().references(() => professionalProfilesTable.id),
  status: bookingStatusEnum("status").notNull(),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  data: jsonb("data").$type<Booking>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const notificationsTable = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => usersTable.id),
  data: jsonb("data").$type<Notification>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const outboxTable = pgTable("outbox_events", {
  id: text("id").primaryKey(),
  aggregateType: varchar("aggregate_type", { length: 80 }).notNull(),
  aggregateId: text("aggregate_id").notNull(),
  eventType: varchar("event_type", { length: 120 }).notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  availableAt: timestamp("available_at", { withTimezone: true }).notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  attempts: integer("attempts").notNull().default(0),
});

export const auditLogTable = pgTable("audit_log", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").references(() => usersTable.id),
  entityType: varchar("entity_type", { length: 80 }).notNull(),
  entityId: text("entity_id").notNull(),
  action: varchar("action", { length: 120 }).notNull(),
  before: jsonb("before").$type<Record<string, unknown> | null>(),
  after: jsonb("after").$type<Record<string, unknown> | null>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const idempotencyKeysTable = pgTable("idempotency_keys", {
  key: varchar("key", { length: 191 }).primaryKey(),
  scope: varchar("scope", { length: 120 }).notNull(),
  response: jsonb("response").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});
