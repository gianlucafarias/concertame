import { useState } from "react";
import {
  Bell, X, Check, CheckCheck, CreditCard, MessageCircle, Briefcase,
  Star, AlertTriangle, Clock, DollarSign, MapPin, Shield, ChevronRight,
  Trash2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type NotifCategory = "all" | "status" | "payments" | "messages" | "jobs";

interface Notification {
  id: string;
  type: "status_change" | "payment" | "message" | "job" | "review" | "system";
  title: string;
  description: string;
  time: string;
  read: boolean;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  action?: string;
}

const userNotifications: Notification[] = [
  {
    id: "n1", type: "status_change", title: "Servicio en camino",
    description: "Marcus V. está en camino a tu ubicación. Llegada estimada: 15 min.",
    time: "Hace 5 min", read: false, icon: MapPin, iconColor: "text-primary", iconBg: "bg-primary/10",
    action: "Ver seguimiento",
  },
  {
    id: "n2", type: "payment", title: "Pago procesado exitosamente",
    description: `Tu pago de ${formatCurrencyEUR(145)} por "Reparación del sistema hidráulico" ha sido confirmado.`,
    time: "Hace 20 min", read: false, icon: CreditCard, iconColor: "text-success", iconBg: "bg-success/10",
    action: "Ver recibo",
  },
  {
    id: "n3", type: "message", title: "Nuevo mensaje de Marta Sánchez",
    description: "Le envío el presupuesto para la revisión eléctrica...",
    time: "Hace 1 hora", read: false, icon: MessageCircle, iconColor: "text-primary", iconBg: "bg-primary/10",
    action: "Responder",
  },
  {
    id: "n4", type: "status_change", title: "Presupuesto recibido",
    description: `Marc V. te ha enviado un presupuesto de ${formatCurrencyEUR(145)} para aprobación.`,
    time: "Hace 2 horas", read: true, icon: Clock, iconColor: "text-warning", iconBg: "bg-warning/10",
    action: "Ver presupuesto",
  },
  {
    id: "n5", type: "review", title: "¡Deja tu reseña!",
    description: "Tu servicio con Juan Pérez ha finalizado. Califica tu experiencia.",
    time: "Ayer", read: true, icon: Star, iconColor: "text-warning", iconBg: "bg-warning/10",
    action: "Calificar",
  },
  {
    id: "n6", type: "payment", title: "Reembolso procesado",
    description: `Se ha procesado el reembolso de ${formatCurrencyEUR(45)} a tu tarjeta ****4242.`,
    time: "Hace 2 días", read: true, icon: DollarSign, iconColor: "text-success", iconBg: "bg-success/10",
  },
  {
    id: "n7", type: "system", title: "Verificación de cuenta completada",
    description: "Tu cuenta ha sido verificada exitosamente. Ya puedes solicitar servicios.",
    time: "Hace 3 días", read: true, icon: Shield, iconColor: "text-success", iconBg: "bg-success/10",
  },
];

const proNotifications: Notification[] = [
  {
    id: "pn1", type: "job", title: "Nueva solicitud de servicio",
    description: "Fontanería urgente en Calle Mayor 12. Cliente a 3.2 km de tu ubicación.",
    time: "Hace 2 min", read: false, icon: AlertTriangle, iconColor: "text-destructive", iconBg: "bg-destructive/10",
    action: "Ver solicitud",
  },
  {
    id: "pn2", type: "payment", title: `Pago recibido: ${formatCurrencyEUR(170)}`,
    description: "Carlos Méndez ha completado el pago por \"Mantenimiento de climatización\". Fondos disponibles en 24-48 h.",
    time: "Hace 15 min", read: false, icon: DollarSign, iconColor: "text-success", iconBg: "bg-success/10",
    action: "Ver detalle",
  },
  {
    id: "pn3", type: "message", title: "Mensaje de Ana García",
    description: "¿A qué hora llega? Necesito coordinar con el edificio...",
    time: "Hace 30 min", read: false, icon: MessageCircle, iconColor: "text-primary", iconBg: "bg-primary/10",
    action: "Responder",
  },
  {
    id: "pn4", type: "status_change", title: "Presupuesto aprobado",
    description: `Carlos Méndez ha aprobado tu presupuesto de ${formatCurrencyEUR(170)}. Datos de contacto disponibles.`,
    time: "Hace 1 hora", read: true, icon: CheckCheck, iconColor: "text-success", iconBg: "bg-success/10",
    action: "Ver datos del cliente",
  },
  {
    id: "pn5", type: "job", title: "Trabajo asignado: Inspección Eléctrica",
    description: "Nuevo trabajo en Westside Residential Complex. Fecha propuesta: mañana 14:30.",
    time: "Hace 3 horas", read: true, icon: Briefcase, iconColor: "text-primary", iconBg: "bg-primary/10",
    action: "Aceptar trabajo",
  },
  {
    id: "pn6", type: "review", title: "Nueva reseña recibida ⭐ 5.0",
    description: "Carlos M. te ha dejado una reseña: 'Excelente trabajo, muy profesional y puntual.'",
    time: "Ayer", read: true, icon: Star, iconColor: "text-warning", iconBg: "bg-warning/10",
    action: "Ver reseña",
  },
  {
    id: "pn7", type: "payment", title: `Retiro completado: ${formatCurrencyEUR(2340.5)}`,
    description: "La transferencia a tu cuenta ****4521 ha sido procesada exitosamente.",
    time: "Hace 2 días", read: true, icon: CreditCard, iconColor: "text-success", iconBg: "bg-success/10",
  },
  {
    id: "pn8", type: "status_change", title: "Presupuesto rechazado",
    description: "Roberto López ha rechazado tu presupuesto. Puedes enviar uno nuevo.",
    time: "Hace 2 días", read: true, icon: X, iconColor: "text-destructive", iconBg: "bg-destructive/10",
  },
];

const categoryFilters: { id: NotifCategory; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "status", label: "Estados" },
  { id: "payments", label: "Pagos" },
  { id: "messages", label: "Mensajes" },
  { id: "jobs", label: "Trabajos" },
];

