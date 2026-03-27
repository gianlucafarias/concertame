import { useState } from "react";
import { motion } from "framer-motion";
import { X, AlertTriangle, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useBookingsStore } from "@/stores/bookingsStore";
import { toast } from "sonner";

const disputeReasons = [
  "Trabajo incompleto",
  "Calidad insatisfactoria",
  "Daños a la propiedad",
  "El profesional no se presentó",
  "Cobro incorrecto",
  "Otro motivo",
];

const DisputeModal = ({ bookingId, onClose }: { bookingId: string; onClose: () => void }) => {
  const { bookings, openDispute } = useBookingsStore();
  const booking = bookings.find((b) => b.id === bookingId);
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!booking) return null;

  const handleSubmit = () => {
    openDispute(bookingId, reason, description);
    setSubmitted(true);
    toast.success("Reclamo enviado correctamente");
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
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Abrir Reclamo
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {!submitted ? (
            <>
              {/* Booking context */}
              <div className="p-3 bg-secondary rounded-xl">
                <p className="text-xs text-muted-foreground mb-1">Servicio reclamado</p>
                <p className="text-sm font-heading font-bold text-foreground">{booking.professionalName} — {booking.specialty}</p>
                <p className="text-xs text-muted-foreground">{booking.date} @ {booking.time}</p>
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Motivo del reclamo</p>
                <div className="grid grid-cols-2 gap-2">
                  {disputeReasons.map((r) => (
                    <button
                      key={r}
                      onClick={() => setReason(r)}
                      className={`p-2.5 rounded-xl text-xs text-left transition-all border ${
                        reason === r ? "border-primary bg-primary/5 text-foreground font-medium" : "border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" />
                  Describe el problema en detalle
                </label>
                <Textarea
                  placeholder="Explica qué ocurrió con el servicio..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 1000))}
                  className="min-h-[120px] bg-secondary border-0 rounded-xl resize-none text-sm"
                />
                <p className="text-[10px] text-muted-foreground text-right">{description.length}/1000</p>
              </div>
            </>
          ) : (
            <div className="text-center space-y-4 py-6">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
              <div>
                <h4 className="font-heading font-bold text-foreground text-lg">Reclamo enviado</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Nuestro equipo revisará tu caso en un plazo de 24-48 horas hábiles. Te notificaremos cuando haya una actualización.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border">
          {!submitted ? (
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
              <Button
                variant="destructive"
                className="flex-1"
                disabled={!reason || !description.trim()}
                onClick={handleSubmit}
              >
                Enviar reclamo
              </Button>
            </div>
          ) : (
            <Button className="w-full" onClick={onClose}>Cerrar</Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DisputeModal;
