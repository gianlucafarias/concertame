import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Calculator, Wrench, Zap, Wind, ArrowRight, ArrowLeft,
  Home, Building2, Ruler, Clock, AlertTriangle, CheckCircle2, DollarSign, Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  open: boolean;
  onClose: () => void;
  onSearchPros?: (category: string) => void;
}

const serviceTypes = [
  { name: "Fontanería", icon: Wrench, emoji: "🔧", baseMin: 50, baseMax: 120 },
  { name: "Electricidad", icon: Zap, emoji: "⚡", baseMin: 60, baseMax: 150 },
  { name: "Climatización", icon: Wind, emoji: "❄️", baseMin: 80, baseMax: 200 },
];

const propertySizes = [
  { label: "Pequeño", description: "Dpto 1-2 amb / Reparación puntual", icon: Home, multiplier: 1 },
  { label: "Mediano", description: "Dpto 3 amb / Área moderada", icon: Home, multiplier: 1.8 },
  { label: "Grande", description: "Casa / Múltiples áreas", icon: Building2, multiplier: 3 },
];

const complexityLevels = [
  { label: "Simple", description: "Reparación básica, sin complicaciones", multiplier: 1, color: "bg-success/10 text-success border-success/20" },
  { label: "Moderado", description: "Requiere diagnóstico o reemplazo de piezas", multiplier: 1.5, color: "bg-warning/10 text-warning border-warning/20" },
  { label: "Complejo", description: "Instalación nueva, reestructuración o urgencia", multiplier: 2.2, color: "bg-destructive/10 text-destructive border-destructive/20" },
];

const urgencyMultipliers = [
  { label: "Flexible", description: "Próximas semanas", multiplier: 1, icon: "🟢" },
  { label: "Pronto", description: "Próximos días", multiplier: 1.2, icon: "🟡" },
  { label: "Urgente", description: "Hoy / Mañana", multiplier: 1.5, icon: "🔴" },
];

type Step = 1 | 2 | 3 | 4;

