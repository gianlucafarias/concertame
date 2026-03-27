import { useState } from "react";
import { Search, FileText, RotateCcw, MapPin, Clock, Star, MessageSquare, ChevronRight, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { ReviewCard } from "@/components/ReviewCard";
import { formatCurrencyEUR } from "@/lib/utils";

type ServiceStatus = "completado" | "en_curso" | "cancelado";

interface Service {
  id: string;
  professional: string;
  initials: string;
  specialty: string;
  date: string;
  amount: number;
  status: ServiceStatus;
  rating?: number;
  location: string;
  needsReview?: boolean;
}

const services: Service[] = [
  { id: "SV-4821", professional: "Juan Pérez", initials: "JP", specialty: "Reparación de fontanería", date: "15 oct 2023 · 10:30", amount: 85, status: "completado", rating: 5, location: "Carrer de València 214, Barcelona" },
  { id: "SV-4820", professional: "Marta Sánchez", initials: "MS", specialty: "Instalación eléctrica", date: "2 oct 2023 · 15:45", amount: 120, status: "completado", rating: 4, location: "Passeig de Sant Joan 45, Barcelona" },
  { id: "SV-4819", professional: "Roberto Gómez", initials: "RG", specialty: "Mantenimiento de aire acondicionado", date: "28 sep 2023 · 09:00", amount: 45, status: "completado", rating: 5, location: "Plaça d'Espanya 8, Barcelona" },
  { id: "SV-4825", professional: "Carlos Méndez", initials: "CM", specialty: "Mantenimiento de climatización", date: "Hoy · 11:30", amount: 170, status: "completado", location: "Carrer d'Aragó 214, Barcelona", needsReview: true },
  { id: "SV-4826", professional: "Ana García", initials: "AG", specialty: "Inspección eléctrica", date: "Mañana · 14:30", amount: 75, status: "en_curso", location: "Carrer de Sants 88, Barcelona" },
  { id: "SV-4810", professional: "Luis Rodríguez", initials: "LR", specialty: "Reparación de calefacción", date: "20 sep 2023 · 16:00", amount: 95, status: "cancelado", location: "Carrer del Sol 22, Barcelona" },
];

const tabs: { key: ServiceStatus | "todos"; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "completado", label: "Completados" },
  { key: "en_curso", label: "En Curso" },
  { key: "cancelado", label: "Cancelados" },
];

interface UserServicesPageProps {
  onOpenDetail?: (service: Service) => void;
}

const UserServicesPage = ({ onOpenDetail }: UserServicesPageProps) => {
  const [activeTab, setActiveTab] = useState<ServiceStatus | "todos">("todos");
  const [search, setSearch] = useState("");
  const [reviewingService, setReviewingService] = useState<Service | null>(null);
  const [servicesList, setServicesList] = useState(services);

  const filtered = servicesList.filter((s) => {
    const matchesTab = activeTab === "todos" || s.status === activeTab;
    const matchesSearch = s.professional.toLowerCase().includes(search.toLowerCase()) || s.specialty.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const pendingReviews = servicesList.filter((s) => s.needsReview);

  const handleReviewSubmit = (review: { criteria: { id: string; rating: number }[]; comment: string; overall: number }) => {
    if (!reviewingService) return;
    setServicesList((prev) =>
      prev.map((s) =>
        s.id === reviewingService.id ? { ...s, needsReview: false, rating: Math.round(review.overall) } : s
      )
    );
    setReviewingService(null);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Review modal overlay */}
      <AnimatePresence>
        {reviewingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
            onClick={() => setReviewingService(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <ReviewCard
                targetName={reviewingService.professional}
                targetInitials={reviewingService.initials}
                reviewType="professional"
                serviceTitle={reviewingService.specialty}
                onSubmit={handleReviewSubmit}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending reviews banner */}
      {pendingReviews.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-warning/30 bg-warning/[0.03]">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {pendingReviews.length === 1 ? "Tienes 1 reseña pendiente" : `Tienes ${pendingReviews.length} reseñas pendientes`}
                    </p>
                    <p className="text-xs text-muted-foreground">Tu opinión ayuda a otros usuarios a elegir mejor</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="gap-1.5 w-full sm:w-auto"
                  onClick={() => setReviewingService(pendingReviews[0])}
                >
                  <Star className="w-3.5 h-3.5" /> Calificar ahora
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar profesional o servicio..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 md:px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
              activeTab === tab.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <motion.div layoutId="user-services-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
        <div className="ml-auto flex items-center text-sm text-muted-foreground pr-2 whitespace-nowrap">
          {filtered.length} servicio{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((service) => (
            <motion.div key={service.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <Card className="card-hover overflow-hidden">
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start gap-3 md:gap-4">
                    {/* Avatar */}
                    <div className="w-12 md:w-14 h-12 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-primary font-heading font-bold text-base md:text-lg">{service.initials}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="font-heading font-semibold text-foreground text-sm md:text-base truncate">{service.professional}</h4>
                        <Badge className={`shrink-0 text-[10px] md:text-xs ${
                          service.status === "completado"
                            ? "bg-success/10 text-success border-success/20"
                            : service.status === "en_curso"
                            ? "bg-primary/10 text-primary border-primary/20"
                            : "bg-destructive/10 text-destructive border-destructive/20"
                        }`}>
                          {service.status === "completado" ? "COMPLETADO" : service.status === "en_curso" ? "EN CURSO" : "CANCELADO"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{service.specialty}</p>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 shrink-0" /><span className="truncate">{service.date}</span></span>
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" /><span className="truncate">{service.location}</span></span>
                      </div>
                      {service.rating && (
                        <div className="flex items-center gap-0.5 mt-1.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < service.rating! ? "text-warning fill-warning" : "text-border"}`} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-4 pt-3 border-t border-border gap-2">
                    <span className="text-xl font-heading font-bold text-primary">{formatCurrencyEUR(service.amount)}</span>
                    <div className="flex gap-2 w-full sm:w-auto">
                      {onOpenDetail && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-1 sm:flex-none" onClick={() => onOpenDetail(service)}>
                          Ver detalle <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {service.status === "completado" && (
                        <>
                          {service.needsReview && (
                            <Button
                              size="sm"
                              className="gap-1.5 text-xs flex-1 sm:flex-none bg-warning hover:bg-warning/90 text-warning-foreground"
                              onClick={() => setReviewingService(service)}
                            >
                              <Star className="w-3.5 h-3.5" /> Calificar
                            </Button>
                          )}
                          {!service.needsReview && !onOpenDetail && (
                            <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-1 sm:flex-none">
                              <FileText className="w-3.5 h-3.5" /> Ver Factura
                            </Button>
                          )}
                        </>
                      )}
                      {service.status === "en_curso" && !onOpenDetail && (
                        <Button size="sm" className="gap-1.5 text-xs w-full sm:w-auto">
                          Ver Seguimiento
                        </Button>
                      )}
                      {service.status === "cancelado" && !onOpenDetail && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-xs w-full sm:w-auto">
                          <RotateCcw className="w-3.5 h-3.5" /> Reservar de nuevo
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <EmptyState
            icon={ClipboardList}
            title="Sin servicios"
            description={activeTab === "todos" ? "Aún no contrataste ningún servicio. ¡Buscá un profesional para empezar!" : "No hay servicios con este filtro."}
            actionLabel={activeTab === "todos" ? "Buscar profesionales" : undefined}
            onAction={activeTab === "todos" ? () => window.location.href = "/search" : undefined}
          />
        )}
      </div>
    </div>
  );
};

export default UserServicesPage;
