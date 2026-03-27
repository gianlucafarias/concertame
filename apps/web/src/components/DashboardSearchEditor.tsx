import { useEffect, useRef, type ElementType } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock3,
  Droplets,
  Flame,
  MapPin,
  Wrench,
  X,
  Zap,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SearchUrgency } from "@/lib/search-flow";
import { DEMO_LOCATION_PLACEHOLDER, DEMO_POPULAR_LOCATIONS } from "@/lib/marketplace";
import { cn } from "@/lib/utils";

interface DashboardSearchEditorProps {
  isLocating: boolean;
  isMobile?: boolean;
  location: string;
  locationError: string | null;
  onClose: () => void;
  onLocationChange: (value: string) => void;
  onRequestCurrentLocation: () => void;
  onSearchAgain: () => void;
  onSelectCategory: (category: string) => void;
  onSelectPopularLocation: (value: string) => void;
  onSelectUrgency: (urgency: SearchUrgency) => void;
  onToggleProblem: (problem: string) => void;
  selectedCategory: string | null;
  selectedProblems: string[];
  selectedUrgency: SearchUrgency;
}

interface SearchCategoryOption {
  icon: ElementType;
  label: string;
  subProblems: Array<{
    icon: ElementType;
    label: string;
  }>;
}

const searchCategoryOptions: SearchCategoryOption[] = [
  {
    label: "Fontanería",
    icon: Wrench,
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
    label: "Electricidad",
    icon: Zap,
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
    label: "Climatización",
    icon: Wind,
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

const urgencyOptions: Array<{
  badge: string;
  description: string;
  icon: ElementType;
  key: SearchUrgency;
  label: string;
}> = [
  {
    key: "urgent",
    label: "Es urgente",
    description: "Priorizamos profesionales con respuesta inmediata.",
    icon: AlertTriangle,
    badge: "1-2 horas",
  },
  {
    key: "soon",
    label: "Próximas horas",
    description: "Mostramos disponibilidad de hoy o mañana temprano.",
    icon: Clock3,
    badge: "Hoy o mañana",
  },
  {
    key: "flexible",
    label: "Soy flexible",
    description: "Abrimos opciones con mejor precio y agenda.",
    icon: Calendar,
    badge: "Esta semana",
  },
];

const sectionShell =
  "rounded-[20px] border border-border/70 bg-background/95 p-3.5 shadow-[inset_0_1px_0_hsl(var(--background)/0.92)]";

const DashboardSearchEditor = ({
  isLocating,
  isMobile = false,
  location,
  locationError,
  onClose,
  onLocationChange,
  onRequestCurrentLocation,
  onSearchAgain,
  onSelectCategory,
  onSelectPopularLocation,
  onSelectUrgency,
  onToggleProblem,
  selectedCategory,
  selectedProblems,
  selectedUrgency,
}: DashboardSearchEditorProps) => {
  const detailSectionRef = useRef<HTMLElement | null>(null);
  const urgencySectionRef = useRef<HTMLElement | null>(null);
  const locationSectionRef = useRef<HTMLElement | null>(null);
  const previousCategoryRef = useRef<string | null>(selectedCategory);
  const previousProblemCountRef = useRef(selectedProblems.length);
  const previousUrgencyRef = useRef<SearchUrgency>(selectedUrgency);
  const selectedCategoryOption =
    searchCategoryOptions.find((option) => option.label === selectedCategory) ?? null;
  const showDetails = Boolean(selectedCategoryOption);
  const showUrgency = showDetails && selectedProblems.length > 0;
  const showLocation = showUrgency && Boolean(selectedUrgency);
  const canSearchAgain = Boolean(selectedCategory && selectedProblems.length > 0 && selectedUrgency && location.trim());
  const selectedProblemPreview =
    selectedProblems.length === 0
      ? "Elige una incidencia"
      : selectedProblems.length === 1
        ? selectedProblems[0]
        : `${selectedProblems[0]} +${selectedProblems.length - 1}`;

  const selectedUrgencyLabel =
    urgencyOptions.find((option) => option.key === selectedUrgency)?.label ?? "Define prioridad";
  const completionCount = [
    Boolean(selectedCategory),
    selectedProblems.length > 0,
    Boolean(selectedUrgency),
    Boolean(location.trim()),
  ].filter(Boolean).length;
  const summaryLabel = !selectedCategory
    ? "Elige el servicio para empezar."
    : selectedProblems.length === 0
      ? "Selecciona la incidencia principal."
      : !selectedUrgency
        ? "Marca la prioridad para seguir."
        : !location.trim()
          ? "Añade una zona de Barcelona."
          : `${selectedCategory} · ${selectedProblemPreview} · ${selectedUrgencyLabel} · ${location.trim()}`;

  useEffect(() => {
    if (selectedCategory && previousCategoryRef.current !== selectedCategory) {
      window.requestAnimationFrame(() => {
        detailSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
    previousCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedProblems.length > 0 && previousProblemCountRef.current === 0) {
      window.requestAnimationFrame(() => {
        urgencySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
    previousProblemCountRef.current = selectedProblems.length;
  }, [selectedProblems.length]);

  useEffect(() => {
    if (selectedUrgency && previousUrgencyRef.current !== selectedUrgency) {
      window.requestAnimationFrame(() => {
        locationSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
    previousUrgencyRef.current = selectedUrgency;
  }, [selectedUrgency]);

  return (
    <motion.div
      initial={{ opacity: 0, y: isMobile ? -12 : -18, scale: isMobile ? 1 : 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.985 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={cn(
        "overflow-hidden border border-border/70",
        isMobile
          ? "max-h-[78vh] rounded-[30px] bg-card/96 shadow-[0_28px_90px_-40px_hsl(var(--foreground)/0.28)] backdrop-blur-xl"
          : "max-h-[74vh] rounded-[20px] bg-background shadow-[0_18px_40px_-32px_hsl(var(--foreground)/0.22)]",
      )}
    >
      <div className={cn("overflow-y-auto overscroll-contain", isMobile ? "p-3" : "p-3.5")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-primary/20 bg-primary/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                Refinar búsqueda
              </span>
              <span className="rounded-full border border-border bg-background/90 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {completionCount}/4 listo
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Selecciona servicio, incidencia, prioridad y zona.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-2xl border border-border bg-background/85 p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Cerrar editor de búsqueda"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <section className={sectionShell}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  1. Servicio
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  Elige la categoría principal.
                </p>
              </div>
              {selectedCategory ? (
                <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {selectedCategory}
                </span>
              ) : null}
            </div>

            <div className="mt-3 space-y-2">
              {searchCategoryOptions.map((option) => {
                const isSelected = option.label === selectedCategory;
                return (
                  <button
                    key={option.label}
                    onClick={() => onSelectCategory(option.label)}
                    className={cn(
                      "w-full rounded-[18px] border px-3 py-3 text-left transition-all",
                      isSelected
                        ? "border-primary bg-primary/[0.08] shadow-[0_10px_24px_-20px_hsl(var(--primary))]"
                        : "border-border bg-card hover:border-primary/30 hover:bg-accent/40",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                          isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                        )}
                      >
                        <option.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{option.label}</p>
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {option.subProblems.length} opciones
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {option.subProblems.slice(0, 2).map((problem) => problem.label).join(" · ")}
                        </p>
                      </div>
                      {isSelected ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {showDetails ? (
            <section ref={detailSectionRef} className={sectionShell}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    2. Incidencia
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    Marca lo que más se parezca al problema.
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  {selectedProblemPreview}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {selectedCategoryOption.subProblems.map((problem) => {
                  const isSelected = selectedProblems.includes(problem.label);
                  return (
                    <button
                      key={problem.label}
                      onClick={() => onToggleProblem(problem.label)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[18px] border px-3 py-3 text-left transition-all",
                        isSelected
                          ? "border-primary bg-primary/[0.08]"
                          : "border-border bg-card hover:border-primary/30 hover:bg-accent/40",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
                          isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                        )}
                      >
                        <problem.icon className="h-4 w-4" />
                      </div>
                      <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{problem.label}</span>
                      {isSelected ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {showUrgency ? (
            <section ref={urgencySectionRef} className={sectionShell}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    3. Prioridad
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    Elegimos a quién mostrar primero.
                  </p>
                </div>
                {selectedUrgency ? (
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    {selectedUrgencyLabel}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 space-y-2">
                {urgencyOptions.map((option) => {
                  const isSelected = option.key === selectedUrgency;
                  return (
                    <button
                      key={option.key}
                      onClick={() => onSelectUrgency(option.key)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[18px] border px-3 py-3 text-left transition-all",
                        isSelected
                          ? "border-primary bg-primary/[0.08]"
                          : "border-border bg-card hover:border-primary/30 hover:bg-accent/40",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
                          isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                        )}
                      >
                        <option.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{option.label}</p>
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {option.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{option.description}</p>
                      </div>
                      {isSelected ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {showLocation ? (
            <section ref={locationSectionRef} className={sectionShell}>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  4. Ubicación
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  Define la zona para ordenar mejor la oferta.
                </p>
              </div>

              <button
                onClick={onRequestCurrentLocation}
                className={cn(
                  "mt-3 flex w-full items-center gap-3 rounded-[18px] border px-3 py-3 text-left transition-all",
                  isLocating
                    ? "border-primary bg-primary/[0.08]"
                    : "border-border bg-card hover:border-primary/30 hover:bg-accent/40",
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
                    isLocating ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                  )}
                >
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">Usar ubicación actual</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {isLocating ? "Detectando tu calle…" : "Completa la dirección con tu posición."}
                  </p>
                </div>
              </button>

              {locationError ? (
                <p className="mt-3 text-xs text-destructive">{locationError}</p>
              ) : null}

              <div className="relative mt-3">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={location}
                  onChange={(event) => onLocationChange(event.target.value)}
                  placeholder={DEMO_LOCATION_PLACEHOLDER}
                  className="h-11 w-full rounded-[16px] border border-input bg-background pl-10 pr-4 text-sm text-foreground transition-shadow focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_POPULAR_LOCATIONS.map((option) => (
                  <button
                    key={option}
                    onClick={() => onSelectPopularLocation(option)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      option === location
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/30",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className="mt-3 rounded-[18px] border border-primary/15 bg-primary/[0.05] px-3.5 py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/80">
              Estado
            </p>
            <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground">
              {completionCount}/4
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-foreground">
            {summaryLabel}
          </p>
        </div>

        <div className="mt-3 border-t border-border/70 pt-3">
          <p className="text-xs leading-5 text-muted-foreground">
            {canSearchAgain
              ? "Listo para actualizar resultados."
              : "Completa los pasos visibles para relanzar la búsqueda."}
          </p>
          <div className={cn("mt-3 flex gap-2", isMobile ? "grid grid-cols-2" : "grid grid-cols-2")}>
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={onSearchAgain} disabled={!canSearchAgain}>
              Buscar de nuevo
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DashboardSearchEditor;
