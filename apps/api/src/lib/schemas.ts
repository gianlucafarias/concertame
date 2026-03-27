import { Type } from "@sinclair/typebox";

export const UserRoleSchema = Type.Union([
  Type.Literal("client"),
  Type.Literal("professional"),
  Type.Literal("admin"),
  Type.Literal("operations"),
  Type.Literal("support"),
]);

export const AuthIdentitySchema = Type.Object({
  userId: Type.String(),
  provider: Type.Union([Type.Literal("clerk"), Type.Literal("internal")]),
  providerUserId: Type.String(),
  email: Type.String({ format: "email" }),
  emailVerified: Type.Boolean(),
  roles: Type.Array(UserRoleSchema),
  displayName: Type.String(),
});

export const ClientProfileSchema = Type.Object({
  userId: Type.String(),
  displayName: Type.String(),
  phoneNumber: Type.Optional(Type.String()),
  neighborhood: Type.String(),
  defaultAddress: Type.Optional(Type.String()),
});

export const ServiceCategorySchema = Type.Object({
  id: Type.String(),
  slug: Type.String(),
  label: Type.String(),
  description: Type.String(),
  active: Type.Boolean(),
});

export const CoverageAreaSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
  district: Type.String(),
  city: Type.String(),
  radiusKm: Type.Number(),
  center: Type.Object({
    latitude: Type.Number(),
    longitude: Type.Number(),
  }),
});

export const ProfessionalCredentialSchema = Type.Object({
  id: Type.String(),
  title: Type.String(),
  detail: Type.String(),
  verified: Type.Boolean(),
});

export const ProfessionalRateCardItemSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
  amountCents: Type.Number(),
  note: Type.Optional(Type.String()),
});

export const ReviewSnippetSchema = Type.Object({
  id: Type.String(),
  authorLabel: Type.String(),
  rating: Type.Number(),
  comment: Type.String(),
  createdAt: Type.String({ format: "date-time" }),
});

export const ProfessionalSummarySchema = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  slug: Type.String(),
  categoryIds: Type.Array(Type.String()),
  coordinates: Type.Object({
    latitude: Type.Number(),
    longitude: Type.Number(),
  }),
  displayName: Type.String(),
  headline: Type.String(),
  neighborhood: Type.String(),
  district: Type.String(),
  distanceKm: Type.Number(),
  responseScore: Type.Number(),
  responseTimeMinutes: Type.Number(),
  rating: Type.Number(),
  reviewCount: Type.Number(),
  startingPriceCents: Type.Number(),
  publicationStatus: Type.Union([
    Type.Literal("draft"),
    Type.Literal("review"),
    Type.Literal("listed"),
    Type.Literal("hidden"),
  ]),
  verified: Type.Boolean(),
  nextAvailabilityAt: Type.Optional(Type.String({ format: "date-time" })),
});

export const ProfessionalProfileSchema = Type.Composite([
  ProfessionalSummarySchema,
  Type.Object({
    biography: Type.String(),
    coverageAreas: Type.Array(CoverageAreaSchema),
    credentials: Type.Array(ProfessionalCredentialSchema),
    rateCard: Type.Array(ProfessionalRateCardItemSchema),
    reviewSnippets: Type.Array(ReviewSnippetSchema),
  }),
]);

export const AvailabilityRuleSchema = Type.Object({
  id: Type.String(),
  professionalId: Type.String(),
  weekday: Type.Number(),
  startMinute: Type.Number(),
  endMinute: Type.Number(),
  slotDurationMinutes: Type.Number(),
  timezone: Type.String(),
});

export const BookingSlotSchema = Type.Object({
  id: Type.String(),
  professionalId: Type.String(),
  startAt: Type.String({ format: "date-time" }),
  endAt: Type.String({ format: "date-time" }),
  timezone: Type.String(),
  available: Type.Boolean(),
  label: Type.String(),
});

export const RequestTimelineEntrySchema = Type.Object({
  id: Type.String(),
  requestId: Type.String(),
  type: Type.String(),
  title: Type.String(),
  description: Type.String(),
  actorUserId: Type.String(),
  createdAt: Type.String({ format: "date-time" }),
});