const categoryMatch = (type: Notification["type"], category: NotifCategory): boolean => {
  if (category === "all") return true;
  if (category === "status") return type === "status_change" || type === "system";
  if (category === "payments") return type === "payment";
  if (category === "messages") return type === "message";
  if (category === "jobs") return type === "job" || type === "review";
  return true;
};

interface NotificationPanelProps {
  role: "user" | "professional";
  open: boolean;
  onClose: () => void;
  onNavigate?: (tab: string) => void;
}

const NotificationPanel = ({ role, open, onClose, onNavigate }: NotificationPanelProps) => {
  const [notifications, setNotifications] = useState(
    role === "user" ? userNotifications : proNotifications
  );
  const [filter, setFilter] = useState<NotifCategory>("all");

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = notifications.filter((n) => categoryMatch(n.type, filter));

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/20 z-50"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20, y: -10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 20, y: -10 }}
            className="fixed top-0 right-0 md:top-14 md:right-4 w-full md:w-[420px] h-full md:h-auto md:max-h-[calc(100vh-5rem)] bg-card border border-border md:rounded-xl shadow-elegant z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                <h3 className="font-heading font-bold text-foreground text-base">Notificaciones</h3>
                {unreadCount > 0 && (
                  <Badge className="bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0">
                    {unreadCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button size="sm" variant="ghost" className="text-xs text-primary h-8" onClick={markAllRead}>
                    <CheckCheck className="w-3.5 h-3.5 mr-1" /> Leer todas
                  </Button>
                )}
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Category filters */}
            <div className="px-4 py-2 border-b border-border flex gap-1 overflow-x-auto shrink-0">
              {categoryFilters.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    filter === cat.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Notification list */}
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No hay notificaciones</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filtered.map((notif) => (
                    <motion.div
                      key={notif.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`group relative flex items-start gap-3 p-4 transition-colors cursor-pointer hover:bg-secondary/30 ${
                        !notif.read ? "bg-primary/[0.03]" : ""
                      }`}
                      onClick={() => markRead(notif.id)}
                    >
                      {/* Unread indicator */}
                      {!notif.read && (
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                      )}

                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-lg ${notif.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
                        <notif.icon className={`w-4 h-4 ${notif.iconColor}`} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!notif.read ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>
                          {notif.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {notif.description}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[10px] text-muted-foreground">{notif.time}</span>
                          {notif.action && (
                            <button
                              className="text-[10px] font-semibold text-primary hover:underline"
                              onClick={(e) => {
                                e.stopPropagation();
                                markRead(notif.id);
                                // Could navigate based on type
                              }}
                            >
                              {notif.action} →
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); removeNotification(notif.id); }}
                        className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-border shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  onClose();
                  onNavigate?.("settings");
                }}
              >
                Configurar notificaciones
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;
export { type Notification };
