import { useState } from "react";
import {
  DollarSign, Zap, Clock, MapPin, Camera, Plus, X, Save, Mail,
  Briefcase, Image, Calendar, Bell, Shield, ChevronRight,
  AlertTriangle, CheckCircle2, Wrench, Lightbulb, Droplets,
  Wind, Flame, PaintBucket, Hammer, Settings2, ToggleLeft
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type SettingsTab = "rates" | "services" | "portfolio" | "availability" | "coverage" | "notifications";

const settingsTabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "rates", label: "Tarifas", icon: DollarSign },
  { id: "services", label: "Servicios", icon: Briefcase },
  { id: "portfolio", label: "Portafolio", icon: Image },
  { id: "availability", label: "Disponibilidad", icon: Calendar },
  { id: "coverage", label: "Cobertura", icon: MapPin },
  { id: "notifications", label: "Notificaciones", icon: Bell },
];

interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ElementType;
  enabled: boolean;
  subcategories: string[];
}

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  date: string;
  imageGradient: string;
}

interface DaySchedule {
  day: string;
  shortDay: string;
  enabled: boolean;
  start: string;
  end: string;
}

const initialCategories: ServiceCategory[] = [
  { id: "plumbing", name: "Fontanería", icon: Droplets, enabled: true, subcategories: ["Reparación de tuberías", "Instalación sanitaria", "Desatascos", "Calentadores"] },
  { id: "electrical", name: "Electricidad", icon: Lightbulb, enabled: true, subcategories: ["Instalación eléctrica", "Averías", "Cuadros eléctricos", "Iluminación"] },
  { id: "hvac", name: "Climatización", icon: Wind, enabled: true, subcategories: ["Aire acondicionado", "Calefacción", "Ventilación", "Mantenimiento"] },
  { id: "gas", name: "Gas", icon: Flame, enabled: false, subcategories: ["Instalación gas", "Revisión periódica", "Calderas", "Detectores"] },
  { id: "painting", name: "Pintura", icon: PaintBucket, enabled: false, subcategories: ["Interior", "Exterior", "Impermeabilización", "Decorativa"] },
  { id: "general", name: "Reformas", icon: Hammer, enabled: false, subcategories: ["Albañilería", "Carpintería", "Techos", "Suelos"] },
];

const initialPortfolio: PortfolioItem[] = [
  { id: "1", title: "Instalación comercial de climatización", category: "Climatización", date: "Feb 2024", imageGradient: "from-primary/30 to-accent" },
  { id: "2", title: "Reparación Panel Eléctrico", category: "Electricidad", date: "Ene 2024", imageGradient: "from-warning/30 to-accent" },
  { id: "3", title: "Renovación Baño Completo", category: "Fontanería", date: "Dic 2023", imageGradient: "from-success/30 to-accent" },
  { id: "4", title: "Sistema de Calefacción", category: "Climatización", date: "Nov 2023", imageGradient: "from-destructive/20 to-accent" },
];

