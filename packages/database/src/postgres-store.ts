import type {
  AuthIdentity,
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
import { asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createDemoSeed, type DemoSeed } from "./demo-data.js";
import { MemoryDatabase } from "./memory-store.js";
import {
  auditLogTable,
  availabilityRulesTable,
  availabilitySlotsTable,
  bookingsTable,
  categoriesTable,
  clientProfilesTable,
  conversationsTable,
  idempotencyKeysTable,
  messagesTable,
  notificationsTable,
  outboxTable,
  professionalProfilesTable,
  quotesTable,
  requestTimelineTable,
  serviceRequestsTable,
  usersTable,
} from "./schema.js";
import type { AppStore, AuditLogRecord, CreateMessageInput, IdempotencyRecord, OutboxRecord } from "./store.js";
import * as schema from "./schema.js";

export interface CreatePostgresAppStoreOptions {
  connectionString: string;
  seedDemoData?: boolean;
}

const createEmptySeed = (): DemoSeed => ({
  identities: [],
  clientProfiles: [],
  categories: [],
  professionalProfiles: [],
  availabilityRules: [],
  availabilitySlots: [],
  requests: [],
  timeline: [],
  conversations: [],
  messages: [],
  quotes: [],
  bookings: [],
  notifications: [],
});

const schemaStatements = [
  "DO $$ BEGIN CREATE TYPE auth_provider AS ENUM ('clerk', 'internal'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;",
  "DO $$ BEGIN CREATE TYPE service_request_status AS ENUM ('requested', 'accepted', 'rejected', 'quoted', 'approved', 'scheduled', 'in_progress', 'completed', 'cancelled', 'expired', 'disputed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;",
  "DO $$ BEGIN CREATE TYPE quote_status AS ENUM ('draft', 'sent', 'approved', 'rejected', 'expired'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;",
  "DO $$ BEGIN CREATE TYPE booking_status AS ENUM ('proposed', 'confirmed', 'cancelled', 'completed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;",
  "DO $$ BEGIN CREATE TYPE publication_status AS ENUM ('draft', 'review', 'listed', 'hidden'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;",
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    provider auth_provider NOT NULL,
    provider_user_id varchar(191) NOT NULL,
    email varchar(255) NOT NULL,
    email_verified boolean NOT NULL DEFAULT false,
    display_name varchar(255) NOT NULL,
    roles jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS client_profiles (
    user_id text PRIMARY KEY REFERENCES users(id),
    profile jsonb NOT NULL,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS service_categories (
    id text PRIMARY KEY,
    slug varchar(100) NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS professional_profiles (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id),
    slug varchar(150) NOT NULL,
    publication_status publication_status NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS availability_rules (
    id text PRIMARY KEY,
    professional_id text NOT NULL REFERENCES professional_profiles(id),
    rule jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS availability_slots (
    id text PRIMARY KEY,
    professional_id text NOT NULL REFERENCES professional_profiles(id),
    start_at timestamptz NOT NULL,
    end_at timestamptz NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS service_requests (
    id text PRIMARY KEY,
    client_user_id text NOT NULL REFERENCES users(id),
    professional_id text NOT NULL REFERENCES professional_profiles(id),
    status service_request_status NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS request_timeline (
    id text PRIMARY KEY,
    request_id text NOT NULL REFERENCES service_requests(id),
    entry jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS conversations (
    id text PRIMARY KEY,
    request_id text NOT NULL REFERENCES service_requests(id),
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS messages (
    id text PRIMARY KEY,
    conversation_id text NOT NULL REFERENCES conversations(id),
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS quotes (
    id text PRIMARY KEY,
    request_id text NOT NULL REFERENCES service_requests(id),
    status quote_status NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id text PRIMARY KEY,
    request_id text NOT NULL REFERENCES service_requests(id),
    professional_id text NOT NULL REFERENCES professional_profiles(id),
    status booking_status NOT NULL,
    start_at timestamptz NOT NULL,
    end_at timestamptz NOT NULL,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id),
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS outbox_events (
    id text PRIMARY KEY,
    aggregate_type varchar(80) NOT NULL,
    aggregate_id text NOT NULL,
    event_type varchar(120) NOT NULL,
    payload jsonb NOT NULL,
    available_at timestamptz NOT NULL,
    processed_at timestamptz,
    attempts integer NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS audit_log (
    id text PRIMARY KEY,
    actor_user_id text REFERENCES users(id),
    entity_type varchar(80) NOT NULL,
    entity_id text NOT NULL,
    action varchar(120) NOT NULL,
    before jsonb,
    after jsonb,
    created_at timestamptz NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS idempotency_keys (
    key varchar(191) PRIMARY KEY,
    scope varchar(120) NOT NULL,
    response jsonb NOT NULL,
    created_at timestamptz NOT NULL
  );`,
  "CREATE UNIQUE INDEX IF NOT EXISTS users_provider_user_id_idx ON users(provider, provider_user_id);",
  "CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email);",
  "CREATE UNIQUE INDEX IF NOT EXISTS professional_profiles_slug_idx ON professional_profiles(slug);",
  "CREATE INDEX IF NOT EXISTS professional_profiles_publication_idx ON professional_profiles(publication_status);",
  "CREATE INDEX IF NOT EXISTS availability_slots_lookup_idx ON availability_slots(professional_id, start_at);",
  "CREATE INDEX IF NOT EXISTS service_requests_lookup_idx ON service_requests(client_user_id, professional_id, status);",
];

export class PostgresAppStore implements AppStore {
  private readonly client: postgres.Sql;
  private readonly db: ReturnType<typeof drizzle<typeof schema>>;
  private mutationChain: Promise<void> = Promise.resolve();

  private constructor(connectionString: string) {
    this.client = postgres(connectionString);
    this.db = drizzle(this.client, { schema });
  }

  static async connect(options: CreatePostgresAppStoreOptions): Promise<PostgresAppStore> {
    const store = new PostgresAppStore(options.connectionString);
    await store.ensureSchema();
    if (options.seedDemoData !== false) {
      await store.seedIfEmpty();
    }
    return store;
  }

  async close(): Promise<void> {
    await this.client.end();
  }

  async getIdentity(userId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getIdentity(userId);
  }

  async getClientProfile(userId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getClientProfile(userId);
  }

  async getProfessionalProfileByUserId(userId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getProfessionalProfileByUserId(userId);
  }

  async listCategories() {
    const snapshot = await this.loadSnapshot();
    return snapshot.listCategories();
  }

  async listProfessionals() {
    const snapshot = await this.loadSnapshot();
    return snapshot.listProfessionals();
  }

  async searchProfessionals(filters: Parameters<MemoryDatabase["searchProfessionals"]>[0]) {
    const snapshot = await this.loadSnapshot();
    return snapshot.searchProfessionals(filters);
  }

  async getProfessionalBySlug(slug: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getProfessionalBySlug(slug);
  }

  async getProfessionalById(id: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getProfessionalById(id);
  }

  async listAvailability(professionalId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.listAvailability(professionalId);
  }

  async listRequestsForUser(userId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.listRequestsForUser(userId);
  }

  async getRequestById(requestId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getRequestById(requestId);
  }

  async getRequestTimeline(requestId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getRequestTimeline(requestId);
  }

  async getConversationByRequestId(requestId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getConversationByRequestId(requestId);
  }

  async getConversationById(conversationId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getConversationById(conversationId);
  }

  async listMessages(conversationId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.listMessages(conversationId);
  }

  async listNotifications(userId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.listNotifications(userId);
  }

  async getQuoteByRequestId(requestId: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.getQuoteByRequestId(requestId);
  }

  async findIdempotency(scope: string, key?: string) {
    const snapshot = await this.loadSnapshot();
    return snapshot.findIdempotency(scope, key);
  }

  async saveIdempotency(scope: string, key: string, response: Record<string, unknown>): Promise<void> {
    const createdAt = new Date();
    await this.db.insert(idempotencyKeysTable).values({
      key,
      scope,
      response,
      createdAt,
    }).onConflictDoUpdate({
      target: idempotencyKeysTable.key,
      set: {
        scope,
        response,
        createdAt,
      },
    });
  }

  async createRequest(
    input: Parameters<MemoryDatabase["createRequest"]>[0],
    actorUserId: string,
  ): Promise<{ request: ServiceRequest; timelineEntry: RequestTimelineEntry }> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const created = snapshot.createRequest(input, actorUserId);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${created.request.id}-created`);
      const audit = this.findLatestAudit(snapshot.auditLog, "service_request", created.request.id, "create");
      const outbox = this.findLatestOutbox(snapshot.outbox, "service_request", created.request.id, created.timelineEntry.type);

      await this.db.transaction(async (tx) => {
        await tx.insert(serviceRequestsTable).values(this.toRequestRow(created.request));
        await tx.insert(requestTimelineTable).values(this.toTimelineRow(created.timelineEntry));
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return created;
    });
  }

  async acceptRequest(requestId: string, actorUserId: string, conversationId: string): Promise<ServiceRequest> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const updated = snapshot.acceptRequest(requestId, actorUserId, conversationId);
      const conversation = snapshot.getConversationById(conversationId);
      const timelineEntry = snapshot.getRequestTimeline(requestId).at(-1);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${requestId}-accepted`);
      const audit = this.findLatestAudit(snapshot.auditLog, "service_request", requestId, "accept");
      const outbox = this.findLatestOutbox(snapshot.outbox, "service_request", requestId, "service_request.accepted");

      await this.db.transaction(async (tx) => {
        await tx.update(serviceRequestsTable).set({
          status: updated.status,
          data: updated,
          updatedAt: new Date(updated.updatedAt),
        }).where(eq(serviceRequestsTable.id, requestId));
        if (conversation) {
          await tx.insert(conversationsTable).values(this.toConversationRow(conversation));
        }
        if (timelineEntry) {
          await tx.insert(requestTimelineTable).values(this.toTimelineRow(timelineEntry));
        }
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return updated;
    });
  }

  async rejectRequest(requestId: string, actorUserId: string): Promise<ServiceRequest> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const updated = snapshot.rejectRequest(requestId, actorUserId);
      const timelineEntry = snapshot.getRequestTimeline(requestId).at(-1);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${requestId}-rejected`);
      const audit = this.findLatestAudit(snapshot.auditLog, "service_request", requestId, "reject");
      const outbox = this.findLatestOutbox(snapshot.outbox, "service_request", requestId, "service_request.rejected");

      await this.db.transaction(async (tx) => {
        await tx.update(serviceRequestsTable).set({
          status: updated.status,
          data: updated,
          updatedAt: new Date(updated.updatedAt),
        }).where(eq(serviceRequestsTable.id, requestId));
        if (timelineEntry) {
          await tx.insert(requestTimelineTable).values(this.toTimelineRow(timelineEntry));
        }
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return updated;
    });
  }

  async createQuote(
    requestId: string,
    input: Parameters<MemoryDatabase["createQuote"]>[1],
    actorUserId: string,
  ): Promise<Quote> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const quote = snapshot.createQuote(requestId, input, actorUserId);
      const request = this.requireRequest(snapshot, requestId);
      const timelineEntry = snapshot.getRequestTimeline(requestId).at(-1);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${requestId}-quote`);
      const audit = this.findLatestAudit(snapshot.auditLog, "quote", quote.id, "create");
      const outbox = this.findLatestOutbox(snapshot.outbox, "quote", quote.id, "quote.created");

      await this.db.transaction(async (tx) => {
        await tx.update(serviceRequestsTable).set({
          status: request.status,
          data: request,
          updatedAt: new Date(request.updatedAt),
        }).where(eq(serviceRequestsTable.id, requestId));
        await tx.delete(quotesTable).where(eq(quotesTable.requestId, requestId));
        await tx.insert(quotesTable).values(this.toQuoteRow(quote));
        if (timelineEntry) {
          await tx.insert(requestTimelineTable).values(this.toTimelineRow(timelineEntry));
        }
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return quote;
    });
  }

  async approveQuote(requestId: string, actorUserId: string): Promise<Quote> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const quote = snapshot.approveQuote(requestId, actorUserId);
      const request = this.requireRequest(snapshot, requestId);
      const timelineEntry = snapshot.getRequestTimeline(requestId).at(-1);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${requestId}-quote-approved`);
      const audit = this.findLatestAudit(snapshot.auditLog, "quote", quote.id, "approve");
      const outbox = this.findLatestOutbox(snapshot.outbox, "quote", quote.id, "quote.approved");

      await this.db.transaction(async (tx) => {
        await tx.update(serviceRequestsTable).set({
          status: request.status,
          data: request,
          updatedAt: new Date(request.updatedAt),
        }).where(eq(serviceRequestsTable.id, requestId));
        await tx.update(quotesTable).set({
          status: quote.status,
          data: quote,
          updatedAt: new Date(quote.approvedAt ?? quote.createdAt),
        }).where(eq(quotesTable.id, quote.id));
        if (timelineEntry) {
          await tx.insert(requestTimelineTable).values(this.toTimelineRow(timelineEntry));
        }
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return quote;
    });
  }

  async confirmBooking(requestId: string, slotId: string, actorUserId: string, bookingId: string): Promise<Booking> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const booking = snapshot.confirmBooking(requestId, slotId, actorUserId, bookingId);
      const request = this.requireRequest(snapshot, requestId);
      const timelineEntry = snapshot.getRequestTimeline(requestId).at(-1);
      const notifications = snapshot.notifications.filter((entry) =>
        entry.id === `notif-${requestId}-booking-client` || entry.id === `notif-${requestId}-booking-pro`,
      );
      const audit = this.findLatestAudit(snapshot.auditLog, "booking", bookingId, "confirm");
      const outbox = this.findLatestOutbox(snapshot.outbox, "booking", bookingId, "booking.confirmed");

      await this.db.transaction(async (tx) => {
        await tx.update(serviceRequestsTable).set({
          status: request.status,
          data: request,
          updatedAt: new Date(request.updatedAt),
        }).where(eq(serviceRequestsTable.id, requestId));
        await tx.insert(bookingsTable).values(this.toBookingRow(booking));
        if (timelineEntry) {
          await tx.insert(requestTimelineTable).values(this.toTimelineRow(timelineEntry));
        }
        if (notifications.length > 0) {
          await tx.insert(notificationsTable).values(notifications.map((entry) => this.toNotificationRow(entry)));
        }
        if (audit) {
          await tx.insert(auditLogTable).values(this.toAuditRow(audit));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return booking;
    });
  }

  async appendMessage(input: CreateMessageInput): Promise<Message> {
    return this.runMutation(async () => {
      const snapshot = await this.loadSnapshot();
      const message = snapshot.appendMessage(input);
      const conversation = this.requireConversation(snapshot, input.conversationId);
      const notification = snapshot.notifications.find((entry) => entry.id === `notif-${message.id}`);
      const outbox = this.findLatestOutbox(snapshot.outbox, "conversation", input.conversationId, "message.sent");

      await this.db.transaction(async (tx) => {
        await tx.insert(messagesTable).values(this.toMessageRow(message));
        await tx.update(conversationsTable).set({
          data: conversation,
          createdAt: new Date(conversation.openedAt ?? message.createdAt),
        }).where(eq(conversationsTable.id, conversation.id));
        if (notification) {
          await tx.insert(notificationsTable).values(this.toNotificationRow(notification));
        }
        if (outbox) {
          await tx.insert(outboxTable).values(this.toOutboxRow(outbox));
        }
      });

      return message;
    });
  }

  async takeOutboxBatch(limit = 10): Promise<OutboxRecord[]> {
    const rows = await this.db.select().from(outboxTable).orderBy(asc(outboxTable.availableAt));
    return rows
      .filter((row) => !row.processedAt)
      .slice(0, limit)
      .map((row) => ({
        id: row.id,
        aggregateType: row.aggregateType,
        aggregateId: row.aggregateId,
        eventType: row.eventType,
        payload: row.payload,
        availableAt: row.availableAt.toISOString(),
        processedAt: row.processedAt?.toISOString(),
        attempts: row.attempts,
      }));
  }

  async markOutboxProcessed(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const now = new Date();
    for (const id of ids) {
      const row = await this.db.select().from(outboxTable).where(eq(outboxTable.id, id)).limit(1);
      const current = row[0];
      if (!current) continue;
      await this.db.update(outboxTable).set({
        processedAt: now,
        attempts: current.attempts + 1,
      }).where(eq(outboxTable.id, id));
    }
  }

  private async ensureSchema(): Promise<void> {
    for (const statement of schemaStatements) {
      await this.client.unsafe(statement);
    }
  }

  private async seedIfEmpty(): Promise<void> {
    const existingUsers = await this.db.select({ id: usersTable.id }).from(usersTable).limit(1);
    if (existingUsers.length > 0) return;

    const seed = createDemoSeed();
    const seededAt = new Date();

    await this.db.transaction(async (tx) => {
      await tx.insert(usersTable).values(
        seed.identities.map((identity) => ({
          id: identity.userId,
          provider: identity.provider,
          providerUserId: identity.providerUserId,
          email: identity.email,
          emailVerified: identity.emailVerified,
          displayName: identity.displayName,
          roles: identity.roles,
          createdAt: seededAt,
        })),
      );

      if (seed.clientProfiles.length > 0) {
        await tx.insert(clientProfilesTable).values(
          seed.clientProfiles.map((profile) => ({
            userId: profile.userId,
            profile,
            createdAt: seededAt,
            updatedAt: seededAt,
          })),
        );
      }

      if (seed.categories.length > 0) {
        await tx.insert(categoriesTable).values(
          seed.categories.map((category) => ({
            id: category.id,
            slug: category.slug,
            data: category,
            createdAt: seededAt,
          })),
        );
      }

      if (seed.professionalProfiles.length > 0) {
        await tx.insert(professionalProfilesTable).values(
          seed.professionalProfiles.map((profile) => ({
            id: profile.id,
            userId: profile.userId,
            slug: profile.slug,
            publicationStatus: profile.publicationStatus,
            data: profile,
            createdAt: seededAt,
            updatedAt: seededAt,
          })),
        );
      }

      if (seed.availabilityRules.length > 0) {
        await tx.insert(availabilityRulesTable).values(
          seed.availabilityRules.map((rule) => ({
            id: rule.id,
            professionalId: rule.professionalId,
            rule,
            createdAt: seededAt,
          })),
        );
      }

      if (seed.availabilitySlots.length > 0) {
        await tx.insert(availabilitySlotsTable).values(
          seed.availabilitySlots.map((slot) => ({
            id: slot.id,
            professionalId: slot.professionalId,
            startAt: new Date(slot.startAt),
            endAt: new Date(slot.endAt),
            data: slot,
            createdAt: seededAt,
          })),
        );
      }

      if (seed.requests.length > 0) {
        await tx.insert(serviceRequestsTable).values(seed.requests.map((request) => this.toRequestRow(request)));
      }
      if (seed.timeline.length > 0) {
        await tx.insert(requestTimelineTable).values(seed.timeline.map((entry) => this.toTimelineRow(entry)));
      }
      if (seed.conversations.length > 0) {
        await tx.insert(conversationsTable).values(seed.conversations.map((conversation) => this.toConversationRow(conversation)));
      }
      if (seed.messages.length > 0) {
        await tx.insert(messagesTable).values(seed.messages.map((message) => this.toMessageRow(message)));
      }
      if (seed.quotes.length > 0) {
        await tx.insert(quotesTable).values(seed.quotes.map((quote) => this.toQuoteRow(quote)));
      }
      if (seed.bookings.length > 0) {
        await tx.insert(bookingsTable).values(seed.bookings.map((booking) => this.toBookingRow(booking)));
      }
      if (seed.notifications.length > 0) {
        await tx.insert(notificationsTable).values(seed.notifications.map((notification) => this.toNotificationRow(notification)));
      }
    });
  }

  private async loadSnapshot(): Promise<MemoryDatabase> {
    const [
      users,
      clientProfiles,
      categories,
      professionalProfiles,
      availabilitySlots,
      requests,
      timeline,
      conversations,
      messages,
      quotes,
      bookings,
      notifications,
      auditLog,
      outbox,
      idempotencyKeys,
    ] = await Promise.all([
      this.db.select().from(usersTable).orderBy(asc(usersTable.createdAt)),
      this.db.select().from(clientProfilesTable).orderBy(asc(clientProfilesTable.createdAt)),
      this.db.select().from(categoriesTable).orderBy(asc(categoriesTable.createdAt)),
      this.db.select().from(professionalProfilesTable).orderBy(asc(professionalProfilesTable.createdAt)),
      this.db.select().from(availabilitySlotsTable).orderBy(asc(availabilitySlotsTable.startAt)),
      this.db.select().from(serviceRequestsTable).orderBy(asc(serviceRequestsTable.createdAt)),
      this.db.select().from(requestTimelineTable).orderBy(asc(requestTimelineTable.createdAt)),
      this.db.select().from(conversationsTable).orderBy(asc(conversationsTable.createdAt)),
      this.db.select().from(messagesTable).orderBy(asc(messagesTable.createdAt)),
      this.db.select().from(quotesTable).orderBy(asc(quotesTable.createdAt)),
      this.db.select().from(bookingsTable).orderBy(asc(bookingsTable.createdAt)),
      this.db.select().from(notificationsTable).orderBy(desc(notificationsTable.createdAt)),
      this.db.select().from(auditLogTable).orderBy(asc(auditLogTable.createdAt)),
      this.db.select().from(outboxTable).orderBy(asc(outboxTable.availableAt)),
      this.db.select().from(idempotencyKeysTable).orderBy(asc(idempotencyKeysTable.createdAt)),
    ]);

    const snapshot = new MemoryDatabase(createEmptySeed());
    snapshot.identities = users.map((row): AuthIdentity => ({
      userId: row.id,
      provider: row.provider,
      providerUserId: row.providerUserId,
      email: row.email,
      emailVerified: row.emailVerified,
      displayName: row.displayName,
      roles: row.roles as AuthIdentity["roles"],
    }));
    snapshot.clientProfiles = clientProfiles.map((row) => row.profile as ClientProfile);
    snapshot.categories = categories.map((row) => row.data as ServiceCategory);
    snapshot.professionalProfiles = professionalProfiles.map((row) => row.data as ProfessionalProfile);
    snapshot.availabilitySlots = availabilitySlots.map((row) => row.data);
    snapshot.requests = requests.map((row) => row.data as ServiceRequest);
    snapshot.timeline = timeline.map((row) => row.entry as RequestTimelineEntry);
    snapshot.conversations = conversations.map((row) => row.data as Conversation);
    snapshot.messages = messages.map((row) => row.data as Message);
    snapshot.quotes = quotes.map((row) => row.data as Quote);
    snapshot.bookings = bookings.map((row) => row.data as Booking);
    snapshot.notifications = notifications.map((row) => row.data as Notification);
    snapshot.auditLog = auditLog.map((row) => ({
      id: row.id,
      actorUserId: row.actorUserId ?? undefined,
      entityType: row.entityType,
      entityId: row.entityId,
      action: row.action,
      before: row.before ?? undefined,
      after: row.after ?? undefined,
      createdAt: row.createdAt.toISOString(),
    }));
    snapshot.outbox = outbox.map((row) => ({
      id: row.id,
      aggregateType: row.aggregateType,
      aggregateId: row.aggregateId,
      eventType: row.eventType,
      payload: row.payload,
      availableAt: row.availableAt.toISOString(),
      processedAt: row.processedAt?.toISOString(),
      attempts: row.attempts,
    }));
    snapshot.idempotencyKeys = idempotencyKeys.map((row) => ({
      key: row.key,
      scope: row.scope,
      response: row.response,
      createdAt: row.createdAt.toISOString(),
    }));

    return snapshot;
  }

  private async runMutation<T>(task: () => Promise<T>): Promise<T> {
    const next = this.mutationChain.then(task, task);
    this.mutationChain = next.then(() => undefined, () => undefined);
    return next;
  }

  private requireRequest(snapshot: MemoryDatabase, requestId: string): ServiceRequest {
    const request = snapshot.getRequestById(requestId);
    if (!request) {
      throw new Error(`Unknown request '${requestId}'`);
    }
    return request;
  }

  private requireConversation(snapshot: MemoryDatabase, conversationId: string): Conversation {
    const conversation = snapshot.getConversationById(conversationId);
    if (!conversation) {
      throw new Error(`Unknown conversation '${conversationId}'`);
    }
    return conversation;
  }

  private findLatestAudit(
    records: AuditLogRecord[],
    entityType: string,
    entityId: string,
    action: string,
  ): AuditLogRecord | undefined {
    for (let index = records.length - 1; index >= 0; index -= 1) {
      const entry = records[index];
      if (!entry) {
        continue;
      }
      if (entry.entityType === entityType && entry.entityId === entityId && entry.action === action) {
        return entry;
      }
    }
    return undefined;
  }

  private findLatestOutbox(
    records: OutboxRecord[],
    aggregateType: string,
    aggregateId: string,
    eventType: string,
  ): OutboxRecord | undefined {
    for (let index = records.length - 1; index >= 0; index -= 1) {
      const entry = records[index];
      if (!entry) {
        continue;
      }
      if (entry.aggregateType === aggregateType && entry.aggregateId === aggregateId && entry.eventType === eventType) {
        return entry;
      }
    }
    return undefined;
  }

  private toRequestRow(request: ServiceRequest) {
    return {
      id: request.id,
      clientUserId: request.clientUserId,
      professionalId: request.professionalId,
      status: request.status,
      data: request,
      createdAt: new Date(request.createdAt),
      updatedAt: new Date(request.updatedAt),
    };
  }

  private toTimelineRow(entry: RequestTimelineEntry) {
    return {
      id: entry.id,
      requestId: entry.requestId,
      entry,
      createdAt: new Date(entry.createdAt),
    };
  }

  private toConversationRow(conversation: Conversation) {
    return {
      id: conversation.id,
      requestId: conversation.requestId,
      data: conversation,
      createdAt: new Date(conversation.openedAt ?? conversation.lastMessageAt ?? new Date().toISOString()),
    };
  }

  private toMessageRow(message: Message) {
    return {
      id: message.id,
      conversationId: message.conversationId,
      data: message,
      createdAt: new Date(message.createdAt),
    };
  }

  private toQuoteRow(quote: Quote) {
    return {
      id: quote.id,
      requestId: quote.requestId,
      status: quote.status,
      data: quote,
      createdAt: new Date(quote.createdAt),
      updatedAt: new Date(quote.approvedAt ?? quote.createdAt),
    };
  }

  private toBookingRow(booking: Booking) {
    return {
      id: booking.id,
      requestId: booking.requestId,
      professionalId: booking.professionalId,
      status: booking.status,
      startAt: new Date(booking.startAt),
      endAt: new Date(booking.endAt),
      data: booking,
      createdAt: new Date(booking.createdAt),
    };
  }

  private toNotificationRow(notification: Notification) {
    return {
      id: notification.id,
      userId: notification.userId,
      data: notification,
      createdAt: new Date(notification.createdAt),
    };
  }

  private toAuditRow(record: AuditLogRecord) {
    return {
      id: record.id,
      actorUserId: record.actorUserId ?? null,
      entityType: record.entityType,
      entityId: record.entityId,
      action: record.action,
      before: record.before ?? null,
      after: record.after ?? null,
      createdAt: new Date(record.createdAt),
    };
  }

  private toOutboxRow(record: OutboxRecord) {
    return {
      id: record.id,
      aggregateType: record.aggregateType,
      aggregateId: record.aggregateId,
      eventType: record.eventType,
      payload: record.payload,
      availableAt: new Date(record.availableAt),
      processedAt: record.processedAt ? new Date(record.processedAt) : null,
      attempts: record.attempts,
    };
  }
}

export const createPostgresAppStore = async (
  options: CreatePostgresAppStoreOptions,
): Promise<PostgresAppStore> => PostgresAppStore.connect(options);
