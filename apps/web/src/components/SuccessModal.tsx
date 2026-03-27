import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Clock, ShieldCheck, Send, CalendarCheck, CreditCard, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type SuccessType = "booking" | "request" | "onboarding" | "payment" | "generic";

interface Props {
  open: boolean;
  onClose: () => void;
  type?: SuccessType;
  title?: string;
  message?: string;
  details?: { label: string; value: string }[];
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

const configs: Record<SuccessType, { icon: React.ElementType; iconColor: string; bgColor: string; ringColor: string; defaultTitle: string; defaultMessage: string }> = {
  booking: {
    icon: CalendarCheck,
    iconColor: "text-success",
    bgColor: "bg-success/10",
    ringColor: "ring-success/20",
    defaultTitle: "¡Reserva enviada!",
    defaultMessage: "Tu cita fue enviada al profesional. Te notificaremos cuando la confirme.",
  },
  request: {
    icon: Send,
    iconColor: "text-primary",
    bgColor: "bg-primary/10",
    ringColor: "ring-primary/20",
    defaultTitle: "¡Solicitud publicada!",
    defaultMessage: "Los profesionales de tu zona recibirán una notificación y podrán contactarte.",
  },
  onboarding: {
    icon: ShieldCheck,
    iconColor: "text-success",
    bgColor: "bg-success/10",
    ringColor: "ring-success/20",
    defaultTitle: "¡Registro completado!",
    defaultMessage: "Tu perfil fue enviado para revisión. Te notificaremos cuando sea aprobado.",
  },
  payment: {
    icon: CreditCard,
    iconColor: "text-success",
    bgColor: "bg-success/10",
    ringColor: "ring-success/20",
    defaultTitle: "¡Pago procesado!",
    defaultMessage: "Tu pago fue procesado exitosamente.",
  },
  generic: {
    icon: CheckCircle2,
    iconColor: "text-primary",
    bgColor: "bg-primary/10",
    ringColor: "ring-primary/20",
    defaultTitle: "¡Listo!",
    defaultMessage: "La acción se completó correctamente.",
  },
};

const SuccessModal = ({
  open, onClose, type = "generic",
  title, message, details, actionLabel, onAction, secondaryLabel, onSecondary,
}: Props) => {
  const config = configs[type];
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="bg-card rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <div className="flex justify-end p-3 pb-0">
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Icon + Title */}
            <div className="px-6 pb-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 15, stiffness: 300, delay: 0.1 }}
                className={`w-16 h-16 rounded-full ${config.bgColor} ring-4 ${config.ringColor} flex items-center justify-center mx-auto mb-4`}
              >
                <Icon className={`w-8 h-8 ${config.iconColor}`} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <h3 className="font-heading font-bold text-lg text-foreground mb-1">
                  {title || config.defaultTitle}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {message || config.defaultMessage}
                </p>
              </motion.div>

              {/* Details */}
              {details && details.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-4 p-3 rounded-xl bg-secondary/50 border border-border space-y-2"
                >
                  {details.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{d.label}</span>
                      <span className="font-semibold text-foreground">{d.value}</span>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Pending badge */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warning/10 text-warning text-xs font-semibold"
              >
                <Clock className="w-3.5 h-3.5" />
                Pendiente de aprobación
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 space-y-2"
              >
                <Button
                  className="w-full h-11 rounded-xl"
                  onClick={onAction || onClose}
                >
                  {actionLabel || "Entendido"}
                </Button>
                {secondaryLabel && (
                  <Button
                    variant="ghost"
                    className="w-full h-10 rounded-xl text-muted-foreground"
                    onClick={onSecondary || onClose}
                  >
                    {secondaryLabel}
                  </Button>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SuccessModal;
