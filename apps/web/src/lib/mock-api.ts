import type { BookingSlot, ProfessionalProfile, ProfessionalSummary, ServiceCategory } from "@concertame/domain";

interface SearchProfessionalsQuery {
  categoryId?: string;
  neighborhood?: string;
  radiusKm?: number;
  urgency?: string;
  maxStartingPriceCents?: number;
  minRating?: number;
  onlyAvailableToday?: boolean;
}

const dayFormatter = new Intl.DateTimeFormat("es-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const timeFormatter = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
});

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const startOfDay = (date: Date): Date => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

const addMinutes = (date: Date, minutes: number): Date => new Date(date.getTime() + minutes * 60_000);

const createSlot = (
  id: string,
  professionalId: string,
  dayOffset: number,
  hour: number,
  minute: number,
  durationMinutes: number,
): BookingSlot => {
  const start = startOfDay(new Date());
  start.setDate(start.getDate() + dayOffset);
  start.setHours(hour, minute, 0, 0);
  const end = addMinutes(start, durationMinutes);

  return {
    id,
    professionalId,
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    timezone: "Europe/Madrid",
    available: true,
    label: `${dayFormatter.format(start)} · ${timeFormatter.format(start)}`,
  };
};

const categories: ServiceCategory[] = [
  { id: "cat-plumbing", slug: "fontaneria", label: "Fontanería", description: "Fugas, atascos e instalaciones.", active: true },
  { id: "cat-electrical", slug: "electricidad", label: "Electricidad", description: "Reparaciones e instalaciones eléctricas.", active: true },
  { id: "cat-hvac", slug: "climatizacion", label: "Climatización", description: "Aire acondicionado y calefacción.", active: true },
];

const baseAvailabilitySlots: BookingSlot[] = [
  createSlot("slot-1", "pro-1", 0, 12, 0, 60),
  createSlot("slot-2", "pro-1", 1, 10, 0, 60),
  createSlot("slot-3", "pro-1", 2, 16, 30, 60),
  createSlot("slot-4", "pro-2", 0, 15, 30, 90),
  createSlot("slot-5", "pro-2", 1, 18, 0, 90),
  createSlot("slot-6", "pro-3", 1, 9, 0, 120),
  createSlot("slot-7", "pro-3", 3, 11, 0, 120),
];

const baseProfiles: ProfessionalProfile[] = [
  {
    id: "pro-1",
    userId: "pro-user-1",
    slug: "sergio-ferrer-fontaneria",
    categoryIds: ["cat-plumbing"],
    coordinates: { latitude: 41.3927, longitude: 2.1631 },
    displayName: "Sergio Ferrer",
    headline: "Fontanero verificado para urgencias domésticas y arreglos rápidos.",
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
    nextAvailabilityAt: baseAvailabilitySlots.find((slot) => slot.professionalId === "pro-1")?.startAt,
    biography: "Especialista en averías urgentes, pequeños trabajos, cambio de grifería y reparación de fugas.",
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
      { id: "cred-2", title: "Autónomo activo", detail: "Alta fiscal y cobertura revisadas.", verified: true },
    ],
    rateCard: [
      { id: "rate-1", label: "Visita diagnóstica", amountCents: 3500, note: "Se descuenta si se ejecuta el trabajo." },
      { id: "rate-2", label: "Hora adicional", amountCents: 4200 },
    ],
    reviewSnippets: [
      {
        id: "review-1",
        authorLabel: "Marta, Sant Antoni",
        rating: 5,
        comment: "Llegó rápido y resolvió la fuga en la primera visita.",
        createdAt: addMinutes(new Date(), -60 * 24 * 10).toISOString(),
      },
    ],
  },
  {
    id: "pro-2",
    userId: "pro-user-2",
    slug: "laura-costa-electricidad",
    categoryIds: ["cat-electrical"],
    coordinates: { latitude: 41.4036, longitude: 2.154 },
    displayName: "Laura Costa",
    headline: "Electricista para urgencias, revisiones de cuadro y circuitos residenciales.",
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
    nextAvailabilityAt: baseAvailabilitySlots.find((slot) => slot.professionalId === "pro-2")?.startAt,
    biography: "Revisiones de cuadro, enchufes, iluminación y averías con diagnóstico claro y presupuesto inmediato.",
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
      { id: "rate-4", label: "Revisión de cuadro", amountCents: 6800, note: "Incluye medición básica y ajuste menor." },
    ],
    reviewSnippets: [
      {
        id: "review-2",
        authorLabel: "Jordi, Gràcia",
        rating: 5,
        comment: "Explicó el problema y dejó presupuesto claro.",
        createdAt: addMinutes(new Date(), -60 * 24 * 13).toISOString(),
      },
    ],
  },
  {
    id: "pro-3",
    userId: "pro-user-3",
    slug: "nuria-soler-climatizacion",
    categoryIds: ["cat-hvac"],
    coordinates: { latitude: 41.4124, longitude: 2.1851 },
    displayName: "Nuria Soler",
    headline: "Climatización residencial: aire, calefacción y mantenimiento preventivo.",
    neighborhood: "Sant Martí",
    district: "Barcelona",
    distanceKm: 4.1,
    responseScore: 81,
    responseTimeMinutes: 55,
    rating: 4.7,
    reviewCount: 64,
    startingPriceCents: 7900,
    publicationStatus: "listed",
    verified: true,
    nextAvailabilityAt: baseAvailabilitySlots.find((slot) => slot.professionalId === "pro-3")?.startAt,
    biography: "Instalación, mantenimiento y revisión de equipos de climatización con foco en confort y consumo.",
    coverageAreas: [
      {
        id: "coverage-3",
        label: "Sant Martí y Poblenou",
        district: "Barcelona",
        city: "Barcelona",
        radiusKm: 8,
        center: { latitude: 41.4124, longitude: 2.1851 },
      },
    ],
    credentials: [
      { id: "cred-5", title: "Identidad verificada", detail: "Documento validado por operaciones.", verified: true },
      { id: "cred-6", title: "Mantenimiento de climatización", detail: "Experiencia acreditada en climatización residencial.", verified: true },
    ],
    rateCard: [
      { id: "rate-5", label: "Diagnóstico inicial", amountCents: 4500 },
      { id: "rate-6", label: "Mantenimiento preventivo", amountCents: 8900 },
    ],
    reviewSnippets: [
      {
        id: "review-3",
        authorLabel: "Clara, Poblenou",
        rating: 5,
        comment: "Muy ordenada y puntual. Dejó el equipo funcionando perfecto.",
        createdAt: addMinutes(new Date(), -60 * 24 * 7).toISOString(),
      },
    ],
  },
];

