import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  User,
  XCircle,
} from "lucide-react";

import ProfessionalDemandMapView, { type DemandZoneSummary } from "@/components/professional/ProfessionalDemandMapView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useIsMobile } from "@/hooks/use-mobile";
import { normalizeCategoryLabel } from "@/lib/marketplace";
import { formatCurrencyEUR } from "@/lib/utils";
import { useDirectRequestsStore, type DirectRequest } from "@/stores/directRequestsStore";
import { useServiceRequestsStore, type ServiceRequest, type Urgency } from "@/stores/serviceRequestsStore";

const demandZoneCatalog = {
  eixample: { label: "Eixample", center: [41.3927, 2.1631] as [number, number], radiusMeters: 720 },
  gracia: { label: "Gràcia", center: [41.4042, 2.1594] as [number, number], radiusMeters: 640 },
  santMarti: { label: "Sant Martí", center: [41.4124, 2.1851] as [number, number], radiusMeters: 780 },
  sants: { label: "Sants-Montjuïc", center: [41.3729, 2.1401] as [number, number], radiusMeters: 820 },
  lesCorts: { label: "Les Corts", center: [41.3888, 2.1328] as [number, number], radiusMeters: 680 },
  ciutatVella: { label: "Ciutat Vella", center: [41.3809, 2.1730] as [number, number], radiusMeters: 620 },
  barcelona: { label: "Barcelona centro", center: [41.3874, 2.1686] as [number, number], radiusMeters: 900 },
} as const;

type DemandZoneId = keyof typeof demandZoneCatalog;

const categoryFilters = ["Todas", "Fontanería", "Electricidad", "Climatización"] as const;
const urgencyFilters = ["Todas", "Urgente", "Próximos días", "Flexible"] as const;

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const resolveZoneId = (location: string): DemandZoneId => {
  const normalized = normalizeText(location);
  if (normalized.includes("gracia")) return "gracia";
  if (normalized.includes("eixample") || normalized.includes("sagrada") || normalized.includes("sant antoni")) return "eixample";
  if (normalized.includes("sant marti") || normalized.includes("poblenou") || normalized.includes("clot")) return "santMarti";
  if (normalized.includes("sants") || normalized.includes("montjuic")) return "sants";
  if (normalized.includes("les corts")) return "lesCorts";
  if (normalized.includes("ciutat vella") || normalized.includes("gotic") || normalized.includes("gòtic") || normalized.includes("raval")) return "ciutatVella";
  return "barcelona";
};

const urgencyLabelMap: Record<Urgency, string> = {
  urgent: "Urgente",
  soon: "Próximos días",
  flexible: "Flexible",
};

const urgencyBadgeStyles: Record<Urgency, string> = {
  urgent: "bg-destructive/10 text-destructive border-destructive/20",
  soon: "bg-warning/10 text-warning border-warning/20",
  flexible: "bg-success/10 text-success border-success/20",
};

const directRequestStatusStyles = {
  pendiente: { label: "Pendiente", color: "bg-warning/10 text-warning border-warning/20" },
  aceptada: { label: "Aceptada", color: "bg-success/10 text-success border-success/20" },
  rechazada: { label: "Rechazada", color: "bg-destructive/10 text-destructive border-destructive/20" },
} as const;

const timeAgo = (date: Date) => {
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return `Hace ${Math.floor(hours / 24)} d`;
};

interface DemandRequestViewModel {
  budgetLabel: string;
  categoryLabel: string;
  interestedCount: number;
  request: ServiceRequest;
  searchableText: string;
  zoneId: DemandZoneId;
  zoneLabel: string;
}

interface ProfessionalDemandDashboardProps {
  onOpenRequests: () => void;
}

