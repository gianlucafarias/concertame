import { create } from "zustand";
import { formatCurrencyEUR } from "@/lib/utils";

export interface AppNotification {
  id: string;
  type: "status_change" | "payment" | "message" | "job" | "review" | "system";
  title: string;
  description: string;
  time: string;
  read: boolean;
  createdAt: Date;
  action?: string;
  link?: string;
}

interface NotificationsState {
  notifications: AppNotification[];
  addNotification: (notif: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
  unreadCount: () => number;
}

let nextId = 1;

const initialNotifications: AppNotification[] = [
  {
    id: "n1", type: "status_change", title: "Servicio en camino",
    description: "Marcus V. está en camino a tu ubicación. Llegada estimada: 15 min.",
    time: "Hace 5 min", read: false, createdAt: new Date(Date.now() - 5 * 60 * 1000), action: "Ver seguimiento",
  },
  {
    id: "n2", type: "payment", title: "Pago procesado exitosamente",
    description: `Tu pago de ${formatCurrencyEUR(145)} por "Reparación del sistema hidráulico" ha sido confirmado.`,
    time: "Hace 20 min", read: false, createdAt: new Date(Date.now() - 20 * 60 * 1000), action: "Ver recibo",
  },
  {
    id: "n3", type: "message", title: "Nuevo mensaje de Marta Sánchez",
    description: "Le envío el presupuesto para la revisión eléctrica...",
    time: "Hace 1 hora", read: false, createdAt: new Date(Date.now() - 60 * 60 * 1000), action: "Responder",
  },
  {
    id: "n4", type: "review", title: "¡Deja tu reseña!",
    description: "Tu servicio con Juan Pérez ha finalizado. Califica tu experiencia.",
    time: "Ayer", read: true, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), action: "Calificar",
  },
];

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: initialNotifications,

  addNotification: (notif) => {
    const id = `notif-${++nextId}`;
    set((state) => ({
      notifications: [
        { ...notif, id, read: false, createdAt: new Date() },
        ...state.notifications,
      ],
    }));
  },

  markRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  markAllRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  remove: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}));