const CostEstimator = ({ open, onClose, onSearchPros }: Props) => {
  const [step, setStep] = useState<Step>(1);
  const [serviceType, setServiceType] = useState<string>("");
  const [propertySize, setPropertySize] = useState<string>("");
  const [complexity, setComplexity] = useState<string>("");
  const [urgency, setUrgency] = useState<string>("Flexible");

  const reset = () => {
    setStep(1); setServiceType(""); setPropertySize(""); setComplexity(""); setUrgency("Flexible");
  };

  const service = serviceTypes.find((s) => s.name === serviceType);
  const size = propertySizes.find((s) => s.label === propertySize);
  const comp = complexityLevels.find((c) => c.label === complexity);
  const urg = urgencyMultipliers.find((u) => u.label === urgency);

  const estimateMin = service && size && comp && urg
    ? Math.round(service.baseMin * size.multiplier * comp.multiplier * urg.multiplier)
    : 0;
  const estimateMax = service && size && comp && urg
    ? Math.round(service.baseMax * size.multiplier * comp.multiplier * urg.multiplier)
    : 0;

  const canNext = () => {
    if (step === 1) return !!serviceType;
    if (step === 2) return !!propertySize;
    if (step === 3) return !!complexity;
    return true;
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-success" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-foreground">Estimador de Costos</h2>
                <p className="text-xs text-muted-foreground">Paso {step} de 4</p>
              </div>
            </div>
            <button onClick={() => { reset(); onClose(); }} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress */}
          <div className="px-4 pt-3 flex gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className={`flex-1 h-1 rounded-full transition-colors ${step >= s ? "bg-success" : "bg-border"}`} />
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              {/* Step 1: Service type */}
              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground mb-1">¿Qué tipo de servicio necesitas?</h3>
                    <p className="text-sm text-muted-foreground">Elige la categoría principal</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {serviceTypes.map((s) => (
                      <button
                        key={s.name}
                        onClick={() => setServiceType(s.name)}
                        className={`p-4 rounded-xl border text-center transition-all ${
                          serviceType === s.name
                            ? "border-success bg-success/5 shadow-elegant"
                            : "border-border hover:border-success/30"
                        }`}
                        >
                        <span className="text-2xl block mb-2">{s.emoji}</span>
                        <span className="text-sm font-semibold text-foreground">{s.name}</span>
                        <p className="text-[10px] text-muted-foreground mt-1">{s.baseMin}€–{s.baseMax}€ base</p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Property size */}
              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground mb-1">¿Qué tamaño tiene el trabajo?</h3>
                    <p className="text-sm text-muted-foreground">Esto afecta el tiempo y materiales</p>
                  </div>
                  <div className="space-y-3">
                    {propertySizes.map((s) => (
                      <button
                        key={s.label}
                        onClick={() => setPropertySize(s.label)}
                        className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-4 ${
                          propertySize === s.label
                            ? "border-success bg-success/5 shadow-elegant"
                            : "border-border hover:border-success/30"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                          <s.icon className="w-5 h-5 text-foreground" />
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-foreground">{s.label}</span>
                          <p className="text-xs text-muted-foreground">{s.description}</p>
                        </div>
                        <span className="ml-auto text-xs text-muted-foreground font-mono">×{s.multiplier}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Complexity */}
              {step === 3 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground mb-1">¿Qué tan complejo es?</h3>
                    <p className="text-sm text-muted-foreground">Evaluá la dificultad del trabajo</p>
                  </div>
                  <div className="space-y-3">
                    {complexityLevels.map((c) => (
                      <button
                        key={c.label}
                        onClick={() => setComplexity(c.label)}
                        className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                          complexity === c.label
                            ? "border-success bg-success/5 shadow-elegant"
                            : "border-border hover:border-success/30"
                        }`}
                      >
                        <div>
                          <span className="text-sm font-semibold text-foreground">{c.label}</span>
                          <p className="text-xs text-muted-foreground">{c.description}</p>
                        </div>
                        <Badge className={c.color}>{c.label}</Badge>
                      </button>
                    ))}
                  </div>

                  {/* Urgency */}
                  <div className="pt-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-3.5 h-3.5" /> Urgencia
                    </label>
                    <div className="flex gap-2">
                      {urgencyMultipliers.map((u) => (
                        <button
                          key={u.label}
                          onClick={() => setUrgency(u.label)}
                          className={`flex-1 p-3 rounded-xl border text-center transition-all ${
                            urgency === u.label
                              ? "border-success bg-success/5"
                              : "border-border hover:border-success/30"
                          }`}
                        >
                          <span className="text-lg block">{u.icon}</span>
                          <span className="text-xs font-semibold text-foreground">{u.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Results */}
              {step === 4 && (
                <motion.div key="s4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                  <div className="text-center py-4">
                    <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-4">
                      <DollarSign className="w-8 h-8 text-success" />
                    </div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Costo estimado</p>
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-4xl font-heading font-bold text-foreground">{estimateMin}€</span>
                      <span className="text-xl text-muted-foreground">—</span>
                      <span className="text-4xl font-heading font-bold text-foreground">{estimateMax}€</span>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="space-y-2 p-4 bg-secondary rounded-xl">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Desglose</p>
                    {[
                      { label: "Servicio", value: serviceType, detail: `${service?.baseMin}€–${service?.baseMax}€ base` },
                      { label: "Tamaño", value: propertySize, detail: `×${size?.multiplier}` },
                      { label: "Complejidad", value: complexity, detail: `×${comp?.multiplier}` },
                      { label: "Urgencia", value: urgency, detail: `×${urg?.multiplier}` },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{row.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{row.value}</span>
                          <span className="text-xs text-muted-foreground font-mono">{row.detail}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-accent rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-accent-foreground mt-0.5 shrink-0" />
                    <p className="text-xs text-accent-foreground">
                      Este es un estimado orientativo. El precio final puede variar según el diagnóstico del profesional.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border shrink-0">
            {step < 4 ? (
              <div className="flex gap-2">
                {step > 1 && (
                  <Button variant="outline" className="h-11 px-4" onClick={() => setStep((step - 1) as Step)}>
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  variant="hero"
                  className="flex-1 h-11 gap-2"
                  disabled={!canNext()}
                  onClick={() => setStep((step + 1) as Step)}
                >
                  Continuar
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 h-11 gap-2" onClick={() => { reset(); onClose(); }}>
                  Cerrar
                </Button>
                <Button
                  variant="hero"
                  className="flex-1 h-11 gap-2"
                  onClick={() => {
                    if (onSearchPros && serviceType) onSearchPros(serviceType);
                    reset();
                    onClose();
                  }}
                >
                  <Search className="w-4 h-4" />
                  Buscar Profesionales
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CostEstimator;