const initialSchedule: DaySchedule[] = [
  { day: "Lunes", shortDay: "L", enabled: true, start: "08:00", end: "18:00" },
  { day: "Martes", shortDay: "M", enabled: true, start: "08:00", end: "18:00" },
  { day: "Miércoles", shortDay: "X", enabled: true, start: "08:00", end: "18:00" },
  { day: "Jueves", shortDay: "J", enabled: true, start: "08:00", end: "18:00" },
  { day: "Viernes", shortDay: "V", enabled: true, start: "08:00", end: "17:00" },
  { day: "Sábado", shortDay: "S", enabled: true, start: "09:00", end: "14:00" },
  { day: "Domingo", shortDay: "D", enabled: false, start: "10:00", end: "14:00" },
];

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>("rates");
  const [saved, setSaved] = useState(false);

  // Rates state
  const [baseRate, setBaseRate] = useState(85);
  const [minimumCharge, setMinimumCharge] = useState(50);
  const [urgencyEnabled, setUrgencyEnabled] = useState(true);
  const [urgencyMultiplier, setUrgencyMultiplier] = useState(1.5);
  const [nextHoursMultiplier, setNextHoursMultiplier] = useState(1.2);
  const [calloutFee, setCalloutFee] = useState(25);
  const [freeEstimate, setFreeEstimate] = useState(true);

  // Services state
  const [categories, setCategories] = useState(initialCategories);

  // Portfolio state
  const [portfolio] = useState(initialPortfolio);

  // Availability state
  const [schedule, setSchedule] = useState(initialSchedule);
  const [instantBooking, setInstantBooking] = useState(true);
  const [bufferTime, setBufferTime] = useState(30);

  // Coverage state
  const [serviceRadius, setServiceRadius] = useState(15);
  const [homeService, setHomeService] = useState(true);
  const [shopService, setShopService] = useState(false);

  // Notifications state
  const [notifNewJobs, setNotifNewJobs] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);
  const [notifPayments, setNotifPayments] = useState(true);
  const [notifReminders, setNotifReminders] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleCategory = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const toggleDay = (idx: number) => {
    setSchedule((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const updateScheduleTime = (idx: number, field: "start" | "end", value: string) => {
    setSchedule((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d))
    );
  };

  const renderRates = () => (
    <div className="space-y-4 md:space-y-6">
      {/* Base rate */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" /> Tarifa Base
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">Tarifa por hora</p>
              <p className="text-xs text-muted-foreground">Tu tarifa estándar por hora de trabajo</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">€</span>
              <input
                type="number"
                value={baseRate}
                onChange={(e) => setBaseRate(Number(e.target.value))}
                className="w-24 p-2.5 rounded-lg border border-input bg-background text-xl font-heading font-bold text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span className="text-sm text-muted-foreground">/h</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
            <div>
              <p className="text-sm font-medium text-foreground">Cargo mínimo</p>
              <p className="text-xs text-muted-foreground">Monto mínimo por cualquier servicio</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">€</span>
              <input
                type="number"
                value={minimumCharge}
                onChange={(e) => setMinimumCharge(Number(e.target.value))}
                className="w-24 p-2.5 rounded-lg border border-input bg-background text-xl font-heading font-bold text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
            <div>
              <p className="text-sm font-medium text-foreground">Cargo por desplazamiento</p>
              <p className="text-xs text-muted-foreground">Se cobra adicionalmente por visita a domicilio</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">€</span>
              <input
                type="number"
                value={calloutFee}
                onChange={(e) => setCalloutFee(Number(e.target.value))}
                className="w-24 p-2.5 rounded-lg border border-input bg-background text-xl font-heading font-bold text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <p className="text-sm font-medium text-foreground">Presupuesto gratuito</p>
              <p className="text-xs text-muted-foreground">Ofrecer diagnóstico inicial sin costo</p>
            </div>
            <Switch checked={freeEstimate} onCheckedChange={setFreeEstimate} />
          </div>
        </CardContent>
      </Card>

      {/* Urgency rates */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-5 h-5 text-warning" /> Tarifas por Urgencia
            </CardTitle>
            <Switch checked={urgencyEnabled} onCheckedChange={setUrgencyEnabled} />
          </div>
        </CardHeader>
        <AnimatePresence>
          {urgencyEnabled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-5">
                <p className="text-xs text-muted-foreground">
                  Define multiplicadores para servicios urgentes. El cliente verá el precio final antes de confirmar.
                </p>

                {/* Urgente (1-2h) */}
                <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/[0.02]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4 text-destructive" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Urgente</p>
                        <p className="text-[10px] text-muted-foreground">Respuesta en 1-2 horas</p>
                      </div>
                    </div>
                    <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                      x{urgencyMultiplier.toFixed(1)}
                    </Badge>
                  </div>
                  <Slider
                    value={[urgencyMultiplier]}
                    onValueChange={([v]) => setUrgencyMultiplier(v)}
                    min={1.1}
                    max={3.0}
                    step={0.1}
                    className="mb-2"
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>x1.1</span>
                    <span className="font-semibold text-foreground">
                      Tarifa resultante: {formatCurrencyEUR(Math.round(baseRate * urgencyMultiplier))}/h
                    </span>
                    <span>x3.0</span>
                  </div>
                </div>

                {/* Próximas horas */}
                <div className="p-4 rounded-xl border border-warning/20 bg-warning/[0.02]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-warning" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Próximas horas</p>
                        <p className="text-[10px] text-muted-foreground">Respuesta en 3-6 horas</p>
                      </div>
                    </div>
                    <Badge className="bg-warning/10 text-warning border-warning/20">
                      x{nextHoursMultiplier.toFixed(1)}
                    </Badge>
                  </div>
                  <Slider
                    value={[nextHoursMultiplier]}
                    onValueChange={([v]) => setNextHoursMultiplier(v)}
                    min={1.0}
                    max={2.0}
                    step={0.1}
                    className="mb-2"
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>x1.0</span>
                    <span className="font-semibold text-foreground">
                      Tarifa resultante: {formatCurrencyEUR(Math.round(baseRate * nextHoursMultiplier))}/h
                    </span>
                    <span>x2.0</span>
                  </div>
                </div>

                {/* Flexible */}
                <div className="p-4 rounded-xl border border-success/20 bg-success/[0.02]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-success" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Flexible</p>
                        <p className="text-[10px] text-muted-foreground">Sin urgencia, agenda normal</p>
                      </div>
                    </div>
                    <Badge className="bg-success/10 text-success border-success/20">
                      Tarifa base
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 ml-10">Se aplica tu tarifa estándar de {formatCurrencyEUR(baseRate)}/h</p>
                </div>

                {/* Preview */}
                <div className="p-4 rounded-xl bg-accent/50 border border-border">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">RESUMEN DE TARIFAS</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-foreground">🔴 Urgente (1-2h)</span>
                      <span className="font-heading font-bold text-foreground">{formatCurrencyEUR(Math.round(baseRate * urgencyMultiplier))}/h</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-foreground">🟡 Próximas horas (3-6h)</span>
                      <span className="font-heading font-bold text-foreground">{formatCurrencyEUR(Math.round(baseRate * nextHoursMultiplier))}/h</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-foreground">🟢 Flexible</span>
                      <span className="font-heading font-bold text-foreground">{formatCurrencyEUR(baseRate)}/h</span>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <span className="text-muted-foreground">Cargo mínimo</span>
                      <span className="font-semibold text-foreground">{formatCurrencyEUR(minimumCharge)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Desplazamiento</span>
                      <span className="font-semibold text-foreground">+{formatCurrencyEUR(calloutFee)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );

  const renderServices = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Categorías de Servicio</h3>
          <p className="text-xs text-muted-foreground">Selecciona los servicios que ofreces. Los clientes te encontrarán según estas categorías.</p>
        </div>
        <Badge variant="secondary">{categories.filter((c) => c.enabled).length} activas</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {categories.map((cat) => (
          <Card
            key={cat.id}
            className={`cursor-pointer transition-all ${
              cat.enabled ? "border-primary/30 bg-primary/[0.02] shadow-sm" : "opacity-60"
            }`}
            onClick={() => toggleCategory(cat.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    cat.enabled ? "bg-primary/10" : "bg-muted"
                  }`}>
                    <cat.icon className={`w-5 h-5 ${cat.enabled ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{cat.name}</p>
                    <p className="text-[10px] text-muted-foreground">{cat.subcategories.length} subcategorías</p>
                  </div>
                </div>
                <Switch checked={cat.enabled} onCheckedChange={() => toggleCategory(cat.id)} />
              </div>
              {cat.enabled && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-1.5 mt-1">
                  {cat.subcategories.map((sub) => (
                    <Badge key={sub} variant="secondary" className="text-[10px] px-2 py-0.5">
                      {sub}
                    </Badge>
                  ))}
                </motion.div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderPortfolio = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Trabajos Realizados</h3>
          <p className="text-xs text-muted-foreground">Muestra tus mejores trabajos a los clientes potenciales.</p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Añadir trabajo
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {portfolio.map((item) => (
          <Card key={item.id} className="overflow-hidden group">
            <div className={`h-40 md:h-48 bg-gradient-to-br ${item.imageGradient} flex items-center justify-center relative`}>
              <Camera className="w-8 h-8 text-muted-foreground/50" />
              <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors flex items-center justify-center">
                <Button
                  size="sm"
                  variant="secondary"
                  className="opacity-0 group-hover:opacity-100 transition-opacity gap-1.5 text-xs"
                >
                  <Camera className="w-3.5 h-3.5" /> Cambiar foto
                </Button>
              </div>
            </div>
            <CardContent className="p-3">
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <div className="flex items-center justify-between mt-1">
                <Badge variant="secondary" className="text-[10px]">{item.category}</Badge>
                <span className="text-[10px] text-muted-foreground">{item.date}</span>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Add new */}
        <Card className="border-dashed border-2 cursor-pointer hover:border-primary/50 hover:bg-primary/[0.02] transition-colors">
          <CardContent className="h-40 md:h-48 flex flex-col items-center justify-center gap-3 p-4">
            <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center">
              <Plus className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">Añadir trabajo</p>
              <p className="text-[10px] text-muted-foreground">Sube fotos de trabajos completados</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderAvailability = () => (
    <div className="space-y-4 md:space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" /> Horario Semanal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {schedule.map((day, idx) => (
            <div
              key={day.day}
              className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-lg border transition-colors ${
                day.enabled ? "border-border bg-card" : "border-border/50 bg-muted/30 opacity-60"
              }`}
            >
              <div className="flex items-center gap-3 min-w-[140px]">
                <Switch checked={day.enabled} onCheckedChange={() => toggleDay(idx)} />
                <span className={`text-sm font-medium ${day.enabled ? "text-foreground" : "text-muted-foreground"}`}>
                  {day.day}
                </span>
              </div>
              {day.enabled ? (
                <div className="flex items-center gap-2 ml-8 sm:ml-0">
                  <input
                    type="time"
                    value={day.start}
                    onChange={(e) => updateScheduleTime(idx, "start", e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="text-xs text-muted-foreground">a</span>
                  <input
                    type="time"
                    value={day.end}
                    onChange={(e) => updateScheduleTime(idx, "end", e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              ) : (
                <span className="text-xs text-muted-foreground ml-8 sm:ml-0">No disponible</span>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary" /> Preferencias de Agenda
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Reserva instantánea</p>
              <p className="text-xs text-muted-foreground">Los clientes pueden reservar sin tu aprobación previa</p>
            </div>
            <Switch checked={instantBooking} onCheckedChange={setInstantBooking} />
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-foreground">Tiempo entre citas</p>
                <p className="text-xs text-muted-foreground">Descanso mínimo entre trabajos</p>
              </div>
              <Badge variant="secondary">{bufferTime} min</Badge>
            </div>
            <Slider
              value={[bufferTime]}
              onValueChange={([v]) => setBufferTime(v)}
              min={0}
              max={120}
              step={15}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>Sin pausa</span>
              <span>2 horas</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCoverage = () => (
    <div className="space-y-4 md:space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" /> Zona de Cobertura
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-foreground">Radio de servicio</p>
              <Badge variant="secondary">{serviceRadius} km</Badge>
            </div>
            <Slider
              value={[serviceRadius]}
              onValueChange={([v]) => setServiceRadius(v)}
              min={1}
              max={50}
              step={1}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>1 km</span>
              <span>50 km</span>
            </div>
          </div>

          {/* Map placeholder */}
          <div className="h-48 rounded-xl bg-gradient-to-br from-accent to-secondary border border-border flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">Barcelona, España</p>
              <p className="text-xs text-muted-foreground">Radio: {serviceRadius} km</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Servicio a domicilio</p>
                <p className="text-xs text-muted-foreground">Atender en la ubicación del cliente</p>
              </div>
              <Switch checked={homeService} onCheckedChange={setHomeService} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Servicio en taller</p>
                <p className="text-xs text-muted-foreground">El cliente trae el trabajo a tu ubicación</p>
              </div>
              <Switch checked={shopService} onCheckedChange={setShopService} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Notificaciones Push
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: "Nuevos trabajos", desc: "Cuando un cliente solicita un servicio en tu zona", state: notifNewJobs, setter: setNotifNewJobs },
            { label: "Mensajes", desc: "Cuando recibes un mensaje de un cliente", state: notifMessages, setter: setNotifMessages },
            { label: "Pagos", desc: "Confirmaciones de pago y retiros", state: notifPayments, setter: setNotifPayments },
            { label: "Recordatorios", desc: "Próximas citas y vencimientos", state: notifReminders, setter: setNotifReminders },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Switch checked={item.state} onCheckedChange={item.setter} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" /> Notificaciones por Email
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Resumen semanal</p>
              <p className="text-xs text-muted-foreground">Recibe un resumen de actividad cada lunes</p>
            </div>
            <Switch checked={notifEmail} onCheckedChange={setNotifEmail} />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "rates": return renderRates();
      case "services": return renderServices();
      case "portfolio": return renderPortfolio();
      case "availability": return renderAvailability();
      case "coverage": return renderCoverage();
      case "notifications": return renderNotifications();
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Tab navigation */}
      <div className="overflow-x-auto -mx-2 px-2">
        <div className="flex gap-1 min-w-max">
          {settingsTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {renderContent()}
      </motion.div>

      {/* Save bar */}
      <div className="sticky bottom-16 md:bottom-0 bg-card/95 backdrop-blur-sm border border-border rounded-xl p-3 md:p-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground hidden sm:block">
          Los cambios se guardarán en tu perfil público
        </p>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <AnimatePresence>
            {saved && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-success font-semibold flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Guardado
              </motion.span>
            )}
          </AnimatePresence>
          <Button variant="hero" className="gap-2 flex-1 sm:flex-initial" onClick={handleSave}>
            <Save className="w-4 h-4" /> Guardar cambios
          </Button>
        </div>
      </div>
    </div>
  );
};


export default SettingsPage;
