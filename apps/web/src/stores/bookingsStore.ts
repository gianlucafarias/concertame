import { create } from "zustand";

export type BookingStatus = "confirmada" | "en_curso" | "completada" | "cancelada" | "disputa";

export interface Booking {
  id: string;
  professionalName: string;
  professionalInitials: string;
  specialty: string;
  date: string;
  time: string;
  rate: number;
  status: BookingStatus;
  description?: string;
  photos: string[];
  createdAt: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  refundStatus?: "pendiente" | "aprobado" | "rechazado";
  refundAmount?: number;
  disputeId?: string;
}

export interface Dispute {
  id: string;
  bookingId: string;
  reason: string;
  description: string;
  evidence: string[];
  status: "abierta" | "en_revision" | "resuelta" | "rechazada";
  createdAt: Date;
  resolvedAt?: Date;
  resolution?: string;
  timeline: { date: Date; title: string; description: string }[];
}

interface BookingsState {
  bookings: Booking[];
  disputes: Dispute[];
  addBooking: (booking: Omit<Booking, "id" | "createdAt" | "status" | "photos"> & { photos?: string[] }) => string;
  cancelBooking: (id: string, reason: string) => void;
  completeBooking: (id: string) => void;
  openDispute: (bookingId: string, reason: string, description: string) => string;
}

const mockBookings: Booking[] = [
  {
    id: "BK-001",
    professionalName: "Carlos Méndez",
    professionalInitials: "CM",
    specialty: "Plomería",
    date: "lun., 10 mar.",
    time: "01:00 PM",
    rate: 85,
    status: "confirmada",
    description: "Fuga en la cocina debajo del fregadero",
    photos: [],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: "BK-002",
    professionalName: "Ana García",
    professionalInitials: "AG",
    specialty: "Electricidad",
    date: "mié., 12 mar.",
    time: "10:00 AM",
    rate: 75,
    status: "en_curso",
    photos: [],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: "BK-003",
    professionalName: "Marta Sánchez",
    professionalInitials: "MS",
    specialty: "Pintura",
    date: "vie., 7 mar.",
    time: "09:00 AM",
    rate: 120,
    status: "completada",
    photos: [],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: "BK-004",
    professionalName: "Luis Rodríguez",
    professionalInitials: "LR",
    specialty: "HVAC",
    date: "lun., 3 mar.",
    time: "02:00 PM",
    rate: 95,
    status: "cancelada",
    cancelledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    cancelReason: "Cambio de planes",
    refundStatus: "aprobado",
    refundAmount: 0,
    photos: [],
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
];

const mockDisputes: Dispute[] = [
  {
    id: "DSP-001",
    bookingId: "BK-003",
    reason: "Trabajo incompleto",
    description: "El profesional no terminó la segunda mano de pintura en el dormitorio principal.",
    evidence: [],
    status: "en_revision",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    timeline: [
      { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), title: "Reclamo abierto", description: "Se envió el reclamo al equipo de soporte." },
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), title: "En revisión", description: "Un agente está revisando tu caso." },
    ],
  },
];

let nextBookingId = 100;
let nextDisputeId = 100;

export const useBookingsStore = create<BookingsState>((set, get) => ({
  bookings: mockBookings,
  disputes: mockDisputes,

  addBooking: (booking) => {
    const id = `BK-${String(++nextBookingId).padStart(3, "0")}`;
    set((state) => ({
      bookings: [
        { ...booking, id, createdAt: new Date(), status: "confirmada", photos: booking.photos || [] },
        ...state.bookings,
      ],
    }));
    return id;
  },

  cancelBooking: (id, reason) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id
          ? { ...b, status: "cancelada", cancelledAt: new Date(), cancelReason: reason, refundStatus: "pendiente", refundAmount: 0 }
          : b
      ),
    }));
  },

  completeBooking: (id) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, status: "completada" } : b
      ),
    }));
  },

  openDispute: (bookingId, reason, description) => {
    const id = `DSP-${String(++nextDisputeId).padStart(3, "0")}`;
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: "disputa", disputeId: id } : b
      ),
      disputes: [
        {
          id,
          bookingId,
          reason,
          description,
          evidence: [],
          status: "abierta",
          createdAt: new Date(),
          timeline: [
            { date: new Date(), title: "Reclamo abierto", description: "Se envió el reclamo al equipo de soporte." },
          ],
        },
        ...state.disputes,
      ],
    }));
    return id;
  },
}));
