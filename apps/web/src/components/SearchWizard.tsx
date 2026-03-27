import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench, Zap, Wind, ArrowRight, ArrowLeft, MapPin,
  Clock, AlertTriangle, Calendar, CheckCircle2, Camera, X,
  Droplets, Flame, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import type { SearchUrgency, SearchWizardDraft } from "@/lib/search-flow";
import {
  getCurrentBrowserPosition,
  reverseGeocodeCoordinates,
} from "@/lib/geolocation";
import {
  DEMO_LOCATION_PLACEHOLDER,
  DEMO_POPULAR_LOCATIONS,
  sanitizeSupportedCategoryLabel,
} from "@/lib/marketplace";

interface SearchWizardProps {
  initialCategory?: string;
  initialDraft?: SearchWizardDraft;
  initialQuery?: string;
  onClose: () => void;
}

type Step = "category" | "details" | "urgency" | "location" | "searching";

interface CategoryOption {
  name: string;
  icon: React.ElementType;
  color: string;
  subProblems: { label: string; icon: React.ElementType }[];
}

const categories: CategoryOption[] = [
  {
    name: "Fontanería",
    icon: Wrench,
    color: "primary",
    subProblems: [
      { label: "Fuga de agua", icon: Droplets },
      { label: "Tubería rota", icon: Wrench },
      { label: "Desagüe tapado", icon: Wrench },
      { label: "Instalación de grifería", icon: Droplets },
      { label: "Calentador de agua", icon: Flame },
      { label: "Otro problema", icon: Wrench },
    ],
  },
  {
    name: "Electricidad",
    icon: Zap,
    color: "warning",
    subProblems: [
      { label: "Corte de luz parcial", icon: Zap },
      { label: "Instalación de enchufes", icon: Zap },
      { label: "Cableado defectuoso", icon: AlertTriangle },
      { label: "Instalación de iluminación", icon: Zap },
      { label: "Panel eléctrico", icon: Zap },
      { label: "Otro problema", icon: Zap },
    ],
  },
  {
    name: "Climatización",
    icon: Wind,
    color: "success",
    subProblems: [
      { label: "AC no enfría", icon: Wind },
      { label: "Calefacción no funciona", icon: Flame },
      { label: "Ruido extraño", icon: AlertTriangle },
      { label: "Mantenimiento preventivo", icon: Wind },
      { label: "Instalación nueva", icon: Wind },
      { label: "Otro problema", icon: Wind },
    ],
  },
];

const urgencyOptions = [
  {
    key: "urgent" as const,
    label: "Es urgente",
    description: "Lo necesito lo antes posible, hoy mismo",
    icon: AlertTriangle,
    badgeColor: "bg-destructive/10 text-destructive border-destructive/20",
    eta: "1-2 horas",
  },
  {
    key: "soon" as const,
    label: "Próximas horas",
    description: "Puede ser hoy o mañana temprano",
    icon: Clock,
    badgeColor: "bg-warning/10 text-warning border-warning/20",
    eta: "Hoy o mañana",
  },
  {
    key: "flexible" as const,
    label: "Soy flexible",
    description: "Puedo esperar unos días para un mejor precio",
    icon: Calendar,
    badgeColor: "bg-success/10 text-success border-success/20",
    eta: "Esta semana",
  },
];

const searchStages = [
  {
    label: "Analizando urgencia y tipo de servicio",
    detail: "Priorizamos profesionales que encajan con tu necesidad.",
    icon: Sparkles,
  },
  {
    label: "Buscando cercanía y disponibilidad real",
    detail: "Comparamos zonas de cobertura y próximos huecos.",
    icon: MapPin,
  },
  {
    label: "Ordenando las mejores coincidencias",
    detail: "Valoramos reputación, precio y velocidad de respuesta.",
    icon: CheckCircle2,
  },
];

const SEARCH_STAGE_INTERVAL_MS = 2000;
const SEARCH_REDIRECT_DELAY_MS = 6800;