const ProfessionalDemandDashboard = ({ onOpenRequests }: ProfessionalDemandDashboardProps) => {
  const { requests } = useServiceRequestsStore();
  const directRequests = useDirectRequestsStore((state) => state.requests);
  const acceptDirectRequest = useDirectRequestsStore((state) => state.acceptRequest);
  const rejectDirectRequest = useDirectRequestsStore((state) => state.rejectRequest);
  const isMobile = useIsMobile();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<(typeof categoryFilters)[number]>("Todas");
  const [selectedUrgency, setSelectedUrgency] = useState<(typeof urgencyFilters)[number]>("Todas");
  const [selectedZoneId, setSelectedZoneId] = useState<DemandZoneId | null>(null);
  const [dismissedOpenRequestIds, setDismissedOpenRequestIds] = useState<Set<string>>(new Set());
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const pendingDirectRequests = useMemo(
    () =>
      [...directRequests]
        .filter((request) => request.status === "pendiente")
        .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime()),
    [directRequests],
  );

  const activeRequests = useMemo(
    () =>
      requests.filter(
        (request) =>
          (request.status === "activa" || request.status === "con_postulantes") &&
          !dismissedOpenRequestIds.has(request.id),
      ),
    [dismissedOpenRequestIds, requests],
  );

  const demandRequests = useMemo<DemandRequestViewModel[]>(
    () =>
      activeRequests.map((request) => {
        const zoneId = resolveZoneId(request.location);
        const categoryLabel = normalizeCategoryLabel(request.category) ?? request.category;
        const budgetLabel = request.budget
          ? `${formatCurrencyEUR(request.budget.min)} - ${formatCurrencyEUR(request.budget.max)}`
          : "Presupuesto a definir";

        return {
          request,
          zoneId,
          zoneLabel: demandZoneCatalog[zoneId].label,
          categoryLabel,
          interestedCount: request.interestedProfessionals.length,
          budgetLabel,
          searchableText: normalizeText(
            [
              request.title,
              request.description,
              request.location,
              categoryLabel,
              demandZoneCatalog[zoneId].label,
              request.availability ?? "",
            ].join(" "),
          ),
        };
      }),
    [activeRequests],
  );

  const normalizedSearchQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const filteredRequests = useMemo(
    () =>
      demandRequests.filter((item) => {
        const categoryMatch = selectedCategory === "Todas" || item.categoryLabel === selectedCategory;
        const urgencyMatch = selectedUrgency === "Todas" || urgencyLabelMap[item.request.urgency] === selectedUrgency;
        const zoneMatch = !selectedZoneId || item.zoneId === selectedZoneId;
        const searchMatch = !normalizedSearchQuery || item.searchableText.includes(normalizedSearchQuery);

        return categoryMatch && urgencyMatch && zoneMatch && searchMatch;
      }),
    [demandRequests, normalizedSearchQuery, selectedCategory, selectedUrgency, selectedZoneId],
  );

  useEffect(() => {
    if (!selectedZoneId) return;
    if (filteredRequests.some((item) => item.zoneId === selectedZoneId)) return;
    const directStillVisible = pendingDirectRequests.some(
      (request) => resolveZoneId(request.customerArea) === selectedZoneId,
    );
    if (!directStillVisible) {
      setSelectedZoneId(null);
    }
  }, [filteredRequests, pendingDirectRequests, selectedZoneId]);

  const zoneSummaries = useMemo<DemandZoneSummary[]>(() => {
    const grouped = new Map<DemandZoneId, DemandRequestViewModel[]>();

    filteredRequests.forEach((item) => {
      const existing = grouped.get(item.zoneId) ?? [];
      grouped.set(item.zoneId, [...existing, item]);
    });

    return [...grouped.entries()]
      .map(([zoneId, items]) => {
        const breakdownMap = new Map<string, number>();
        items.forEach((item) => {
          breakdownMap.set(item.categoryLabel, (breakdownMap.get(item.categoryLabel) ?? 0) + 1);
        });

        const categoryBreakdown = [...breakdownMap.entries()]
          .map(([label, count]) => ({ label, count }))
          .sort((left, right) => right.count - left.count);

        return {
          id: zoneId,
          label: demandZoneCatalog[zoneId].label,
          center: demandZoneCatalog[zoneId].center,
          radiusMeters: demandZoneCatalog[zoneId].radiusMeters,
          requestCount: items.length,
          urgentCount: items.filter((item) => item.request.urgency === "urgent").length,
          dominantCategory: categoryBreakdown[0]?.label ?? "Fontanería",
          categoryBreakdown,
        };
      })
      .sort((left, right) => right.requestCount - left.requestCount);
  }, [filteredRequests]);

  const visibleRequests = useMemo(
    () =>
      [...filteredRequests].sort((left, right) => {
        const urgencyWeight = { urgent: 0, soon: 1, flexible: 2 };
        const urgencyDelta = urgencyWeight[left.request.urgency] - urgencyWeight[right.request.urgency];
        if (urgencyDelta !== 0) return urgencyDelta;
        return right.request.createdAt.getTime() - left.request.createdAt.getTime();
      }),
    [filteredRequests],
  );

  const selectedZoneLabel = selectedZoneId ? demandZoneCatalog[selectedZoneId].label : null;
  const queueCount = pendingDirectRequests.length + visibleRequests.length;

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("Todas");
    setSelectedUrgency("Todas");
    setSelectedZoneId(null);
  };

  const handleDismissOpenRequest = (requestId: string) => {
    setDismissedOpenRequestIds((previous) => {
      const next = new Set(previous);
      next.add(requestId);
      return next;
    });
  };

  const renderDirectRequestCard = (request: DirectRequest, compact = false) => {
    const statusConfig = directRequestStatusStyles[request.status];
    const zoneId = resolveZoneId(request.customerArea);

    return (
      <article key={request.id} className="rounded-2xl border border-primary/20 bg-card/95">
        <div className="space-y-4 px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-full bg-primary/10 text-primary">
                  Directa
                </Badge>
                <Badge className={`rounded-full text-[11px] ${statusConfig.color}`}>
                  {statusConfig.label}
                </Badge>
              </div>
              <h3 className="mt-2 font-heading text-base font-semibold text-foreground">
                {request.specialty} · {request.customerArea}
              </h3>
            </div>
            <span className="shrink-0 text-xs font-medium text-muted-foreground">
              {timeAgo(request.createdAt)}
            </span>
          </div>

          <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
            <p className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {request.customerName}
            </p>
            <p className="flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              {request.date} · {request.time}
            </p>
          </div>

          {request.description ? (
            <p className={`text-sm leading-6 text-muted-foreground ${compact ? "line-clamp-2" : ""}`}>
              {request.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9 rounded-xl text-xs"
              onClick={() => setSelectedZoneId(zoneId)}
            >
              Ver zona
            </Button>
            <Button
              size="sm"
              className="h-9 gap-1.5 rounded-xl text-xs"
              onClick={() => acceptDirectRequest(request.id)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Aceptar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-9 gap-1.5 rounded-xl text-xs"
              onClick={() => rejectDirectRequest(request.id)}
            >
              <XCircle className="h-3.5 w-3.5" />
              Rechazar
            </Button>
          </div>
        </div>
      </article>
    );
  };

  const renderOpenRequestCard = (item: DemandRequestViewModel, compact = false) => (
    <article
      key={item.request.id}
      className={`rounded-2xl border bg-card/95 transition-all ${
        selectedZoneId === item.zoneId
          ? "border-primary/30 shadow-[0_18px_42px_-34px_hsl(var(--primary)/0.55)]"
          : "border-border/70"
      }`}
    >
      <button
        type="button"
        onClick={() => setSelectedZoneId(item.zoneId)}
        className="w-full px-4 pb-4 pt-4 text-left"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="rounded-full text-[11px]">
                En zona
              </Badge>
              <Badge variant="outline" className="rounded-full text-[11px]">
                {item.categoryLabel}
              </Badge>
              <Badge className={`rounded-full text-[11px] ${urgencyBadgeStyles[item.request.urgency]}`}>
                {urgencyLabelMap[item.request.urgency]}
              </Badge>
            </div>
            <h3 className="mt-2 font-heading text-base font-semibold text-foreground">
              {item.request.title}
            </h3>
          </div>
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            {timeAgo(item.request.createdAt)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {item.zoneLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" />
            {item.request.availability ?? "Horario a coordinar"}
          </span>
        </div>

        <p className={`mt-3 text-sm leading-6 text-muted-foreground ${compact ? "line-clamp-2" : ""}`}>
          {item.request.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
            {item.budgetLabel}
          </span>
          {item.interestedCount > 0 ? (
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
              {item.interestedCount} interesados
            </span>
          ) : null}
        </div>
      </button>

      <div className="flex items-center gap-2 border-t border-border/70 px-4 py-3">
        <Button
          variant="outline"
          size="sm"
          className="h-9 rounded-xl text-xs"
          onClick={() => setSelectedZoneId(item.zoneId)}
        >
          Ver zona
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-9 rounded-xl text-xs"
          onClick={() => handleDismissOpenRequest(item.request.id)}
        >
          Omitir
        </Button>
        <Button
          size="sm"
          className="h-9 gap-1.5 rounded-xl text-xs"
          onClick={onOpenRequests}
        >
          Cotizar
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </article>
  );

  const renderCategoryFilters = () => (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {categoryFilters.map((category) => (
        <Button
          key={category}
          variant={selectedCategory === category ? "default" : "outline"}
          size="sm"
          className="rounded-full whitespace-nowrap"
          onClick={() => setSelectedCategory(category)}
        >
          {category}
        </Button>
      ))}
    </div>
  );

  const renderUrgencyFilters = () => (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {urgencyFilters.map((urgency) => (
        <Button
          key={urgency}
          variant={selectedUrgency === urgency ? "default" : "outline"}
          size="sm"
          className="rounded-full whitespace-nowrap"
          onClick={() => setSelectedUrgency(urgency)}
        >
          {urgency}
        </Button>
      ))}
    </div>
  );

  const renderQueue = (compact = false) => (
    <>
      {pendingDirectRequests.map((request) => renderDirectRequestCard(request, compact))}
      {visibleRequests.map((item) => renderOpenRequestCard(item, compact))}
      {queueCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/90 px-4 py-6 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">No hay solicitudes para mostrar</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Cambia filtros o limpia la búsqueda para recuperar la cola.
          </p>
        </div>
      ) : null}
    </>
  );

  return (
    <div className="h-[calc(100vh-7.5rem)] min-h-0 overflow-hidden bg-background md:h-full">
      {!isMobile ? (
        <div className="flex h-full overflow-hidden">
          <aside className="flex w-[400px] shrink-0 flex-col border-r border-border bg-card">
            <div className="space-y-4 border-b border-border px-4 py-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Servicio o zona..."
                  className="h-11 rounded-xl border-0 bg-secondary pl-10 shadow-none"
                />
              </div>

              {renderCategoryFilters()}
              {renderUrgencyFilters()}

              {selectedZoneLabel ? (
                <button
                  className="rounded-full border border-primary/20 bg-primary/[0.05] px-3 py-2 text-xs font-medium text-primary"
                  onClick={() => setSelectedZoneId(null)}
                >
                  {selectedZoneLabel} · limpiar zona
                </button>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Cola</p>
                <p className="text-xs text-muted-foreground">
                  {pendingDirectRequests.length} directas · {visibleRequests.length} en mapa
                </p>
              </div>
              <Button size="sm" variant="outline" className="gap-1.5 rounded-xl" onClick={onOpenRequests}>
                Bandeja
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4 pt-4">
              {renderQueue()}
            </div>
          </aside>

          <section className="relative min-h-0 flex-1 overflow-hidden bg-muted/20">
            <div className="absolute inset-0">
              <ProfessionalDemandMapView
                zones={zoneSummaries}
                selectedZoneId={selectedZoneId}
                onSelectZone={(zoneId) => setSelectedZoneId(zoneId as DemandZoneId | null)}
              />
            </div>

            <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-2xl border border-border/70 bg-card/92 px-4 py-3 shadow-lg backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Mapa</p>
            </div>

            <div className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-2xl border border-border/70 bg-card/92 px-4 py-3 shadow-lg backdrop-blur-md">
              <p className="text-sm font-semibold text-foreground">
                {selectedZoneLabel ? selectedZoneLabel : "Barcelona"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {queueCount} solicitudes en cola
              </p>
            </div>
          </section>
        </div>
      ) : (
        <div className="relative h-full overflow-hidden bg-background">
          <div className="absolute inset-0">
            <ProfessionalDemandMapView
              zones={zoneSummaries}
              selectedZoneId={selectedZoneId}
              onSelectZone={(zoneId) => setSelectedZoneId(zoneId as DemandZoneId | null)}
            />
          </div>

          <div className="absolute left-3 right-3 top-3 z-10 space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 rounded-2xl border border-border/70 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Servicio o zona..."
                  className="h-10 rounded-xl border-0 bg-secondary pl-10 shadow-none"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-[52px] w-[52px] rounded-2xl border-border/70 bg-card/95 shadow-lg backdrop-blur-md"
                onClick={() => setShowMobileFilters((previous) => !previous)}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </div>

            {showMobileFilters ? (
              <div className="rounded-2xl border border-border/70 bg-card/95 px-3 py-3 shadow-lg backdrop-blur-md">
                {renderCategoryFilters()}
                {renderUrgencyFilters()}
                {selectedZoneLabel ? (
                  <button
                    className="mt-2 rounded-full border border-primary/20 bg-primary/[0.05] px-3 py-2 text-xs font-medium text-primary"
                    onClick={() => setSelectedZoneId(null)}
                  >
                    {selectedZoneLabel} · limpiar zona
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-10 px-3">
            <div className="pointer-events-auto mx-auto flex w-full max-w-md flex-col gap-2">
              {queueCount > 0 || searchQuery || selectedCategory !== "Todas" || selectedUrgency !== "Todas" || selectedZoneLabel ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="rounded-full border border-border/70 bg-card/92 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-lg backdrop-blur-md">
                    {queueCount} en cola
                  </div>
                  {(searchQuery || selectedCategory !== "Todas" || selectedUrgency !== "Todas" || selectedZoneLabel) ? (
                    <button
                      className="rounded-full border border-border/70 bg-card/92 px-3 py-1.5 text-[11px] font-semibold text-primary shadow-lg backdrop-blur-md"
                      onClick={handleResetFilters}
                    >
                      Limpiar
                    </button>
                  ) : null}
                </div>
              ) : null}

              {queueCount > 0 ? (
                <div className="-mx-3 overflow-x-auto px-3 pb-1">
                  <div className="flex snap-x snap-mandatory gap-3 pr-3">
                    {pendingDirectRequests.map((request) => (
                      <div key={request.id} className="w-[84vw] max-w-sm shrink-0 snap-center">
                        {renderDirectRequestCard(request, true)}
                      </div>
                    ))}
                    {visibleRequests.map((item) => (
                      <div key={item.request.id} className="w-[84vw] max-w-sm shrink-0 snap-center">
                        {renderOpenRequestCard(item, true)}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {queueCount === 0 ? (
                <div className="rounded-3xl border border-dashed border-border/70 bg-card/92 px-4 py-5 text-center shadow-xl backdrop-blur-md">
                  <p className="font-heading text-sm font-semibold text-foreground">No hay solicitudes para mostrar</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Cambia filtros o limpia la búsqueda para recuperar la cola.
                  </p>
                </div>
              ) : null}

              {queueCount > 1 ? (
                <p className="px-1 text-[11px] text-white/90 drop-shadow-[0_1px_3px_rgba(15,23,42,0.65)]">
                  Después de responder, aparece la siguiente.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalDemandDashboard;
