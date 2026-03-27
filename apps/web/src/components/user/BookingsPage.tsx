import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck, Clock, MapPin, Search, ChevronRight, XCircle, AlertTriangle,
  CheckCircle2, MessageCircle, Star, Shield
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/EmptyState";
import { useBookingsStore, type BookingStatus } from "@/stores/bookingsStore";
import { useReviewsStore } from "@/stores/reviewsStore";
import CancelBookingModal from "@/components/user/CancelBookingModal";
import DisputeModal from "@/components/user/DisputeModal";
import { ReviewCard } from "@/components/ReviewCard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { formatCurrencyEUR } from "@/lib/utils";
import { normalizeCategoryLabel } from "@/lib/marketplace";

const statusConfig: Record<BookingStatus, { label: string; color: string }> = {
  confirmada: { label: "Confirmada", color: "bg-primary/10 text-primary border-primary/20" },
  en_curso: { label: "En curso", color: "bg-warning/10 text-warning border-warning/20" },
  completada: { label: "Completada", color: "bg-success/10 text-success border-success/20" },
  cancelada: { label: "Cancelada", color: "bg-destructive/10 text-destructive border-destructive/20" },
  disputa: { label: "En disputa", color: "bg-destructive/10 text-destructive border-destructive/20" },
};

const tabs: { key: BookingStatus | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "confirmada", label: "Confirmadas" },
  { key: "en_curso", label: "En curso" },
  { key: "completada", label: "Completadas" },
  { key: "cancelada", label: "Canceladas" },
];

