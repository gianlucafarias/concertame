import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Camera, ImagePlus, Trash2, MapPin, Clock, DollarSign,
  AlertTriangle, FileText, ArrowRight, CheckCircle2, Megaphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import SuccessModal from "@/components/SuccessModal";
import { useServiceRequestsStore } from "@/stores/serviceRequestsStore";
import { DEMO_LOCATION_PLACEHOLDER, sanitizeSupportedCategoryLabel } from "@/lib/marketplace";

interface Props {
  open: boolean;
  onClose: () => void;
  defaultCategory?: string | null;
}

const categories = [
  { name: "Fontanería", emoji: "🔧" },
  { name: "Electricidad", emoji: "⚡" },
  { name: "Climatización", emoji: "❄️" },
];

const urgencyOptions = [
  { value: "urgent", label: "Urgente", description: "Lo antes posible", color: "bg-destructive/10 text-destructive border-destructive/20" },
  { value: "soon", label: "Próximos días", description: "Esta semana", color: "bg-warning/10 text-warning border-warning/20" },
  { value: "flexible", label: "Flexible", description: "Sin apuro", color: "bg-success/10 text-success border-success/20" },
];

const ServiceRequestModal = ({ open, onClose, defaultCategory }: Props) => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(() => sanitizeSupportedCategoryLabel(defaultCategory) ?? "");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [urgency, setUrgency] = useState("flexible");
  const [availabilityEnabled, setAvailabilityEnabled] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [timeFrom, setTimeFrom] = useState("09:00");
  const [timeTo, setTimeTo] = useState("18:00");
  const [location, setLocation] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newPhotos = Array.from(files).slice(0, 5 - photos.length).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newPhotos].slice(0, 5));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const { addRequest } = useServiceRequestsStore();

  const handleSubmit = () => {
    const availText = availabilityEnabled && selectedDays.length > 0
      ? `${selectedDays.join(", ")} de ${timeFrom} a ${timeTo}`
      : undefined;
    addRequest({
      title,
      category,
      description,
      location,
      urgency: urgency as "urgent" | "soon" | "flexible",
      budget: budgetMin && budgetMax ? { min: Number(budgetMin), max: Number(budgetMax) } : undefined,
      photos: photos.map((p) => p.preview),
      availability: availText,
      userId: "user-1",
    });
    setShowSuccess(true);
  };

  const resetForm = () => {
    setTitle(""); setCategory(""); setDescription(""); setPhotos([]);
    setBudgetMin(""); setBudgetMax(""); setUrgency("flexible");
    setAvailabilityEnabled(false); setSelectedDays([]); setTimeFrom("09:00"); setTimeTo("18:00");
    setLocation(""); setStep(1);
  };

  const canProceed = title.trim() && category && location.trim();

  if (!open) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Megaphone className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-foreground">Publicar Solicitud</h2>
                <p className="text-xs text-muted-foreground">Paso {step} de 2</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step indicator */}
          <div className="px-4 pt-3 flex gap-2">
            <div className={`flex-1 h-1 rounded-full transition-colors ${step >= 1 ? "bg-primary" : "bg-border"}`} />
            <div className={`flex-1 h-1 rounded-full transition-colors ${step >= 2 ? "bg-primary" : "bg-border"}`} />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  {/* Title */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Título de la solicitud *
                    </label>
                    <Input
                      placeholder="Ej: Renovación completa del baño"
                      value={title}
                      onChange={(e) => setTitle(e.target.value.slice(0, 100))}
                      className="bg-secondary border-0 h-11"
                    />
                    <p className="text-[10px] text-muted-foreground text-right">{title.length}/100</p>
                  </div>

                  {/* Category */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categoría *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.name}
                          onClick={() => setCategory(cat.name)}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            category === cat.name
                              ? "border-primary bg-primary/5 shadow-elegant"
                              : "border-border hover:border-primary/30"
                          }`}
                        >
                          <span className="text-xl block mb-1">{cat.emoji}</span>
                          <span className="text-xs font-medium text-foreground">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> Ubicación *
                    </label>
                    <Input
                      placeholder={DEMO_LOCATION_PLACEHOLDER}
                      value={location}
                      onChange={(e) => setLocation(e.target.value.slice(0, 150))}
                      className="bg-secondary border-0 h-11"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> Descripción
                      <span className="text-muted-foreground/50 normal-case font-normal">(opcional)</span>
                    </label>
                    <Textarea
                      placeholder="Describe con detalle qué necesitas..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value.slice(0, 1000))}
                      className="min-h-[100px] bg-secondary border-0 rounded-xl resize-none text-sm"
                    />
                    <p className="text-[10px] text-muted-foreground text-right">{description.length}/1000</p>
                  </div>

                  {/* Photos */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" /> Fotos
                      <span className="text-muted-foreground/50 normal-case font-normal">(opcional, máx 5)</span>
                    </label>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {photos.map((photo, i) => (
                        <div key={photo.preview} className="relative w-20 h-20 rounded-xl overflow-hidden border border-border shrink-0 group">
                          <img src={photo.preview} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            onClick={() => removePhoto(i)}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 5 && (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-20 h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-colors shrink-0"
                        >
                          <ImagePlus className="w-5 h-5" />
                          <span className="text-[9px] font-medium">Agregar</span>
                        </button>
                      )}
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleAddPhotos} className="hidden" />
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
                  {/* Urgency */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Urgencia
                    </label>
                    <div className="space-y-2">
                      {urgencyOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setUrgency(opt.value)}
                          className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                            urgency === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                          }`}
                        >
                          <div>
                            <span className="text-sm font-semibold text-foreground">{opt.label}</span>
                            <p className="text-xs text-muted-foreground">{opt.description}</p>
                          </div>
                          <Badge className={opt.color}>{opt.label}</Badge>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Disponibilidad horaria
                        <span className="text-muted-foreground/50 normal-case font-normal">(opcional)</span>
                      </label>
                      <Switch checked={availabilityEnabled} onCheckedChange={setAvailabilityEnabled} />
                    </div>

                    {availabilityEnabled && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="space-y-3 overflow-hidden">
                        {/* Days */}
                        <div className="space-y-1.5">
                          <span className="text-[11px] text-muted-foreground font-medium">Días disponibles</span>
                          <div className="flex gap-1.5 flex-wrap">
                            {[
                              { key: "lun", label: "Lun" },
                              { key: "mar", label: "Mar" },
                              { key: "mie", label: "Mié" },
                              { key: "jue", label: "Jue" },
                              { key: "vie", label: "Vie" },
                              { key: "sab", label: "Sáb" },
                              { key: "dom", label: "Dom" },
                            ].map((day) => {
                              const isActive = selectedDays.includes(day.key);
                              return (
                                <button
                                  key={day.key}
                                  onClick={() =>
                                    setSelectedDays((prev) =>
                                      isActive ? prev.filter((d) => d !== day.key) : [...prev, day.key]
                                    )
                                  }
                                  className={`w-10 h-10 rounded-xl text-xs font-semibold transition-all ${
                                    isActive
                                      ? "bg-primary text-primary-foreground shadow-elegant"
                                      : "bg-secondary text-muted-foreground hover:bg-accent"
                                  }`}
                                >
                                  {day.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Time range */}
                        <div className="space-y-1.5">
                          <span className="text-[11px] text-muted-foreground font-medium">Rango horario</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={timeFrom}
                              onChange={(e) => setTimeFrom(e.target.value)}
                              className="flex-1 h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            <span className="text-muted-foreground text-sm">a</span>
                            <input
                              type="time"
                              value={timeTo}
                              onChange={(e) => setTimeTo(e.target.value)}
                              className="flex-1 h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Budget */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5" /> Presupuesto estimado
                      <span className="text-muted-foreground/50 normal-case font-normal">(opcional)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Mín"
                        value={budgetMin}
                        onChange={(e) => setBudgetMin(e.target.value)}
                        className="bg-secondary border-0 h-11"
                      />
                      <span className="text-muted-foreground text-sm">—</span>
                      <Input
                        type="number"
                        placeholder="Máx"
                        value={budgetMax}
                        onChange={(e) => setBudgetMax(e.target.value)}
                        className="bg-secondary border-0 h-11"
                      />
                    </div>
                  </div>

                  {/* Summary preview */}
                  <div className="p-4 bg-secondary rounded-xl space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Resumen</p>
                    <h3 className="font-heading font-bold text-foreground">{title}</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className="bg-primary/10 text-primary border-primary/20">{category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />{location}
                      </span>
                    </div>
                    {description && <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>}
                    {photos.length > 0 && (
                      <p className="text-xs text-muted-foreground">{photos.length} foto{photos.length > 1 ? "s" : ""} adjunta{photos.length > 1 ? "s" : ""}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border shrink-0">
            {step === 1 ? (
              <Button
                variant="hero"
                className="w-full h-12 rounded-lg gap-2"
                disabled={!canProceed}
                onClick={() => setStep(2)}
              >
                Continuar
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 h-12 rounded-lg" onClick={() => setStep(1)}>
                  Atrás
                </Button>
                <Button variant="hero" className="flex-1 h-12 rounded-lg gap-2" onClick={handleSubmit}>
                  <CheckCircle2 className="w-4 h-4" />
                  Publicar Solicitud
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <SuccessModal
        open={showSuccess}
        onClose={() => { setShowSuccess(false); resetForm(); onClose(); }}
        type="request"
        details={[
          { label: "Servicio", value: title || category },
          { label: "Urgencia", value: urgencyOptions.find((u) => u.value === urgency)?.label || "" },
          { label: "Zona", value: location || "Sin especificar" },
        ]}
        actionLabel="Ver mis solicitudes"
        onAction={() => { setShowSuccess(false); resetForm(); onClose(); }}
        secondaryLabel="Crear otra solicitud"
        onSecondary={() => { setShowSuccess(false); resetForm(); setStep(1); }}
      />
    </>
  );
};

export default ServiceRequestModal;
