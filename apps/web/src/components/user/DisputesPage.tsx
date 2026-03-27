import { motion } from "framer-motion";
import { AlertTriangle, Clock, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import { useBookingsStore } from "@/stores/bookingsStore";

const statusConfig = {
  abierta: { label: "Abierta", color: "bg-warning/10 text-warning border-warning/20" },
  en_revision: { label: "En revisión", color: "bg-primary/10 text-primary border-primary/20" },
  resuelta: { label: "Resuelta", color: "bg-success/10 text-success border-success/20" },
  rechazada: { label: "Rechazada", color: "bg-destructive/10 text-destructive border-destructive/20" },
};

const DisputesPage = () => {
  const { disputes, bookings } = useBookingsStore();

  if (disputes.length === 0) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Sin reclamos"
        description="No tenés reclamos abiertos. ¡Esperamos que todos tus servicios hayan sido satisfactorios!"
      />
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="font-heading font-bold text-lg md:text-xl text-foreground flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          Mis Reclamos
        </h2>
        <p className="text-sm text-muted-foreground">{disputes.length} reclamo{disputes.length !== 1 ? "s" : ""}</p>
      </div>

      <div className="space-y-4">
        {disputes.map((dispute) => {
          const booking = bookings.find((b) => b.id === dispute.bookingId);
          const st = statusConfig[dispute.status];
          return (
            <motion.div key={dispute.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardContent className="p-4 md:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-heading font-semibold text-foreground text-sm md:text-base">{dispute.reason}</h4>
                      {booking && (
                        <p className="text-xs text-muted-foreground mt-0.5">{booking.professionalName} — {booking.specialty}</p>
                      )}
                    </div>
                    <Badge className={`shrink-0 text-[10px] ${st.color}`}>{st.label}</Badge>
                  </div>

                  <p className="text-sm text-muted-foreground">{dispute.description}</p>

                  {/* Timeline */}
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Seguimiento</p>
                    <div className="relative pl-6 space-y-4">
                      <div className="absolute left-[9px] top-1 bottom-1 w-0.5 bg-border" />
                      {dispute.timeline.map((event, i) => (
                        <div key={i} className="relative">
                          <div className={`absolute left-[-18px] w-4 h-4 rounded-full flex items-center justify-center ${
                            i === dispute.timeline.length - 1 ? "bg-primary" : "bg-success"
                          }`}>
                            {i === dispute.timeline.length - 1 ? (
                              <Clock className="w-2.5 h-2.5 text-primary-foreground" />
                            ) : (
                              <CheckCircle2 className="w-2.5 h-2.5 text-success-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{event.title}</p>
                            <p className="text-xs text-muted-foreground">{event.description}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {event.date.toLocaleDateString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DisputesPage;
