import type {
  AuthIdentity,
  AvailabilityRule,
  Booking,
  BookingSlot,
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
import {
  acceptServiceRequest,
  approveQuote,
  confirmBooking,
  createQuote,
  createServiceRequest,
} from "@concertame/domain";

export interface DemoSeed {
  identities: AuthIdentity[];
  clientProfiles: ClientProfile[];
  categories: ServiceCategory[];
  professionalProfiles: ProfessionalProfile[];
  availabilityRules: AvailabilityRule[];
  availabilitySlots: BookingSlot[];
  requests: ServiceRequest[];
  timeline: RequestTimelineEntry[];
  conversations: Conversation[];
  messages: Message[];
  quotes: Quote[];
  bookings: Booking[];
  notifications: Notification[];
}

export const createDemoSeed = (): DemoSeed => {
  const now = "2026-03-09T09:00:00.000Z";

  const identities: AuthIdentity[] = [
    {
      userId: "client-1",
      provider: "clerk",
      providerUserId: "clerk_client_1",
      email: "ana@concertame.local",
      emailVerified: true,
      roles: ["client"],
      displayName: "Ana Martín",
    },
    {
      userId: "pro-user-1",
      provider: "clerk",
      providerUserId: "clerk_pro_1",
      email: "sergio@concertame.local",
      emailVerified: true,
      roles: ["professional"],
      displayName: "Sergio Ferrer",
    },
    {
      userId: "pro-user-2",
      provider: "clerk",
      providerUserId: "clerk_pro_2",
      email: "laura@concertame.local",
      emailVerified: true,
      roles: ["professional"],
      displayName: "Laura Costa",
    },
    {
      userId: "ops-1",
      provider: "internal",
      providerUserId: "ops_1",
      email: "ops@concertame.local",
      emailVerified: true,
      roles: ["operations", "admin"],
      displayName: "Ops Concertame",
    },
  ];

  const clientProfiles: ClientProfile[] = [
    {
      userId: "client-1",
      displayName: "Ana Martín",
      neighborhood: "Eixample",
      defaultAddress: "Carrer de Mallorca 10, Barcelona",
      phoneNumber: "+34 600 000 001",
    },
  ];

  const categories: ServiceCategory[] = [
    { id: "cat-plumbing", slug: "fontaneria", label: "Fontanería", description: "Fugas, atascos e instalaciones.", active: true },
    { id: "cat-electrical", slug: "electricidad", label: "Electricidad", description: "Reparaciones e instalaciones eléctricas.", active: true },
    { id: "cat-hvac", slug: "climatizacion", label: "Climatización", description: "Aire acondicionado y calefacción.", active: true },
  ];

  const professionalProfiles: ProfessionalProfile[] = [
    {
      id: "pro-1",
      userId: "pro-user-1",
      slug: "sergio-ferrer-fontaneria",
      categoryIds: ["cat-plumbing"],
      coordinates: { latitude: 41.3927, longitude: 2.1631 },
      displayName: "Sergio Ferrer",
      headline: "Fontanero verificado con respuesta en menos de 30 minutos",
      neighborhood: "Eixample",
      district: "Barcelona",
      distanceKm: 1.2,
      responseScore: 93,
      responseTimeMinutes: 22,
      rating: 4.9,
      reviewCount: 128,
      startingPriceCents: 6500,
      publicationStatus: "listed",
      verified: true,
      nextAvailabilityAt: "2026-03-09T14:00:00.000Z",
      biography: "Especialista en averías urgentes, pequeños trabajos y sustitución de grifería.",
      coverageAreas: [
        {
          id: "coverage-1",
          label: "Eixample y Gràcia",
          district: "Barcelona",
          city: "Barcelona",
          radiusKm: 6,
          center: { latitude: 41.3927, longitude: 2.1631 },
        },
      ],
      credentials: [
        { id: "cred-1", title: "Identidad verificada", detail: "Documento validado por operaciones.", verified: true },
        { id: "cred-2", title: "Autónomo activo", detail: "Alta fiscal validada.", verified: true },
      ],
      rateCard: [
        { id: "rate-1", label: "Visita diagnóstica", amountCents: 3500, note: "Se descuenta si se ejecuta el trabajo." },
        { id: "rate-2", label: "Hora adicional", amountCents: 4200 },
      ],
      reviewSnippets: [
        { id: "review-1", authorLabel: "Marta, Sant Antoni", rating: 5, comment: "Llegó rápido y resolvió la fuga en la primera visita.", createdAt: "2026-02-20T09:00:00.000Z" },
      ],
    },
    {
      id: "pro-2",
      userId: "pro-user-2",
      slug: "laura-costa-electricidad",
      categoryIds: ["cat-electrical"],
      coordinates: { latitude: 41.4036, longitude: 2.154 },
      displayName: "Laura Costa",
      headline: "Electricista para urgencias y revisiones residenciales",
      neighborhood: "Gràcia",
      district: "Barcelona",
      distanceKm: 2.4,
      responseScore: 88,
      responseTimeMinutes: 38,
      rating: 4.8,
      reviewCount: 93,
      startingPriceCents: 7200,
      publicationStatus: "listed",
      verified: true,
      nextAvailabilityAt: "2026-03-09T16:30:00.000Z",
      biography: "Revisiones de cuadro, enchufes y averías urgentes con diagnóstico claro.",
      coverageAreas: [
        {
          id: "coverage-2",
          label: "Gràcia y Sarrià",
          district: "Barcelona",
          city: "Barcelona",
          radiusKm: 7,
          center: { latitude: 41.4036, longitude: 2.154 },
        },
      ],
      credentials: [
        { id: "cred-3", title: "Identidad verificada", detail: "Documento validado por operaciones.", verified: true },
      ],
      rateCard: [
        { id: "rate-3", label: "Visita diagnóstica", amountCents: 3900 },
      ],
      reviewSnippets: [
        { id: "review-2", authorLabel: "Jordi, Gràcia", rating: 5, comment: "Explicó el problema y dejó presupuesto claro.", createdAt: "2026-02-27T09:00:00.000Z" },
      ],
    },
  ];

  const availabilityRules: AvailabilityRule[] = [
    {
      id: "rule-1",
      professionalId: "pro-1",
      weekday: 1,
      startMinute: 540,
      endMinute: 1080,
      slotDurationMinutes: 60,
      timezone: "Europe/Madrid",
    },
    {
      id: "rule-2",
      professionalId: "pro-2",
      weekday: 1,
      startMinute: 600,
      endMinute: 1140,
      slotDurationMinutes: 90,
      timezone: "Europe/Madrid",
    },
  ];

  const availabilitySlots: BookingSlot[] = [
    {
      id: "slot-1",
      professionalId: "pro-1",
      startAt: "2026-03-09T14:00:00.000Z",
      endAt: "2026-03-09T15:00:00.000Z",
      timezone: "Europe/Madrid",
      available: true,
      label: "Hoy 15:00",
    },
    {
      id: "slot-2",
      professionalId: "pro-1",
      startAt: "2026-03-09T16:00:00.000Z",
      endAt: "2026-03-09T17:00:00.000Z",
      timezone: "Europe/Madrid",
      available: true,
      label: "Hoy 17:00",
    },
    {
      id: "slot-3",
      professionalId: "pro-2",
      startAt: "2026-03-09T16:30:00.000Z",
      endAt: "2026-03-09T18:00:00.000Z",
      timezone: "Europe/Madrid",
      available: true,
      label: "Hoy 17:30",
    },
  ];

  const requestCreated = createServiceRequest(
    {
      id: "req-1",
      clientUserId: "client-1",
      professionalId: "pro-1",
      categoryId: "cat-plumbing",
      urgency: "urgent",
      serviceAddress: "Carrer de Mallorca 10, Barcelona",
      neighborhood: "Eixample",
      issueTitle: "Fuga debajo del fregadero",
      details: "Pierde agua de forma continua al abrir el grifo.",
      intakeSummary: "Urgente, cocina, posible fuga en sifón.",
      requestedWindow: "Hoy por la tarde",
    },
    now,
  );

  const requestAccepted = acceptServiceRequest(requestCreated.request, "pro-user-1", "conv-1", "2026-03-09T09:10:00.000Z");
  const quoted = createQuote(
    requestAccepted.request,
    {
      id: "quote-1",
      requestId: requestAccepted.request.id,
      professionalId: "pro-1",
      expiresAt: "2026-03-09T20:00:00.000Z",
      scope: "Sustitución de sifón, sellado y prueba de estanqueidad.",
      notes: "Material incluido salvo sustituciones extraordinarias.",
      lineItems: [
        { id: "quote-line-1", label: "Visita urgente", detail: "Diagnóstico y desplazamiento", amountCents: 3500 },
        { id: "quote-line-2", label: "Reparación", detail: "Sustitución de sifón y sellado", amountCents: 6200 },
      ],
    },
    "pro-user-1",
    "2026-03-09T09:20:00.000Z",
  );
  const quoteApproved = approveQuote(quoted.request, quoted.quote, "client-1", "2026-03-09T09:35:00.000Z");
  const bookingConfirmed = confirmBooking(
    quoteApproved.request,
    availabilitySlots[0]!,
    [],
    "client-1",
    "booking-1",
    "client-1",
    "2026-03-09T09:40:00.000Z",
  );

  const conversations: Conversation[] = [requestAccepted.conversation];
  const messages: Message[] = [
    {
      id: "msg-1",
      conversationId: "conv-1",
      senderUserId: "pro-user-1",
      senderRole: "professional",
      kind: "text",
      body: "Puedo pasar hoy y revisar la fuga antes de preparar el presupuesto.",
      createdAt: "2026-03-09T09:12:00.000Z",
    },
    {
      id: "msg-2",
      conversationId: "conv-1",
      senderUserId: "client-1",
      senderRole: "client",
      kind: "text",
      body: "Perfecto, me viene bien esta tarde.",
      createdAt: "2026-03-09T09:13:00.000Z",
    },
  ];

  const notifications: Notification[] = [
    {
      id: "notif-1",
      userId: "client-1",
      topic: "quote_created",
      title: "Nuevo presupuesto disponible",
      body: "Sergio Ferrer envió un presupuesto para tu solicitud.",
      link: "/requests/req-1/quote",
      createdAt: "2026-03-09T09:20:00.000Z",
      payload: { requestId: "req-1" },
    },
    {
      id: "notif-2",
      userId: "pro-user-1",
      topic: "booking_confirmed",
      title: "Visita confirmada",
      body: "Ana confirmó la visita para hoy a las 15:00.",
      link: "/requests/req-1",
      createdAt: "2026-03-09T09:40:00.000Z",
      payload: { requestId: "req-1", bookingId: "booking-1" },
    },
  ];

  return {
    identities,
    clientProfiles,
    categories,
    professionalProfiles,
    availabilityRules,
    availabilitySlots,
    requests: [bookingConfirmed.request],
    timeline: [
      requestCreated.timelineEntry,
      requestAccepted.timelineEntry,
      quoted.timelineEntry,
      quoteApproved.timelineEntry,
      bookingConfirmed.timelineEntry,
    ],
    conversations,
    messages,
    quotes: [quoteApproved.quote],
    bookings: [bookingConfirmed.booking],
    notifications,
  };
};
