import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, X, ChevronLeft, ChevronRight, Info, Calendar, ArrowRight,
  Sunrise, Sun, Moon, Camera, ImagePlus, Trash2, CheckCircle2, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SuccessModal from "@/components/SuccessModal";
import type { MarketplaceAvailabilityDay, MarketplaceProfessional } from "@/lib/marketplace";

interface Props {
  professional: MarketplaceProfessional;
  availabilityDays?: MarketplaceAvailabilityDay[];
  onBack: () => void;
  onClose: () => void;
  onBookingCreated?: (professional: MarketplaceProfessional, date: string, time: string, description?: string) => void;
}

interface SlotOption {
  id: string;
  label: string;
  disabled?: boolean;
}

const weekdayFormatter = new Intl.DateTimeFormat("es-ES", { weekday: "short" });
const monthYearFormatter = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });

const daysOfWeek = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];
const morningSlots = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"];
const afternoonSlots = ["12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
const eveningSlots = ["05:00 PM", "06:00 PM"];
const unavailable = new Set(["08:00 AM", "11:00 AM"]);

type BookingStep = "schedule" | "details" | "confirm";

const getSlotHour = (value: string): number => new Date(value).getHours();

const getSlotGroups = (day?: MarketplaceAvailabilityDay) => {
  if (!day) {
    return {
      morning: [] as SlotOption[],
      afternoon: [] as SlotOption[],
      evening: [] as SlotOption[],
    };
  }

  return day.slots.reduce(
    (groups, slot) => {
      const hour = getSlotHour(slot.startAt);
      const option = { id: slot.id, label: slot.label };
      if (hour < 12) groups.morning.push(option);
      else if (hour < 18) groups.afternoon.push(option);
      else groups.evening.push(option);
      return groups;
    },
    {
      morning: [] as SlotOption[],
      afternoon: [] as SlotOption[],
      evening: [] as SlotOption[],
    },
  );
};

const BookingPanel = ({ professional, availabilityDays = [], onBack, onClose, onBookingCreated }: Props) => {
  const [step, setStep] = useState<BookingStep>("schedule");
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedAvailabilityDayId, setSelectedAvailabilityDayId] = useState<string | null>(availabilityDays[0]?.id ?? null);
  const [selectedTime, setSelectedTime] = useState<string | null>("01:00 PM");
  const [weekOffset, setWeekOffset] = useState(0);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasPublishedAvailability = availabilityDays.length > 0;

  useEffect(() => {
    if (!hasPublishedAvailability) return;
    const firstDay = availabilityDays[0];
    const selectedDayExists = availabilityDays.some((day) => day.id === selectedAvailabilityDayId);
    const nextDayId = selectedDayExists ? selectedAvailabilityDayId : firstDay?.id ?? null;
    setSelectedAvailabilityDayId(nextDayId);

    const nextDay = availabilityDays.find((day) => day.id === nextDayId) ?? firstDay;
    if (!nextDay) {
      setSelectedTime(null);
      return;
    }
    if (!nextDay.slots.some((slot) => slot.label === selectedTime)) {
      setSelectedTime(nextDay.slots[0]?.label ?? null);
    }
  }, [availabilityDays, hasPublishedAvailability, selectedAvailabilityDayId, selectedTime]);

  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + weekOffset * 7);
  const startOfWeek = new Date(baseDate);
  startOfWeek.setDate(baseDate.getDate() - baseDate.getDay() + 1);

  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(startOfWeek);
    day.setDate(startOfWeek.getDate() + i);
    return day;
  });

  const selectedAvailabilityDay = hasPublishedAvailability
    ? availabilityDays.find((day) => day.id === selectedAvailabilityDayId) ?? availabilityDays[0]
    : undefined;
  const selectedAvailabilityDate = selectedAvailabilityDay
    ? new Date(`${selectedAvailabilityDay.isoDate}T12:00:00`)
    : undefined;

  const monthYear = hasPublishedAvailability && selectedAvailabilityDate
    ? monthYearFormatter.format(selectedAvailabilityDate)
    : monthYearFormatter.format(days[0]);

  const selectedDate = hasPublishedAvailability ? undefined : days[selectedDay];
  const formattedDate = hasPublishedAvailability
    ? selectedAvailabilityDay?.label ?? ""
    : selectedDate?.toLocaleDateString("es-ES", { weekday: "short", month: "short", day: "numeric" }) ?? "";

  const slotGroups = hasPublishedAvailability
    ? getSlotGroups(selectedAvailabilityDay)
    : {
        morning: morningSlots.map((label) => ({ id: label, label, disabled: unavailable.has(label) })),
        afternoon: afternoonSlots.map((label) => ({ id: label, label, disabled: unavailable.has(label) })),
        evening: eveningSlots.map((label) => ({ id: label, label, disabled: unavailable.has(label) })),
      };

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

  const handleConfirm = () => {
    setShowSuccess(true);
    onBookingCreated?.(professional, formattedDate, selectedTime || "", description.trim() || undefined);
  };

  const renderSlots = (slots: SlotOption[], label: string, icon: React.ReactNode) => {
    if (slots.length === 0) return null;

    return (
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2.5">
          {icon}
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {slots.map((slot) => {
            const isUnavailable = Boolean(slot.disabled);
            const isSelected = selectedTime === slot.label;
            return (
              <button
                key={slot.id}
                disabled={isUnavailable}
                onClick={() => setSelectedTime(slot.label)}
                className={`py-2.5 px-3 rounded-lg text-xs font-mono font-medium border transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-elegant"
                    : isUnavailable
                    ? "border-border text-muted-foreground/40 cursor-not-allowed bg-muted"
                    : "border-border text-foreground hover:border-primary/50 cursor-pointer"
                }`}
              >
                {slot.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const stepTitles: Record<BookingStep, string> = {
    schedule: "Seleccionar Horario",
    details: "Detalles del Problema",
    confirm: "Enviar Solicitud",
  };

  const handleBack = () => {
    if (step === "details") setStep("schedule");
    else if (step === "confirm") setStep("details");
    else onBack();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <button onClick={handleBack} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 text-center">
          <h2 className="font-heading font-bold text-foreground">{stepTitles[step]}</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Técnico: {professional.name}</p>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-3 pb-1 flex items-center gap-2">
        {(["schedule", "details", "confirm"] as BookingStep[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
              step === s ? "bg-primary text-primary-foreground" :
              (["schedule", "details", "confirm"].indexOf(step) > i) ? "bg-success text-success-foreground" :
              "bg-secondary text-muted-foreground"
            }`}>
              {["schedule", "details", "confirm"].indexOf(step) > i ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 rounded-full transition-colors ${
              ["schedule", "details", "confirm"].indexOf(step) > i ? "bg-success" : "bg-border"
            }`} />}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {step === "schedule" && (
            <motion.div key="schedule" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="p-4 flex items-center justify-between">
                <span className="font-heading font-bold text-primary capitalize">{monthYear}</span>
                {!hasPublishedAvailability && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => setWeekOffset(weekOffset - 1)} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={() => setWeekOffset(weekOffset + 1)} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="px-4 pb-4">
                {hasPublishedAvailability ? (
                  <div className="flex gap-1 overflow-x-auto">
                    {availabilityDays.map((day) => {
                      const date = new Date(`${day.isoDate}T12:00:00`);
                      const shortWeekday = weekdayFormatter
                        .format(date)
                        .replace(".", "")
                        .slice(0, 3)
                        .toUpperCase();
                      const isSelected = selectedAvailabilityDay?.id === day.id;
                      return (
                        <button
                          key={day.id}
                          onClick={() => setSelectedAvailabilityDayId(day.id)}
                          className={`min-w-16 flex-1 flex flex-col items-center py-3 rounded-xl transition-all ${
                            isSelected
                              ? "bg-primary text-primary-foreground shadow-elegant"
                              : "hover:bg-secondary text-foreground"
                          }`}
                        >
                          <span className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${
                            isSelected ? "text-primary-foreground/70" : "text-muted-foreground"
                          }`}>
                            {shortWeekday}
                          </span>
                          <span className="text-lg font-heading font-bold">{date.getDate()}</span>
                          <span className={`text-[10px] mt-1 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            {day.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex gap-1">
                    {days.map((day, i) => (
                      <button
                        key={day.toISOString()}
                        onClick={() => setSelectedDay(i)}
                        className={`flex-1 flex flex-col items-center py-3 rounded-xl transition-all ${
                          selectedDay === i
                            ? "bg-primary text-primary-foreground shadow-elegant"
                            : "hover:bg-secondary text-foreground"
                        }`}
                      >
                        <span className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${
                          selectedDay === i ? "text-primary-foreground/70" : "text-muted-foreground"
                        }`}>
                          {daysOfWeek[i]}
                        </span>
                        <span className="text-lg font-heading font-bold">{day.getDate()}</span>
                        {selectedDay === i && <div className="w-1 h-1 rounded-full bg-primary-foreground mt-1" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-4 pb-4">
                {renderSlots(slotGroups.morning, "Mañana", <Sunrise className="w-4 h-4 text-muted-foreground" />)}
                {renderSlots(slotGroups.afternoon, "Tarde", <Sun className="w-4 h-4 text-muted-foreground" />)}
                {renderSlots(slotGroups.evening, "Noche", <Moon className="w-4 h-4 text-muted-foreground" />)}

                <div className="flex items-start gap-3 p-3 bg-accent rounded-lg">
                  <Info className="w-4 h-4 text-accent-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-accent-foreground">
                    {hasPublishedAvailability
                      ? "Estos horarios vienen de la disponibilidad publicada en la API del profesional."
                      : "Período de alta demanda. La reserva confirma disponibilidad por 20 minutos."}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {step === "details" && (
            <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="p-4 space-y-5">
              <div className="flex items-center gap-3 p-3 bg-success/[0.06] border border-success/20 rounded-xl">
                <Calendar className="w-5 h-5 text-success shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Cita programada</p>
                  <p className="text-sm font-heading font-bold text-foreground capitalize">{formattedDate} @ {selectedTime}</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" />
                  Describe el problema
                  <span className="text-muted-foreground/50 normal-case font-normal">(opcional)</span>
                </label>
                <Textarea
                  placeholder="Ej: La tubería de la cocina tiene una fuga debajo del fregadero. Gotea constantemente..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                  className="min-h-[120px] bg-secondary border-0 rounded-xl resize-none text-sm"
                />
                <p className="text-[10px] text-muted-foreground text-right">{description.length}/500</p>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Camera className="w-3.5 h-3.5" />
                  Fotos del problema
                  <span className="text-muted-foreground/50 normal-case font-normal">(opcional, máx 5)</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {photos.map((photo, i) => (
                    <div key={photo.preview} className="relative aspect-square rounded-xl overflow-hidden border border-border group">
                      <img src={photo.preview} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {photos.length < 5 && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ImagePlus className="w-6 h-6" />
                      <span className="text-[10px] font-medium">Agregar</span>
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAddPhotos}
                  className="hidden"
                />
              </div>

              <div className="flex items-start gap-3 p-3 bg-accent rounded-lg">
                <Info className="w-4 h-4 text-accent-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-accent-foreground">
                  Esta información se compartirá con el profesional para que pueda prepararse mejor antes de la visita.
                </p>
              </div>
            </motion.div>
          )}

          {step === "confirm" && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="p-4 space-y-4">
              <div className="flex items-center gap-3 p-4 bg-secondary rounded-xl">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold">
                  {professional.avatar}
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-foreground">{professional.name}</h3>
                  <p className="text-xs text-muted-foreground">{professional.specialty}</p>
                </div>
              </div>

              <div className="p-4 border border-border rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fecha y hora</span>
                </div>
                <p className="text-sm font-heading font-bold text-foreground capitalize">{formattedDate} @ {selectedTime}</p>
              </div>

              {description && (
                <div className="p-4 border border-border rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Descripción</span>
                  </div>
                  <p className="text-sm text-foreground">{description}</p>
                </div>
              )}

              {photos.length > 0 && (
                <div className="p-4 border border-border rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {photos.length} foto{photos.length !== 1 ? "s" : ""} adjunta{photos.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto">
                    {photos.map((photo, i) => (
                      <img key={photo.preview} src={photo.preview} alt={`Foto ${i + 1}`} className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border" />
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 bg-primary/[0.04] border border-primary/15 rounded-xl flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tarifa estimada</span>
                <span className="text-2xl font-heading font-bold text-primary">{professional.rate}€<span className="text-sm text-muted-foreground font-normal"> desde</span></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-border bg-card">
        {step === "schedule" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Horario seleccionado</p>
                <p className="text-sm font-heading font-bold text-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  {formattedDate} @ {selectedTime || "—"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Tarifa est.</p>
                <p className="text-xl font-heading font-bold text-primary">{professional.rate}€</p>
              </div>
            </div>
            <Button
              variant="hero"
              className="w-full h-12 rounded-lg gap-2"
              disabled={!selectedTime}
              onClick={() => setStep("details")}
            >
              Continuar
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}
        {step === "details" && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 h-12 rounded-lg"
              onClick={() => setStep("confirm")}
            >
              Omitir
            </Button>
            <Button
              variant="hero"
              className="flex-1 h-12 rounded-lg gap-2"
              onClick={() => setStep("confirm")}
            >
              Continuar
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}
        {step === "confirm" && (
          <Button
            variant="hero"
            className="w-full h-12 rounded-lg gap-2"
            onClick={handleConfirm}
          >
            <CheckCircle2 className="w-4 h-4" />
            Enviar solicitud de reserva
          </Button>
        )}
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => { setShowSuccess(false); onClose(); }}
        type="booking"
        details={[
          { label: "Profesional", value: professional.name },
          { label: "Fecha", value: formattedDate },
          { label: "Hora", value: selectedTime || "" },
          { label: "Tarifa estimada", value: `${professional.rate}€ desde` },
        ]}
        actionLabel="Ver solicitudes directas"
        onAction={() => { setShowSuccess(false); onClose(); }}
        secondaryLabel="Seguir buscando"
        onSecondary={() => { setShowSuccess(false); onClose(); }}
      />
    </div>
  );
};

export default BookingPanel;