const SearchWizard = ({ initialCategory, initialDraft, initialQuery, onClose }: SearchWizardProps) => {
  const navigate = useNavigate();
  const initialSelectedCategory = sanitizeSupportedCategoryLabel(initialDraft?.category ?? initialCategory) ?? "";
  const [step, setStep] = useState<Step>(initialSelectedCategory ? "details" : "category");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialSelectedCategory);
  const [selectedProblems, setSelectedProblems] = useState<string[]>(initialDraft?.problems ?? []);
  const [description, setDescription] = useState(initialDraft?.description ?? initialQuery ?? "");
  const [urgency, setUrgency] = useState<SearchUrgency>(initialDraft?.urgency ?? "");
  const [location, setLocation] = useState(initialDraft?.location ?? "");
  const [useCurrentLocation, setUseCurrentLocation] = useState(Boolean(initialDraft?.locationCoords));
  const [locationCoords, setLocationCoords] = useState<SearchWizardDraft["locationCoords"]>(initialDraft?.locationCoords ?? null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [activeSearchStage, setActiveSearchStage] = useState(0);

  const category = categories.find((c) => c.name === selectedCategory);

  const stepOrder: Step[] = ["category", "details", "urgency", "location", "searching"];
  const currentStepIdx = stepOrder.indexOf(step);
  const progress = ((currentStepIdx + 1) / stepOrder.length) * 100;
  const searchLocation = location || (useCurrentLocation ? "Ubicación actual" : "");
  const isSearching = step === "searching";

  const canProceed = () => {
    switch (step) {
      case "category": return !!selectedCategory;
      case "details": return selectedProblems.length > 0;
      case "urgency": return !!urgency;
      case "location": return !!location || !!locationCoords;
      default: return true;
    }
  };

  const goNext = () => {
    const idx = stepOrder.indexOf(step);
    if (idx < stepOrder.length - 1) setStep(stepOrder[idx + 1]);
  };

  const goBack = () => {
    if (step === "searching") {
      onClose();
      return;
    }
    const idx = stepOrder.indexOf(step);
    if (idx > 0) setStep(stepOrder[idx - 1]);
    else onClose();
  };

  const handleSelectCategory = (name: string) => {
    setSelectedCategory(name);
    setSelectedProblems([]);
    goNext();
  };

  const toggleProblem = (label: string) => {
    setSelectedProblems((prev) =>
      prev.includes(label) ? prev.filter((p) => p !== label) : [...prev, label]
    );
  };

  const handleUseCurrentLocation = async () => {
    setIsLocating(true);
    setLocationError(null);
    setLocation("");
    try {
      const coordinates = await getCurrentBrowserPosition();
      setLocationCoords({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      });
      setUseCurrentLocation(true);
      try {
        const detectedLocation = await reverseGeocodeCoordinates(coordinates);
        setLocation(detectedLocation);
      } catch {
        setLocation("Ubicación actual");
      }
    } catch {
      setUseCurrentLocation(false);
      setLocationCoords(null);
      setLocationError("No pudimos acceder a tu ubicación. Revisa los permisos del navegador.");
    } finally {
      setIsLocating(false);
    }
  };

  const urgencyData = urgencyOptions.find((u) => u.key === urgency);

  useEffect(() => {
    if (step !== "searching") {
      setActiveSearchStage(0);
      return;
    }

    const stageInterval = window.setInterval(() => {
      setActiveSearchStage((current) => Math.min(current + 1, searchStages.length - 1));
    }, SEARCH_STAGE_INTERVAL_MS);
    const redirectTimeout = window.setTimeout(() => {
      navigate("/search", {
        state: {
          category: selectedCategory,
          problems: selectedProblems,
          description,
          urgency,
          location: searchLocation,
          locationCoords,
        },
      });
    }, SEARCH_REDIRECT_DELAY_MS);

    return () => {
      window.clearInterval(stageInterval);
      window.clearTimeout(redirectTimeout);
    };
  }, [description, navigate, searchLocation, selectedCategory, selectedProblems, step, urgency]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background flex flex-col"
    >
      {/* Header */}
      <div className="h-14 border-b border-border bg-card flex items-center justify-between px-4 md:px-6 shrink-0">
        <button onClick={goBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{step === "category" || step === "searching" ? "Cancelar" : "Atrás"}</span>
        </button>
        <div className="flex items-center gap-2">
          <img src="/concertame.png" alt="Concertame" className="w-5 h-5 object-contain" />
          <span className="font-heading font-bold text-foreground text-sm">CONCERTAME</span>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-secondary shrink-0">
        <motion.div
          className="h-full bg-primary rounded-r-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Content */}
      <div className={isSearching ? "flex-1 overflow-hidden" : "flex-1 overflow-y-auto"}>
        <div className={isSearching ? "flex h-full items-center justify-center px-4 py-4 md:px-8" : "max-w-2xl mx-auto px-4 md:px-6 py-6 md:py-10"}>
          <AnimatePresence mode="wait">
            {/* Step 1: Category */}
            {step === "category" && (
              <motion.div key="category" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">Paso 1 de 5</span>
                  <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mt-2">¿Qué tipo de servicio necesitas?</h2>
                  <p className="text-muted-foreground mt-2">Selecciona la categoría que mejor describe tu necesidad</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                  {categories.map((cat) => (
                    <motion.button
                      key={cat.name}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectCategory(cat.name)}
                      className={`p-4 md:p-6 rounded-2xl border-2 text-left transition-all group ${
                        selectedCategory === cat.name
                          ? "border-primary bg-primary/5 shadow-elegant"
                          : "border-border hover:border-primary/30 bg-card"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <cat.icon className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
                      </div>
                      <h3 className="font-heading font-semibold text-foreground">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{cat.subProblems.length} servicios</p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Problem Details */}
            {step === "details" && category && (
              <motion.div key="details" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">Paso 2 de 5</span>
                  <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mt-2">¿Cuál es el problema?</h2>
                  <p className="text-muted-foreground mt-2">
                    Selecciona uno o varios problemas relacionados con <strong className="text-foreground">{selectedCategory}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {category.subProblems.map((problem) => {
                    const isSelected = selectedProblems.includes(problem.label);
                    return (
                      <motion.button
                        key={problem.label}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleProblem(problem.label)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/30 bg-card"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground"
                        }`}>
                          <problem.icon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{problem.label}</span>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-primary ml-auto shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Optional description */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                    Describe tu problema (opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ej: Tengo una fuga debajo del fregadero de la cocina desde hace 2 días..."
                    className="w-full p-3 rounded-xl border border-input bg-background text-sm text-foreground resize-none h-24 focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* Photo upload hint */}
                <button className="mt-3 flex items-center gap-2 text-sm text-primary hover:underline">
                  <Camera className="w-4 h-4" />
                  Adjuntar foto del problema
                </button>
              </motion.div>
            )}

            {/* Step 3: Urgency */}
            {step === "urgency" && (
              <motion.div key="urgency" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">Paso 3 de 5</span>
                  <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mt-2">¿Qué tan urgente es?</h2>
                  <p className="text-muted-foreground mt-2">Esto nos ayuda a priorizar los profesionales con disponibilidad inmediata</p>
                </div>

                <div className="space-y-3">
                  {urgencyOptions.map((option) => {
                    const isSelected = urgency === option.key;
                    return (
                      <motion.button
                        key={option.key}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setUrgency(option.key)}
                        className={`w-full flex items-center gap-4 p-4 md:p-5 rounded-2xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5 shadow-elegant"
                            : "border-border hover:border-primary/30 bg-card"
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground"
                        }`}>
                          <option.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading font-semibold text-foreground">{option.label}</h3>
                            <Badge className={`${option.badgeColor} text-[10px]`}>{option.eta}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-0.5">{option.description}</p>
                        </div>
                        {isSelected && <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 4: Location */}
            {step === "location" && (
              <motion.div key="location" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">Paso 4 de 5</span>
                  <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mt-2">¿Dónde necesitas el servicio?</h2>
                  <p className="text-muted-foreground mt-2">Ingresa tu dirección para encontrar profesionales cercanos</p>
                </div>

                {/* Use current location */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { void handleUseCurrentLocation(); }}
                  className={`w-full flex items-center gap-4 p-4 md:p-5 rounded-2xl border-2 mb-4 text-left transition-all ${
                    useCurrentLocation || isLocating
                      ? "border-primary bg-primary/5 shadow-elegant"
                      : "border-border hover:border-primary/30 bg-card"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    useCurrentLocation || isLocating ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground"
                  }`}>
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-heading font-semibold text-foreground">Usar mi ubicación actual</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {isLocating
                        ? "Detectando tu posición y buscando tu calle…"
                        : locationCoords
                          ? "Ubicación detectada correctamente"
                          : "Detectar automáticamente mi posición con GPS"}
                    </p>
                  </div>
                  {useCurrentLocation && !isLocating && <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />}
                </motion.button>

                {locationError && (
                  <p className="mb-4 text-sm text-destructive">{locationError}</p>
                )}

                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-4 text-xs text-muted-foreground font-medium">O ingresa una dirección</span>
                  </div>
                </div>

                <div className="relative mb-4">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setUseCurrentLocation(false);
                      setLocationCoords(null);
                      setLocationError(null);
                    }}
                    placeholder={DEMO_LOCATION_PLACEHOLDER}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* Popular locations */}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">Ubicaciones populares</span>
                  <div className="flex flex-wrap gap-2">
                    {DEMO_POPULAR_LOCATIONS.map((loc) => (
                      <button
                        key={loc}
                        onClick={() => {
                          setLocation(loc);
                          setUseCurrentLocation(false);
                          setLocationCoords(null);
                          setLocationError(null);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          location === loc
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-muted-foreground hover:border-primary/30 bg-card"
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Searching */}
            {step === "searching" && (
              <motion.div
                key="searching"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="relative flex h-full w-full items-center justify-center overflow-hidden"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_hsl(var(--primary)/0.10),_transparent_34%),radial-gradient(circle_at_bottom_right,_hsl(var(--accent)/0.28),_transparent_28%)]" />
                <div className="absolute left-[10%] top-[14%] h-20 w-20 rounded-full bg-primary/10 blur-3xl md:h-28 md:w-28" />
                <div className="absolute bottom-[12%] right-[8%] h-24 w-24 rounded-full bg-primary/10 blur-3xl md:h-36 md:w-36" />

                <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center justify-center text-center">
                  <span className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Paso 5 de 5</span>
                  <h2 className="mt-3 max-w-xl font-heading text-2xl font-bold leading-tight text-foreground md:text-4xl">
                    Encontrando al profesional perfecto para ti
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
                    Estamos cruzando tu urgencia, zona y tipo de problema para mostrarte las mejores opciones primero.
                  </p>

                  <div className="relative mx-auto mt-7 flex h-24 w-24 items-center justify-center md:h-28 md:w-28">
                    <motion.div
                      className="absolute inset-0 rounded-full border border-primary/20"
                      animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.18, 0.45] }}
                      transition={{ duration: 2.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="absolute inset-4 rounded-full border border-primary/30"
                      animate={{ scale: [1, 0.92, 1], opacity: [0.4, 0.9, 0.4] }}
                      transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg md:h-16 md:w-16"
                      animate={{ y: [0, -4, 0], rotate: [0, 6, 0, -6, 0] }}
                      transition={{ duration: 2.4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    >
                      {category ? <category.icon className="h-7 w-7 md:h-8 md:w-8" /> : <Sparkles className="h-7 w-7 md:h-8 md:w-8" />}
                    </motion.div>
                  </div>

                  <div className="mt-7 flex w-full max-w-xl flex-col gap-2.5 text-left">
                    {searchStages.map((stage, index) => {
                      const isCompleted = index < activeSearchStage;
                      const isActive = index === activeSearchStage;
                      return (
                        <motion.div
                          key={stage.label}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{
                            opacity: isCompleted || isActive ? 1 : 0.5,
                            y: 0,
                            borderColor: isActive ? "hsl(var(--primary) / 0.35)" : "transparent",
                          }}
                          className="rounded-2xl border bg-background/72 px-3.5 py-3 backdrop-blur-md"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                              isCompleted ? "bg-primary text-primary-foreground" : isActive ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                            }`}>
                              <stage.icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-tight text-foreground">{stage.label}</p>
                              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{stage.detail}</p>
                            </div>
                            {isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                            ) : isActive ? (
                              <motion.div
                                className="h-2.5 w-2.5 rounded-full bg-primary"
                                animate={{ scale: [1, 1.5, 1], opacity: [0.45, 1, 0.45] }}
                                transition={{ duration: 1.1, repeat: Number.POSITIVE_INFINITY }}
                              />
                            ) : null}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
                    <Badge variant="secondary" className="text-xs">{selectedCategory}</Badge>
                    {urgencyData && <Badge variant="secondary" className="text-xs">{urgencyData.label}</Badge>}
                    <Badge variant="secondary" className="text-xs">{searchLocation}</Badge>
                    {selectedProblems.slice(0, 2).map((problem) => (
                      <Badge key={problem} variant="secondary" className="text-xs">{problem}</Badge>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer with CTA */}
      {step !== "searching" && (
        <div className="border-t border-border bg-card p-4 md:px-6 shrink-0">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
            {/* Step indicator */}
            <div className="hidden sm:flex items-center gap-1.5">
              {stepOrder.map((s, i) => (
                <div
                  key={s}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i <= currentStepIdx ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto w-full sm:w-auto">
              {step !== "category" && (
                <Button variant="outline" onClick={goBack} className="gap-1.5 flex-1 sm:flex-none">
                  <ArrowLeft className="w-4 h-4" /> Atrás
                </Button>
              )}
              <Button
                onClick={goNext}
                disabled={!canProceed()}
                className="gap-2 flex-1 sm:flex-none h-11"
              >
                Continuar
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SearchWizard;