const BookingsPage = () => {
  const { bookings } = useBookingsStore();
  const { hasReview, getReview, addReview } = useReviewsStore();
  const [activeTab, setActiveTab] = useState<BookingStatus | "todas">("todas");
  const [search, setSearch] = useState("");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [disputeId, setDisputeId] = useState<string | null>(null);
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);

  const filtered = bookings.filter((b) => {
    const matchesTab = activeTab === "todas" || b.status === activeTab;
    const matchesSearch = b.professionalName.toLowerCase().includes(search.toLowerCase()) || b.specialty.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const reviewBooking = reviewBookingId ? bookings.find((b) => b.id === reviewBookingId) : null;

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg md:text-xl text-foreground flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-primary" />
            Mis Reservas
          </h2>
          <p className="text-sm text-muted-foreground">{bookings.length} reservas totales</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar por profesional o servicio..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 md:px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
              activeTab === tab.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <motion.div layoutId="bookings-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
        <div className="ml-auto flex items-center text-sm text-muted-foreground pr-2 whitespace-nowrap">
          {filtered.length} reserva{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((booking) => {
            const st = statusConfig[booking.status];
            const reviewed = hasReview(booking.id);
            const existingReview = getReview(booking.id);
            return (
              <motion.div key={booking.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
                <Card className={`overflow-hidden ${booking.status === "cancelada" ? "opacity-60" : ""}`}>
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start gap-3 md:gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-primary font-heading font-bold text-base">{booking.professionalInitials}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-heading font-semibold text-foreground text-sm md:text-base truncate">{booking.professionalName}</h4>
                            <Shield className="w-3.5 h-3.5 text-success shrink-0" />
                          </div>
                          <Badge className={`shrink-0 text-[10px] ${st.color}`}>{st.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{normalizeCategoryLabel(booking.specialty) ?? booking.specialty}</p>
                        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{booking.date} @ {booking.time}</span>
                        </div>
                        {booking.description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{booking.description}</p>
                        )}

                        {/* Refund status */}
                        {booking.refundStatus && (
                          <div className={`mt-2 px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                            booking.refundStatus === "aprobado" ? "bg-success/10 text-success" :
                            booking.refundStatus === "rechazado" ? "bg-destructive/10 text-destructive" :
                            "bg-warning/10 text-warning"
                          }`}>
                            {booking.refundStatus === "aprobado" && <><CheckCircle2 className="w-3 h-3" /> Reembolso aprobado</>}
                            {booking.refundStatus === "pendiente" && <><Clock className="w-3 h-3" /> Reembolso pendiente</>}
                            {booking.refundStatus === "rechazado" && <><XCircle className="w-3 h-3" /> Reembolso rechazado</>}
                          </div>
                        )}

                        {/* Review badge for reviewed bookings */}
                        {reviewed && existingReview && (
                          <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-success/10 text-success text-xs font-medium flex items-center gap-1.5">
                            <Star className="w-3 h-3 fill-current" />
                            Reseña enviada — {existingReview.overall.toFixed(1)} ★
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between mt-4 pt-3 border-t border-border gap-2">
                      <span className="text-xl font-heading font-bold text-primary">{formatCurrencyEUR(booking.rate)}<span className="text-sm text-muted-foreground font-normal">/h</span></span>
                      <div className="flex gap-2">
                        {(booking.status === "confirmada" || booking.status === "en_curso") && (
                          <>
                            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => setCancelId(booking.id)}>
                              <XCircle className="w-3.5 h-3.5" /> Cancelar
                            </Button>
                            <Button size="sm" className="gap-1.5 text-xs">
                              <MessageCircle className="w-3.5 h-3.5" /> Chat
                            </Button>
                          </>
                        )}
                        {booking.status === "completada" && !reviewed && (
                          <Button size="sm" className="gap-1.5 text-xs bg-warning hover:bg-warning/90 text-warning-foreground" onClick={() => setReviewBookingId(booking.id)}>
                            <Star className="w-3.5 h-3.5" /> Calificar
                          </Button>
                        )}
                        {booking.status === "completada" && !booking.disputeId && (
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs text-destructive hover:text-destructive" onClick={() => setDisputeId(booking.id)}>
                            <AlertTriangle className="w-3.5 h-3.5" /> Abrir reclamo
                          </Button>
                        )}
                        {booking.status === "disputa" && (
                          <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">Reclamo en curso</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {filtered.length === 0 && (
          <EmptyState
            icon={CalendarCheck}
            title="Sin reservas"
            description={activeTab === "todas" ? "Aún no tenés reservas. ¡Buscá un profesional y agendá tu primera cita!" : "No hay reservas con este filtro."}
            actionLabel={activeTab === "todas" ? "Buscar profesionales" : undefined}
            onAction={activeTab === "todas" ? () => window.location.href = "/search" : undefined}
          />
        )}
      </div>

      {/* Cancel modal */}
      {cancelId && (
        <CancelBookingModal bookingId={cancelId} onClose={() => setCancelId(null)} />
      )}

      {/* Dispute modal */}
      {disputeId && (
        <DisputeModal bookingId={disputeId} onClose={() => setDisputeId(null)} />
      )}

      {/* Review modal */}
      <Dialog open={!!reviewBooking} onOpenChange={() => setReviewBookingId(null)}>
        <DialogContent className="max-w-md p-0 overflow-hidden bg-transparent border-0 shadow-none">
          <DialogTitle className="sr-only">Calificar profesional</DialogTitle>
          {reviewBooking && (
            <ReviewCard
              targetName={reviewBooking.professionalName}
              targetInitials={reviewBooking.professionalInitials}
              reviewType="professional"
              serviceTitle={reviewBooking.specialty}
              onSubmit={(review) => {
                addReview({
                  bookingId: reviewBooking.id,
                  targetName: reviewBooking.professionalName,
                  targetInitials: reviewBooking.professionalInitials,
                  reviewType: "professional",
                  serviceTitle: reviewBooking.specialty,
                  criteria: review.criteria.filter((c) => c.rating > 0).map((c) => ({
                    id: c.id,
                    label: c.id === "quality" ? "Calidad del trabajo" : c.id === "punctuality" ? "Puntualidad" : c.id === "communication" ? "Comunicación" : "Precio justo",
                    rating: c.rating,
                  })),
                  comment: review.comment,
                  overall: review.overall,
                });
                toast({ title: "¡Reseña enviada!", description: `Calificaste a ${reviewBooking.professionalName} con ${review.overall.toFixed(1)} ★` });
                setTimeout(() => setReviewBookingId(null), 1500);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsPage;
