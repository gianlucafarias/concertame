import { create } from "zustand";

export type RequestStatus = "activa" | "con_postulantes" | "asignada" | "completada" | "cancelada";
export type Urgency = "urgent" | "soon" | "flexible";

export interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  urgency: Urgency;
  budget?: { min: number; max: number };
  photos: string[]; // preview URLs
  availability?: string;
  createdAt: Date;
  status: RequestStatus;
  interestedProfessionals: InterestedProfessional[];
  assignedProfessional?: { name: string; initials: string };
  userId: string;
}

export interface InterestedProfessional {
  id: string;
  name: string;
  initials: string;
  rating: number;
  specialty: string;
  contactedAt: Date;
}

export interface RequestNotification {
  id: string;
  requestId: string;
  type: "new_interest" | "assigned" | "completed" | "message";
  title: string;
  description: string;
  time: Date;
  read: boolean;
  professionalName?: string;
}

interface ServiceRequestsState {
  requests: ServiceRequest[];
  notifications: RequestNotification[];
  addRequest: (req: Omit<ServiceRequest, "id" | "createdAt" | "status" | "interestedProfessionals">) => string;
  updateRequest: (id: string, updates: Partial<Pick<ServiceRequest, "title" | "description" | "category" | "location" | "urgency" | "budget" | "availability">>) => void;
  deleteRequest: (id: string) => void;
  cancelRequest: (id: string) => void;
  addInterest: (requestId: string, professional: Omit<InterestedProfessional, "contactedAt">) => void;
  assignProfessional: (requestId: string, professionalId: string) => void;
  completeRequest: (requestId: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
}

const mockRequests: ServiceRequest[] = [
  {
    id: "SR-001",
    title: "Fuga debajo del fregadero",
    category: "Plomería",
    description: "Hay una fuga constante en la cocina y empieza a mojar el mueble bajo fregadero. Necesito diagnóstico y reparación lo antes posible.",
    location: "Zona de Gràcia, Barcelona",
    urgency: "urgent",
    budget: { min: 90, max: 180 },
    photos: [],
    availability: "Hoy por la tarde",
    createdAt: new Date(Date.now() - 35 * 60 * 1000),
    status: "con_postulantes",
    userId: "user-1",
    interestedProfessionals: [
      { id: "pro-1", name: "Sergio Ferrer", initials: "SF", rating: 4.9, specialty: "Plomería", contactedAt: new Date(Date.now() - 20 * 60 * 1000) },
      { id: "pro-15", name: "Julia Rovira", initials: "JR", rating: 4.8, specialty: "Plomería", contactedAt: new Date(Date.now() - 12 * 60 * 1000) },
    ],
  },
  {
    id: "SR-002",
    title: "Salta el diferencial en cocina",
    category: "Electricidad",
    description: "Cada vez que enciendo horno y microondas juntos se corta la luz en la cocina. Busco revisión urgente del cuadro y circuito.",
    location: "Zona de Eixample, Barcelona",
    urgency: "urgent",
    budget: { min: 110, max: 220 },
    photos: [],
    availability: "Ahora mismo",
    createdAt: new Date(Date.now() - 18 * 60 * 1000),
    status: "activa",
    userId: "user-2",
    interestedProfessionals: [],
  },
  {
    id: "SR-003",
    title: "Aire acondicionado no enfría",
    category: "HVAC",
    description: "El split del salón prende, pero ya no enfría como antes. Necesito revisión y, si hace falta, carga de gas.",
    location: "Zona de Sant Martí, Barcelona",
    urgency: "soon",
    budget: { min: 95, max: 190 },
    photos: [],
    availability: "Hoy o mañana",
    createdAt: new Date(Date.now() - 80 * 60 * 1000),
    status: "activa",
    userId: "user-3",
    interestedProfessionals: [],
  },
  {
    id: "SR-004",
    title: "Cambio de termo eléctrico",
    category: "Plomería",
    description: "Necesito cambiar un termo viejo por uno nuevo ya comprado. Busco instalación y revisión básica.",
    location: "Zona de Sants-Montjuïc, Barcelona",
    urgency: "flexible",
    budget: { min: 140, max: 260 },
    photos: [],
    availability: "Esta semana por la mañana",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    status: "con_postulantes",
    userId: "user-4",
    interestedProfessionals: [
      { id: "pro-4", name: "Marc Vidal", initials: "MV", rating: 4.8, specialty: "Plomería", contactedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    ],
  },
  {
    id: "SR-005",
    title: "Instalar dos enchufes y revisar cuadro",
    category: "Electricidad",
    description: "Quiero añadir dos enchufes en el despacho y revisar si el cuadro soporta una estufa eléctrica adicional.",
    location: "Zona de Les Corts, Barcelona",
    urgency: "soon",
    budget: { min: 120, max: 230 },
    photos: [],
    availability: "Mañana por la tarde",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    status: "activa",
    userId: "user-5",
    interestedProfessionals: [],
  },
  {
    id: "SR-006",
    title: "Mantenimiento de split antes del verano",
    category: "HVAC",
    description: "Busco limpieza, revisión de filtros y control general de un split en el dormitorio principal.",
    location: "Zona de Eixample, Barcelona",
    urgency: "flexible",
    budget: { min: 70, max: 140 },
    photos: [],
    availability: "Flexible esta semana",
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    status: "asignada",
    userId: "user-6",
    interestedProfessionals: [
      { id: "pro-13", name: "Clara Bosch", initials: "CB", rating: 4.9, specialty: "HVAC", contactedAt: new Date(Date.now() - 6 * 60 * 60 * 1000) },
    ],
    assignedProfessional: { name: "Clara Bosch", initials: "CB" },
  },
  {
    id: "SR-007",
    title: "Cisterna pierde agua constantemente",
    category: "Plomería",
    description: "La cisterna no corta bien y está perdiendo agua todo el día. Necesito solución y cambio de piezas si hace falta.",
    location: "Zona de Ciutat Vella, Barcelona",
    urgency: "soon",
    budget: { min: 80, max: 150 },
    photos: [],
    availability: "Hoy a partir de las 17:00",
    createdAt: new Date(Date.now() - 11 * 60 * 60 * 1000),
    status: "activa",
    userId: "user-7",
    interestedProfessionals: [],
  },
  {
    id: "SR-008",
    title: "La calefacción no arranca",
    category: "HVAC",
    description: "La caldera enciende pero no calienta los radiadores. Busco revisión rápida para dejarlo listo hoy si es posible.",
    location: "Zona de Gràcia, Barcelona",
    urgency: "urgent",
    budget: { min: 120, max: 240 },
    photos: [],
    availability: "Hoy antes de las 20:00",
    createdAt: new Date(Date.now() - 95 * 60 * 1000),
    status: "activa",
    userId: "user-8",
    interestedProfessionals: [],
  },
  {
    id: "SR-009",
    title: "Revisión de puntos de luz en salón",
    category: "Electricidad",
    description: "Dos focos empotrados dejaron de funcionar y quiero revisar instalación y transformador.",
    location: "Zona de Sant Martí, Barcelona",
    urgency: "flexible",
    budget: { min: 75, max: 140 },
    photos: [],
    availability: "Esta semana por la tarde",
    createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
    status: "completada",
    userId: "user-9",
    interestedProfessionals: [
      { id: "pro-7", name: "Irene Casas", initials: "IC", rating: 4.9, specialty: "Electricidad", contactedAt: new Date(Date.now() - 12 * 60 * 60 * 1000) },
    ],
    assignedProfessional: { name: "Irene Casas", initials: "IC" },
  },
];

const mockNotifications: RequestNotification[] = [
  {
    id: "rn-1", requestId: "SR-001", type: "new_interest",
    title: "Julia Rovira te contactó",
    description: "Quiere cotizar tu solicitud 'Fuga debajo del fregadero'",
    time: new Date(Date.now() - 12 * 60 * 1000), read: false, professionalName: "Julia Rovira",
  },
  {
    id: "rn-2", requestId: "SR-004", type: "new_interest",
    title: "Marc Vidal te contactó",
    description: "Quiere cotizar tu solicitud 'Cambio de termo eléctrico'",
    time: new Date(Date.now() - 2 * 60 * 60 * 1000), read: true, professionalName: "Marc Vidal",
  },
  {
    id: "rn-3", requestId: "SR-006", type: "assigned",
    title: "Profesional asignado",
    description: "Clara Bosch fue asignada a 'Mantenimiento de split antes del verano'",
    time: new Date(Date.now() - 6 * 60 * 60 * 1000), read: true, professionalName: "Clara Bosch",
  },
];

let nextId = 100;

export const useServiceRequestsStore = create<ServiceRequestsState>((set, get) => ({
  requests: mockRequests,
  notifications: mockNotifications,

  addRequest: (req) => {
    const id = `SR-${String(++nextId).padStart(3, "0")}`;
    set((state) => ({
      requests: [
        { ...req, id, createdAt: new Date(), status: "activa", interestedProfessionals: [] },
        ...state.requests,
      ],
    }));
    return id;
  },

  updateRequest: (id, updates) => {
    set((state) => ({
      requests: state.requests.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  },

  deleteRequest: (id) => {
    set((state) => ({
      requests: state.requests.filter((r) => r.id !== id),
      notifications: state.notifications.filter((n) => n.requestId !== id),
    }));
  },

  cancelRequest: (id) => {
    set((state) => ({
      requests: state.requests.map((r) => (r.id === id ? { ...r, status: "cancelada" } : r)),
    }));
  },

  addInterest: (requestId, professional) => {
    const request = get().requests.find((r) => r.id === requestId);
    if (!request) return;
    const notifId = `rn-${Date.now()}`;
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "con_postulantes" as RequestStatus,
              interestedProfessionals: [
                ...r.interestedProfessionals,
                { ...professional, contactedAt: new Date() },
              ],
            }
          : r
      ),
      notifications: [
        {
          id: notifId,
          requestId,
          type: "new_interest",
          title: `${professional.name} te contactó`,
          description: `Quiere cotizar tu solicitud '${request.title}'`,
          time: new Date(),
          read: false,
          professionalName: professional.name,
        },
        ...state.notifications,
      ],
    }));
  },

  assignProfessional: (requestId, professionalId) => {
    const request = get().requests.find((r) => r.id === requestId);
    if (!request) return;
    const pro = request.interestedProfessionals.find((p) => p.id === professionalId);
    if (!pro) return;
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId
          ? { ...r, status: "asignada", assignedProfessional: { name: pro.name, initials: pro.initials } }
          : r
      ),
      notifications: [
        {
          id: `rn-${Date.now()}`,
          requestId,
          type: "assigned",
          title: "Profesional asignado",
          description: `${pro.name} fue asignado/a a '${request.title}'`,
          time: new Date(),
          read: false,
          professionalName: pro.name,
        },
        ...state.notifications,
      ],
    }));
  },

  completeRequest: (requestId) => {
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId ? { ...r, status: "completada" } : r
      ),
    }));
  },

  markNotificationRead: (notifId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  },

  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },
}));