interface MockProfessionalSeed {
  availability: Array<{
    dayOffset: number;
    durationMinutes: number;
    hour: number;
    minute: number;
  }>;
  biography: string;
  categoryId: string;
  coordinates: { latitude: number; longitude: number };
  coverageLabel: string;
  coverageRadiusKm: number;
  credentials: Array<{
    detail: string;
    title: string;
  }>;
  displayName: string;
  distanceKm: number;
  headline: string;
  id: string;
  neighborhood: "Eixample" | "Gràcia" | "Sant Martí";
  rateCard: Array<{
    amountCents: number;
    label: string;
    note?: string;
  }>;
  responseScore: number;
  responseTimeMinutes: number;
  review: {
    authorLabel: string;
    comment: string;
    daysAgo: number;
    rating: number;
  };
  reviewCount: number;
  slug: string;
  startingPriceCents: number;
  userId: string;
  rating: number;
}

const additionalProfileSeeds: MockProfessionalSeed[] = [
  {
    id: "pro-4",
    userId: "pro-user-4",
    slug: "marc-vidal-fontaneria",
    categoryId: "cat-plumbing",
    coordinates: { latitude: 41.3874, longitude: 2.1686 },
    displayName: "Marc Vidal",
    headline: "Fontanero para fugas, termos y reparaciones en pisos del centro.",
    neighborhood: "Eixample",
    distanceKm: 1.6,
    responseScore: 89,
    responseTimeMinutes: 27,
    rating: 4.8,
    reviewCount: 84,
    startingPriceCents: 6100,
    biography: "Especialista en mantenimiento doméstico, grifería y reparaciones rápidas con presupuesto claro.",
    coverageLabel: "Eixample y Sant Antoni",
    coverageRadiusKm: 5,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Atención de urgencias", detail: "Experiencia acreditada en intervenciones rápidas." },
    ],
    rateCard: [
      { label: "Visita diagnóstica", amountCents: 3200 },
      { label: "Reparación de fuga", amountCents: 5900, note: "Incluye mano de obra básica." },
    ],
    review: { authorLabel: "Nadia, Universitat", rating: 5, comment: "Resolutivo y muy prolijo. Explicó todo antes de empezar.", daysAgo: 9 },
    availability: [
      { dayOffset: 0, hour: 13, minute: 30, durationMinutes: 60 },
      { dayOffset: 1, hour: 10, minute: 30, durationMinutes: 60 },
      { dayOffset: 2, hour: 17, minute: 0, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-5",
    userId: "pro-user-5",
    slug: "pau-riera-fontaneria",
    categoryId: "cat-plumbing",
    coordinates: { latitude: 41.4058, longitude: 2.1589 },
    displayName: "Pau Riera",
    headline: "Fontanería de confianza para atascos, cisternas y calentadores.",
    neighborhood: "Gràcia",
    distanceKm: 2.1,
    responseScore: 86,
    responseTimeMinutes: 33,
    rating: 4.7,
    reviewCount: 71,
    startingPriceCents: 5800,
    biography: "Trabajos en cocinas y baños, con foco en tiempos de respuesta y reparación sin sorpresas.",
    coverageLabel: "Gràcia y Guinardó",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Mantenimiento residencial", detail: "Experiencia en reparaciones cotidianas y termos." },
    ],
    rateCard: [
      { label: "Desatasco básico", amountCents: 5400 },
      { label: "Cambio de cisterna", amountCents: 7600 },
    ],
    review: { authorLabel: "Oriol, Vila de Gràcia", rating: 5, comment: "Vino el mismo día y dejó todo funcionando perfecto.", daysAgo: 14 },
    availability: [
      { dayOffset: 0, hour: 16, minute: 0, durationMinutes: 60 },
      { dayOffset: 1, hour: 9, minute: 30, durationMinutes: 60 },
      { dayOffset: 3, hour: 12, minute: 0, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-6",
    userId: "pro-user-6",
    slug: "carla-navarro-fontaneria",
    categoryId: "cat-plumbing",
    coordinates: { latitude: 41.4108, longitude: 2.1962 },
    displayName: "Carla Navarro",
    headline: "Fontanería para reformas ligeras y averías de agua en Sant Martí.",
    neighborhood: "Sant Martí",
    distanceKm: 3.6,
    responseScore: 82,
    responseTimeMinutes: 41,
    rating: 4.6,
    reviewCount: 56,
    startingPriceCents: 6300,
    biography: "Manejo instalaciones de cocina y baño, fugas pequeñas y recambios de piezas habituales.",
    coverageLabel: "Sant Martí y Poblenou",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Instalaciones de baño", detail: "Proyectos residenciales y recambio de piezas." },
    ],
    rateCard: [
      { label: "Visita diagnóstica", amountCents: 3400 },
      { label: "Cambio de grifería", amountCents: 6900 },
    ],
    review: { authorLabel: "Helena, Poblenou", rating: 4, comment: "Ordenada, puntual y con muy buena comunicación.", daysAgo: 11 },
    availability: [
      { dayOffset: 1, hour: 8, minute: 30, durationMinutes: 90 },
      { dayOffset: 2, hour: 14, minute: 0, durationMinutes: 60 },
      { dayOffset: 4, hour: 18, minute: 0, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-7",
    userId: "pro-user-7",
    slug: "irene-casas-electricidad",
    categoryId: "cat-electrical",
    coordinates: { latitude: 41.3899, longitude: 2.1578 },
    displayName: "Irene Casas",
    headline: "Electricista para revisiones de cuadro, luces y enchufes en Eixample.",
    neighborhood: "Eixample",
    distanceKm: 1.9,
    responseScore: 91,
    responseTimeMinutes: 24,
    rating: 4.9,
    reviewCount: 102,
    startingPriceCents: 7400,
    biography: "Instalaciones pequeñas, revisiones de seguridad y resolución de fallos en viviendas.",
    coverageLabel: "Eixample y Les Corts",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Seguridad eléctrica", detail: "Revisiones de cuadro y circuitos residenciales." },
    ],
    rateCard: [
      { label: "Diagnóstico eléctrico", amountCents: 3900 },
      { label: "Revisión de cuadro", amountCents: 7100 },
    ],
    review: { authorLabel: "Pilar, Eixample", rating: 5, comment: "Muy clara al explicar el fallo y rápida en resolverlo.", daysAgo: 6 },
    availability: [
      { dayOffset: 0, hour: 11, minute: 0, durationMinutes: 60 },
      { dayOffset: 1, hour: 16, minute: 30, durationMinutes: 90 },
      { dayOffset: 2, hour: 18, minute: 0, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-8",
    userId: "pro-user-8",
    slug: "daniel-roig-electricidad",
    categoryId: "cat-electrical",
    coordinates: { latitude: 41.4013, longitude: 2.1532 },
    displayName: "Daniel Roig",
    headline: "Electricidad residencial para urgencias leves y mejoras de iluminación.",
    neighborhood: "Gràcia",
    distanceKm: 2.7,
    responseScore: 84,
    responseTimeMinutes: 36,
    rating: 4.7,
    reviewCount: 67,
    startingPriceCents: 6900,
    biography: "Cuadros, enchufes, puntos de luz y pequeñas instalaciones con materiales certificados.",
    coverageLabel: "Gràcia y Eixample",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Instalación de iluminación", detail: "Montaje y recambio de luminarias domésticas." },
    ],
    rateCard: [
      { label: "Visita técnica", amountCents: 3600 },
      { label: "Instalación de enchufe", amountCents: 6200 },
    ],
    review: { authorLabel: "Berta, Camp d'en Grassot", rating: 5, comment: "Muy amable y dejó todo limpio al terminar.", daysAgo: 12 },
    availability: [
      { dayOffset: 0, hour: 17, minute: 30, durationMinutes: 60 },
      { dayOffset: 2, hour: 9, minute: 0, durationMinutes: 60 },
      { dayOffset: 3, hour: 15, minute: 0, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-9",
    userId: "pro-user-9",
    slug: "alba-moya-electricidad",
    categoryId: "cat-electrical",
    coordinates: { latitude: 41.4119, longitude: 2.1938 },
    displayName: "Alba Moya",
    headline: "Electricista para revisiones de cocina, horno y tomas de corriente.",
    neighborhood: "Sant Martí",
    distanceKm: 3.9,
    responseScore: 80,
    responseTimeMinutes: 47,
    rating: 4.6,
    reviewCount: 49,
    startingPriceCents: 6700,
    biography: "Atiendo viviendas con incidencias en cocina, horno, cuadros y circuitos de uso diario.",
    coverageLabel: "Sant Martí y Clot",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Reparaciones domésticas", detail: "Incidencias frecuentes en instalaciones de cocina." },
    ],
    rateCard: [
      { label: "Revisión de toma", amountCents: 3500 },
      { label: "Reparación de circuito", amountCents: 6800 },
    ],
    review: { authorLabel: "Eric, Sant Martí", rating: 4, comment: "Detectó rápido el problema y dejó recomendaciones útiles.", daysAgo: 8 },
    availability: [
      { dayOffset: 1, hour: 11, minute: 30, durationMinutes: 60 },
      { dayOffset: 2, hour: 16, minute: 0, durationMinutes: 60 },
      { dayOffset: 4, hour: 10, minute: 0, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-10",
    userId: "pro-user-10",
    slug: "victor-serra-electricidad",
    categoryId: "cat-electrical",
    coordinates: { latitude: 41.3956, longitude: 2.1712 },
    displayName: "Victor Serra",
    headline: "Electricista para cuadros, automatismos y mantenimientos programados.",
    neighborhood: "Eixample",
    distanceKm: 1.4,
    responseScore: 87,
    responseTimeMinutes: 29,
    rating: 4.8,
    reviewCount: 88,
    startingPriceCents: 7600,
    biography: "Combino reparaciones urgentes con mejoras de iluminación y ajustes de cuadro general.",
    coverageLabel: "Eixample y Dreta",
    coverageRadiusKm: 5,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Cuadro eléctrico", detail: "Intervenciones y ajustes en cuadros residenciales." },
    ],
    rateCard: [
      { label: "Revisión general", amountCents: 4100 },
      { label: "Automatismo básico", amountCents: 8200 },
    ],
    review: { authorLabel: "Laia, Dreta", rating: 5, comment: "Muy profesional y con tiempos claros desde el minuto uno.", daysAgo: 15 },
    availability: [
      { dayOffset: 0, hour: 14, minute: 30, durationMinutes: 60 },
      { dayOffset: 1, hour: 12, minute: 0, durationMinutes: 60 },
      { dayOffset: 3, hour: 17, minute: 30, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-11",
    userId: "pro-user-11",
    slug: "gemma-prat-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.4042, longitude: 2.1594 },
    displayName: "Gemma Prat",
    headline: "Climatización para aire acondicionado, mantenimiento y revisión estacional.",
    neighborhood: "Gràcia",
    distanceKm: 2.2,
    responseScore: 90,
    responseTimeMinutes: 31,
    rating: 4.8,
    reviewCount: 77,
    startingPriceCents: 8300,
    biography: "Mantenimiento, puesta a punto y diagnóstico de equipos split y multisplit en viviendas.",
    coverageLabel: "Gràcia y Eixample",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Climatización residencial", detail: "Mantenimiento y revisión de equipos domésticos." },
    ],
    rateCard: [
      { label: "Diagnóstico inicial", amountCents: 4700 },
      { label: "Mantenimiento completo", amountCents: 9200 },
    ],
    review: { authorLabel: "Sergi, Gràcia", rating: 5, comment: "Muy prolija. El aire quedó enfriando perfecto.", daysAgo: 5 },
    availability: [
      { dayOffset: 0, hour: 18, minute: 30, durationMinutes: 90 },
      { dayOffset: 1, hour: 10, minute: 0, durationMinutes: 90 },
      { dayOffset: 2, hour: 13, minute: 30, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-12",
    userId: "pro-user-12",
    slug: "ruben-ortiz-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.4172, longitude: 2.1915 },
    displayName: "Ruben Ortiz",
    headline: "Aire y calefacción para averías, revisión de gas y mantenimiento preventivo.",
    neighborhood: "Sant Martí",
    distanceKm: 4.4,
    responseScore: 79,
    responseTimeMinutes: 52,
    rating: 4.6,
    reviewCount: 52,
    startingPriceCents: 8100,
    biography: "Atención a fallos de climatización, calefacción doméstica y tareas de mantenimiento recurrente.",
    coverageLabel: "Sant Martí y Poblenou",
    coverageRadiusKm: 8,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Mantenimiento de equipos", detail: "Intervenciones en aire y calefacción residencial." },
    ],
    rateCard: [
      { label: "Diagnóstico de equipo", amountCents: 4500 },
      { label: "Revisión estacional", amountCents: 8700 },
    ],
    review: { authorLabel: "Aina, Diagonal Mar", rating: 4, comment: "Rápido y muy correcto. Me ayudó a entender el mantenimiento.", daysAgo: 10 },
    availability: [
      { dayOffset: 1, hour: 9, minute: 30, durationMinutes: 90 },
      { dayOffset: 2, hour: 17, minute: 0, durationMinutes: 60 },
      { dayOffset: 4, hour: 12, minute: 0, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-13",
    userId: "pro-user-13",
    slug: "clara-bosch-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.3918, longitude: 2.1625 },
    displayName: "Clara Bosch",
    headline: "Técnica de climatización para puesta a punto de aire y bomba de calor.",
    neighborhood: "Eixample",
    distanceKm: 1.8,
    responseScore: 92,
    responseTimeMinutes: 26,
    rating: 4.9,
    reviewCount: 96,
    startingPriceCents: 8800,
    biography: "Trabajo con equipos residenciales, revisiones preventivas y optimización del rendimiento.",
    coverageLabel: "Eixample y Sagrada Família",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Bombas de calor", detail: "Experiencia acreditada en climatización eficiente." },
    ],
    rateCard: [
      { label: "Visita técnica", amountCents: 4900 },
      { label: "Puesta a punto", amountCents: 9600 },
    ],
    review: { authorLabel: "Mariona, Fort Pienc", rating: 5, comment: "Muy detallista y muy clara al recomendar mantenimiento.", daysAgo: 7 },
    availability: [
      { dayOffset: 0, hour: 12, minute: 30, durationMinutes: 60 },
      { dayOffset: 1, hour: 18, minute: 0, durationMinutes: 90 },
      { dayOffset: 3, hour: 10, minute: 30, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-14",
    userId: "pro-user-14",
    slug: "toni-mas-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.4096, longitude: 2.1884 },
    displayName: "Toni Mas",
    headline: "Climatización residencial para averías de aire y mantenimiento integral.",
    neighborhood: "Sant Martí",
    distanceKm: 3.8,
    responseScore: 83,
    responseTimeMinutes: 43,
    rating: 4.7,
    reviewCount: 61,
    startingPriceCents: 8400,
    biography: "Mantenimiento integral, revisión de filtros y resolución de fallos habituales en verano e invierno.",
    coverageLabel: "Sant Martí y Clot",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Revisión preventiva", detail: "Mantenimiento periódico en climatización del hogar." },
    ],
    rateCard: [
      { label: "Diagnóstico inicial", amountCents: 4600 },
      { label: "Mantenimiento preventivo", amountCents: 9100 },
    ],
    review: { authorLabel: "Roc, El Clot", rating: 5, comment: "Buen trato, llegó en horario y dejó el aire andando perfecto.", daysAgo: 16 },
    availability: [
      { dayOffset: 1, hour: 14, minute: 30, durationMinutes: 60 },
      { dayOffset: 2, hour: 11, minute: 0, durationMinutes: 60 },
      { dayOffset: 4, hour: 16, minute: 30, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-15",
    userId: "pro-user-15",
    slug: "julia-rovira-fontaneria",
    categoryId: "cat-plumbing",
    coordinates: { latitude: 41.3971, longitude: 2.1548 },
    displayName: "Julia Rovira",
    headline: "Fontanería para cocinas, baños y pequeños arreglos con respuesta ágil.",
    neighborhood: "Gràcia",
    distanceKm: 2.5,
    responseScore: 85,
    responseTimeMinutes: 35,
    rating: 4.8,
    reviewCount: 78,
    startingPriceCents: 6000,
    biography: "Resuelvo fugas, sifones, griferías y trabajos pequeños con foco en claridad y tiempos realistas.",
    coverageLabel: "Gràcia y Eixample",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Instalaciones domésticas", detail: "Cambios de grifería y pequeñas reparaciones." },
    ],
    rateCard: [
      { label: "Visita diagnóstica", amountCents: 3300 },
      { label: "Reparación básica", amountCents: 6200 },
    ],
    review: { authorLabel: "Pol, Gràcia", rating: 5, comment: "Muy buena atención y reparación impecable.", daysAgo: 4 },
    availability: [
      { dayOffset: 0, hour: 19, minute: 0, durationMinutes: 60 },
      { dayOffset: 1, hour: 12, minute: 30, durationMinutes: 60 },
      { dayOffset: 3, hour: 9, minute: 30, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-16",
    userId: "pro-user-16",
    slug: "mireia-duarte-fontaneria",
    categoryId: "cat-plumbing",
    coordinates: { latitude: 41.4145, longitude: 2.1981 },
    displayName: "Mireia Duarte",
    headline: "Fontanería doméstica para fugas, cisternas y arreglos rápidos en Sant Martí.",
    neighborhood: "Sant Martí",
    distanceKm: 3.7,
    responseScore: 88,
    responseTimeMinutes: 28,
    rating: 4.8,
    reviewCount: 69,
    startingPriceCents: 6400,
    biography: "Trabajo averías de agua, grifería, sifones y pequeños recambios con tiempos de respuesta realistas.",
    coverageLabel: "Sant Martí y Poblenou",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Urgencias domésticas", detail: "Intervenciones frecuentes en baños y cocinas residenciales." },
    ],
    rateCard: [
      { label: "Visita diagnóstica", amountCents: 3500 },
      { label: "Reparación de fuga", amountCents: 7100 },
    ],
    review: { authorLabel: "Gisela, Poblenou", rating: 5, comment: "Llegó muy rápido y dejó todo resuelto en una sola visita.", daysAgo: 6 },
    availability: [
      { dayOffset: 0, hour: 10, minute: 30, durationMinutes: 60 },
      { dayOffset: 1, hour: 15, minute: 0, durationMinutes: 60 },
      { dayOffset: 2, hour: 18, minute: 0, durationMinutes: 90 },
    ],
  },
  {
    id: "pro-17",
    userId: "pro-user-17",
    slug: "xavi-pons-electricidad",
    categoryId: "cat-electrical",
    coordinates: { latitude: 41.4084, longitude: 2.2011 },
    displayName: "Xavi Pons",
    headline: "Electricista para averías residenciales y revisiones de cuadro en Sant Martí.",
    neighborhood: "Sant Martí",
    distanceKm: 4.2,
    responseScore: 86,
    responseTimeMinutes: 32,
    rating: 4.7,
    reviewCount: 73,
    startingPriceCents: 7100,
    biography: "Reviso cuadros, enchufes, puntos de luz y fallos habituales en viviendas con presupuesto claro.",
    coverageLabel: "Sant Martí y Clot",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Revisión de instalaciones", detail: "Experiencia en cuadros y circuitos de uso diario." },
    ],
    rateCard: [
      { label: "Diagnóstico eléctrico", amountCents: 3800 },
      { label: "Ajuste de cuadro", amountCents: 7400 },
    ],
    review: { authorLabel: "Nora, Sant Martí", rating: 5, comment: "Muy claro, ordenado y rápido para detectar el fallo.", daysAgo: 7 },
    availability: [
      { dayOffset: 0, hour: 12, minute: 0, durationMinutes: 60 },
      { dayOffset: 1, hour: 17, minute: 0, durationMinutes: 90 },
      { dayOffset: 3, hour: 9, minute: 30, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-18",
    userId: "pro-user-18",
    slug: "adria-ferres-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.3907, longitude: 2.1704 },
    displayName: "Adrià Ferrés",
    headline: "Climatización para aire, bomba de calor y mantenimiento preventivo en Eixample.",
    neighborhood: "Eixample",
    distanceKm: 1.6,
    responseScore: 89,
    responseTimeMinutes: 30,
    rating: 4.8,
    reviewCount: 81,
    startingPriceCents: 8500,
    biography: "Mantengo equipos de aire y calefacción residencial con foco en rendimiento, limpieza y consumo.",
    coverageLabel: "Eixample y Sant Antoni",
    coverageRadiusKm: 6,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Mantenimiento de climatización", detail: "Equipos split, multisplit y bomba de calor." },
    ],
    rateCard: [
      { label: "Visita técnica", amountCents: 4800 },
      { label: "Mantenimiento completo", amountCents: 9300 },
    ],
    review: { authorLabel: "Ariadna, Eixample", rating: 5, comment: "Muy prolijo y con recomendaciones útiles para mantener el equipo.", daysAgo: 8 },
    availability: [
      { dayOffset: 0, hour: 15, minute: 30, durationMinutes: 90 },
      { dayOffset: 2, hour: 10, minute: 0, durationMinutes: 60 },
      { dayOffset: 3, hour: 18, minute: 0, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-19",
    userId: "pro-user-19",
    slug: "marta-vila-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.4068, longitude: 2.1603 },
    displayName: "Marta Vila",
    headline: "Técnica de climatización para revisiones de aire y calefacción en Gràcia.",
    neighborhood: "Gràcia",
    distanceKm: 2.3,
    responseScore: 87,
    responseTimeMinutes: 34,
    rating: 4.7,
    reviewCount: 66,
    startingPriceCents: 8200,
    biography: "Reviso equipos domésticos, limpieza de filtros y ajustes para mejorar rendimiento y confort.",
    coverageLabel: "Gràcia y Eixample",
    coverageRadiusKm: 7,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Revisión estacional", detail: "Mantenimiento preventivo en climatización del hogar." },
    ],
    rateCard: [
      { label: "Diagnóstico inicial", amountCents: 4500 },
      { label: "Puesta a punto", amountCents: 8900 },
    ],
    review: { authorLabel: "Joan, Gràcia", rating: 5, comment: "Muy buena experiencia, dejó el sistema listo para la temporada.", daysAgo: 9 },
    availability: [
      { dayOffset: 0, hour: 11, minute: 30, durationMinutes: 60 },
      { dayOffset: 1, hour: 16, minute: 0, durationMinutes: 90 },
      { dayOffset: 4, hour: 9, minute: 0, durationMinutes: 60 },
    ],
  },
  {
    id: "pro-20",
    userId: "pro-user-20",
    slug: "enric-sola-climatizacion",
    categoryId: "cat-hvac",
    coordinates: { latitude: 41.4161, longitude: 2.1974 },
    displayName: "Enric Solà",
    headline: "Climatización residencial para averías y mantenimiento en Sant Martí.",
    neighborhood: "Sant Martí",
    distanceKm: 4.0,
    responseScore: 85,
    responseTimeMinutes: 37,
    rating: 4.7,
    reviewCount: 58,
    startingPriceCents: 8000,
    biography: "Atiendo fallos habituales de aire acondicionado y calefacción con diagnóstico y mantenimiento claro.",
    coverageLabel: "Sant Martí y Poblenou",
    coverageRadiusKm: 8,
    credentials: [
      { title: "Identidad verificada", detail: "Documento validado por operaciones." },
      { title: "Averías residenciales", detail: "Experiencia en climatización doméstica y revisiones preventivas." },
    ],
    rateCard: [
      { label: "Visita diagnóstica", amountCents: 4400 },
      { label: "Mantenimiento preventivo", amountCents: 8800 },
    ],
    review: { authorLabel: "Elisabet, Poblenou", rating: 4, comment: "Muy puntual y resolutivo. El equipo quedó funcionando mucho mejor.", daysAgo: 5 },
    availability: [
      { dayOffset: 0, hour: 13, minute: 0, durationMinutes: 60 },
      { dayOffset: 2, hour: 17, minute: 30, durationMinutes: 90 },
      { dayOffset: 4, hour: 11, minute: 0, durationMinutes: 60 },
    ],
  },
];

const buildMockProfessional = (seed: MockProfessionalSeed): { availability: BookingSlot[]; profile: ProfessionalProfile } => {
  const availability = seed.availability.map((slot, index) =>
    createSlot(
      `slot-${seed.id}-${index + 1}`,
      seed.id,
      slot.dayOffset,
      slot.hour,
      slot.minute,
      slot.durationMinutes,
    ),
  );

  return {
    availability,
    profile: {
      id: seed.id,
      userId: seed.userId,
      slug: seed.slug,
      categoryIds: [seed.categoryId],
      coordinates: seed.coordinates,
      displayName: seed.displayName,
      headline: seed.headline,
      neighborhood: seed.neighborhood,
      district: "Barcelona",
      distanceKm: seed.distanceKm,
      responseScore: seed.responseScore,
      responseTimeMinutes: seed.responseTimeMinutes,
      rating: seed.rating,
      reviewCount: seed.reviewCount,
      startingPriceCents: seed.startingPriceCents,
      publicationStatus: "listed",
      verified: true,
      nextAvailabilityAt: availability[0]?.startAt,
      biography: seed.biography,
      coverageAreas: [
        {
          id: `coverage-${seed.id}`,
          label: seed.coverageLabel,
          district: "Barcelona",
          city: "Barcelona",
          radiusKm: seed.coverageRadiusKm,
          center: seed.coordinates,
        },
      ],
      credentials: seed.credentials.map((credential, index) => ({
        id: `cred-${seed.id}-${index + 1}`,
        title: credential.title,
        detail: credential.detail,
        verified: true,
      })),
      rateCard: seed.rateCard.map((rate, index) => ({
        id: `rate-${seed.id}-${index + 1}`,
        label: rate.label,
        amountCents: rate.amountCents,
        note: rate.note,
      })),
      reviewSnippets: [
        {
          id: `review-${seed.id}-1`,
          authorLabel: seed.review.authorLabel,
          rating: seed.review.rating,
          comment: seed.review.comment,
          createdAt: addMinutes(new Date(), -60 * 24 * seed.review.daysAgo).toISOString(),
        },
      ],
    },
  };
};

const additionalCatalog = additionalProfileSeeds.map(buildMockProfessional);
const additionalAvailabilitySlots = additionalCatalog.flatMap((item) => item.availability);
const availabilitySlots: BookingSlot[] = [...baseAvailabilitySlots, ...additionalAvailabilitySlots];
const profiles: ProfessionalProfile[] = [...baseProfiles, ...additionalCatalog.map((item) => item.profile)];

const isSameDay = (left: string, right: Date): boolean => {
  const value = new Date(left);
  return (
    value.getFullYear() === right.getFullYear() &&
    value.getMonth() === right.getMonth() &&
    value.getDate() === right.getDate()
  );
};

const toSummary = (profile: ProfessionalProfile): ProfessionalSummary => ({
  id: profile.id,
  userId: profile.userId,
  slug: profile.slug,
  categoryIds: profile.categoryIds,
  coordinates: profile.coordinates,
  displayName: profile.displayName,
  headline: profile.headline,
  neighborhood: profile.neighborhood,
  district: profile.district,
  distanceKm: profile.distanceKm,
  responseScore: profile.responseScore,
  responseTimeMinutes: profile.responseTimeMinutes,
  rating: profile.rating,
  reviewCount: profile.reviewCount,
  startingPriceCents: profile.startingPriceCents,
  publicationStatus: profile.publicationStatus,
  verified: profile.verified,
  nextAvailabilityAt: profile.nextAvailabilityAt,
});

const compareProfessionals = (left: ProfessionalSummary, right: ProfessionalSummary): number => {
  if (right.rating !== left.rating) {
    return right.rating - left.rating;
  }
  if (left.responseTimeMinutes !== right.responseTimeMinutes) {
    return left.responseTimeMinutes - right.responseTimeMinutes;
  }
  return left.startingPriceCents - right.startingPriceCents;
};

export const mockSearchApi = {
  async listCategories(): Promise<ServiceCategory[]> {
    return clone(categories);
  },

  async searchProfessionals(query: SearchProfessionalsQuery): Promise<{ results: ProfessionalSummary[] }> {
    const today = new Date();
    const results = profiles
      .filter((profile) => profile.publicationStatus === "listed")
      .filter((profile) => !query.categoryId || profile.categoryIds.includes(query.categoryId))
      .filter((profile) => !query.neighborhood || profile.neighborhood === query.neighborhood)
      .filter((profile) => !query.radiusKm || profile.distanceKm <= query.radiusKm)
      .filter((profile) => !query.maxStartingPriceCents || profile.startingPriceCents <= query.maxStartingPriceCents)
      .filter((profile) => !query.minRating || profile.rating >= query.minRating)
      .filter((profile) => !query.onlyAvailableToday || Boolean(profile.nextAvailabilityAt && isSameDay(profile.nextAvailabilityAt, today)))
      .map(toSummary)
      .sort(compareProfessionals);

    return { results: clone(results) };
  },

  async listProfessionals(): Promise<ProfessionalSummary[]> {
    return clone(profiles.map(toSummary).sort(compareProfessionals));
  },

  async getProfessional(slug: string): Promise<ProfessionalProfile> {
    const profile = profiles.find((candidate) => candidate.slug === slug && candidate.publicationStatus === "listed");
    if (!profile) {
      throw new Error("Professional not found");
    }
    return clone(profile);
  },

  async getAvailability(professionalId: string): Promise<BookingSlot[]> {
    return clone(availabilitySlots.filter((slot) => slot.professionalId === professionalId));
  },
};