export const ServiceRequestSchema = Type.Object({
  id: Type.String(),
  clientUserId: Type.String(),
  professionalId: Type.String(),
  categoryId: Type.String(),
  urgency: Type.Union([Type.Literal("urgent"), Type.Literal("today"), Type.Literal("scheduled")]),
  serviceAddress: Type.String(),
  neighborhood: Type.String(),
  issueTitle: Type.String(),
  details: Type.String(),
  intakeSummary: Type.String(),
  requestedWindow: Type.String(),
  status: Type.Union([
    Type.Literal("requested"),
    Type.Literal("accepted"),
    Type.Literal("rejected"),
    Type.Literal("quoted"),
    Type.Literal("approved"),
    Type.Literal("scheduled"),
    Type.Literal("in_progress"),
    Type.Literal("completed"),
    Type.Literal("cancelled"),
    Type.Literal("expired"),
    Type.Literal("disputed"),
  ]),
  createdAt: Type.String({ format: "date-time" }),
  updatedAt: Type.String({ format: "date-time" }),
  conversationId: Type.Optional(Type.String()),
  quoteId: Type.Optional(Type.String()),
  bookingId: Type.Optional(Type.String()),
  acceptedAt: Type.Optional(Type.String({ format: "date-time" })),
});

export const QuoteLineItemSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
  detail: Type.String(),
  amountCents: Type.Number(),
});

export const QuoteSchema = Type.Object({
  id: Type.String(),
  requestId: Type.String(),
  professionalId: Type.String(),
  status: Type.Union([
    Type.Literal("draft"),
    Type.Literal("sent"),
    Type.Literal("approved"),
    Type.Literal("rejected"),
    Type.Literal("expired"),
  ]),
  total: Type.Object({
    amountCents: Type.Number(),
    currency: Type.Literal("EUR"),
  }),
  scope: Type.String(),
  notes: Type.Optional(Type.String()),
  lineItems: Type.Array(QuoteLineItemSchema),
  expiresAt: Type.String({ format: "date-time" }),
  createdAt: Type.String({ format: "date-time" }),
  approvedAt: Type.Optional(Type.String({ format: "date-time" })),
});

export const BookingSchema = Type.Object({
  id: Type.String(),
  requestId: Type.String(),
  professionalId: Type.String(),
  clientUserId: Type.String(),
  status: Type.Union([
    Type.Literal("proposed"),
    Type.Literal("confirmed"),
    Type.Literal("cancelled"),
    Type.Literal("completed"),
  ]),
  startAt: Type.String({ format: "date-time" }),
  endAt: Type.String({ format: "date-time" }),
  timezone: Type.String(),
  createdAt: Type.String({ format: "date-time" }),
});

export const ConversationSchema = Type.Object({
  id: Type.String(),
  requestId: Type.String(),
  participantUserIds: Type.Array(Type.String()),
  status: Type.Union([Type.Literal("pending"), Type.Literal("open"), Type.Literal("closed")]),
  openedAt: Type.Optional(Type.String({ format: "date-time" })),
  lastMessageAt: Type.Optional(Type.String({ format: "date-time" })),
});

export const MessageSchema = Type.Object({
  id: Type.String(),
  conversationId: Type.String(),
  senderUserId: Type.String(),
  senderRole: Type.Union([Type.Literal("client"), Type.Literal("professional"), Type.Literal("system")]),
  kind: Type.Union([Type.Literal("text"), Type.Literal("system")]),
  body: Type.String(),
  createdAt: Type.String({ format: "date-time" }),
});

export const NotificationSchema = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  topic: Type.Union([
    Type.Literal("request_status_changed"),
    Type.Literal("quote_created"),
    Type.Literal("quote_approved"),
    Type.Literal("booking_confirmed"),
    Type.Literal("message_received"),
  ]),
  title: Type.String(),
  body: Type.String(),
  link: Type.String(),
  readAt: Type.Optional(Type.String({ format: "date-time" })),
  createdAt: Type.String({ format: "date-time" }),
  payload: Type.Optional(Type.Record(Type.String(), Type.String())),
});

export const ErrorSchema = Type.Object({
  message: Type.String(),
});
