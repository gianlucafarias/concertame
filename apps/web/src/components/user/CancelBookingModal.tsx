import { useState } from "react";
import { motion } from "framer-motion";
import { X, AlertTriangle, Clock, CheckCircle2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useBookingsStore } from "@/stores/bookingsStore";
import { toast } from "sonner";

const cancelReasons = [
  "Cambio de planes",
  "Encontré otro profesional",
  "Ya no necesito el servicio",
  "Problemas de horario",
  "Otro motivo",
];

const CancelBookingModal = ({ bookingId, onClose }: { bookingId: string; onClose: () => void }) => {
  const { bookings, cancelBooking } = useBookingsStore();
  const booking = bookings.find((b) => b.id === bookingId);
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [step, setStep] = useState<"reason" | "confirm">("reason");

  if (!booking) return null;

  const handleConfirm = () => {
    cancelBooking(bookingId, reason === "Otro motivo" ? customReason : reason);
    toast.success("Reserva cancelada correctamente");
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-2xl w-full max-w-md overflow-hidden border border-border"
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-heading font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Cancelar Reserva
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {step === "reason" && (
            <>
              {/* Policy */}
              <div className="p-3 bg-accent rounded-xl space-y-2">
                <p className="text-xs font-semibold text-accent-foreground uppercase tracking-wider">Política de cancelación</p>
                <div className="space-y-1.5 text-xs text-accent-foreground">
                  <p className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" /> Más de 24h antes: cancelación gratuita</p>
                  <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-warning shrink-0" /> Entre 2-24h: cargo del 25%</p>
                  <p className="flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 text-destructive shrink-0" /> Menos de 2h: cargo del 50%</p>
                </div>
              </div>

              {/* Booking summary */}
              <div className="p-3 bg-secondary rounded-xl">
                <p className="text-xs text-muted-foreground mb-1">Reserva a cancelar</p>
                <p className="text-sm font-heading font-bold text-foreground">{booking.professionalName} — {booking.specialty}</p>
                <p className="text-xs text-muted-foreground">{booking.date} @ {booking.time}</p>
              </div>

              {/* Reason selection */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Motivo de cancelación</p>
                {cancelReasons.map((r) => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`w-full text-left p-3 rounded-xl text-sm transition-all border ${
                      reason === r ? "border-primary bg-primary/5 text-foreground font-medium" : "border-border text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                {reason === "Otro motivo" && (
                  <Textarea
                    placeholder="Describe el motivo..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="bg-secondary border-0 rounded-xl resize-none min-h-[80px] text-sm"
                  />
                )}
              </div>
            </>
          )}

          {step === "confirm" && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8 text-warning" />
              </div>
              <div>
                <h4 className="font-heading font-bold text-foreground text-lg">¿Confirmar cancelación?</h4>
                <p className="text-sm text-muted-foreground mt-1">Esta acción no se puede deshacer.</p>
              </div>
              <div className="p-3 bg-secondary rounded-xl text-left">
                <p className="text-xs text-muted-foreground">Motivo: <span className="text-foreground font-medium">{reason === "Otro motivo" ? customReason : reason}</span></p>
              </div>
              <div className="flex items-start gap-3 p-3 bg-accent rounded-lg text-left">
                <Info className="w-4 h-4 text-accent-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-accent-foreground">
                  Si aplica un cargo, se procesará el reembolso parcial en un plazo de 3-5 días hábiles.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border flex gap-2">
          {step === "reason" ? (
            <>
              <Button variant="outline" className="flex-1" onClick={onClose}>Volver</Button>
              <Button
                variant="destructive"
                className="flex-1"
                disabled={!reason || (reason === "Otro motivo" && !customReason.trim())}
                onClick={() => setStep("confirm")}
              >
                Continuar
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="flex-1" onClick={() => setStep("reason")}>Volver</Button>
              <Button variant="destructive" className="flex-1" onClick={handleConfirm}>
                Confirmar cancelación
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CancelBookingModal;
