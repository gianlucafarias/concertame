import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Megaphone, MapPin, Clock, DollarSign, Camera, AlertTriangle,
  ChevronRight, Search, Star, MessageCircle, Send, FileText, X, Calendar
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  useServiceRequestsStore,
  type ServiceRequest,
  type Urgency,
} from "@/stores/serviceRequestsStore";
import { formatCurrencyEUR } from "@/lib/utils";
import { normalizeCategoryLabel } from "@/lib/marketplace";

const urgencyConfig: Record<Urgency, { label: string; color: string }> = {
  urgent: { label: "Urgente", color: "bg-destructive/10 text-destructive border-destructive/20" },
  soon: { label: "Próximos días", color: "bg-warning/10 text-warning border-warning/20" },
  flexible: { label: "Flexible", color: "bg-success/10 text-success border-success/20" },
};

const categoryFilters = [
  { label: "Todas", value: "Todas" },
  { label: "Fontanería", value: "Plomería" },
  { label: "Electricidad", value: "Electricidad" },
  { label: "Climatización", value: "HVAC" },
];

const ServiceRequestsPage = () => {
  const { requests, addInterest } = useServiceRequestsStore();
  const availableRequests = requests.filter(
    (r) => r.status === "activa" || r.status === "con_postulantes"
  );

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [contactedIds, setContactedIds] = useState<Set<string>>(new Set());

  // Budget modal state
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetRequest, setBudgetRequest] = useState<ServiceRequest | null>(null);
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetMessage, setBudgetMessage] = useState("");
  const [budgetEstDays, setBudgetEstDays] = useState("");
  const [budgetIncludes, setBudgetIncludes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = availableRequests.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "Todas" || r.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const openBudgetModal = (request: ServiceRequest) => {
    setBudgetRequest(request);
    setBudgetAmount(request.budget ? String(request.budget.min) : "");
    setBudgetMessage("");
    setBudgetEstDays("");
    setBudgetIncludes("");
    setBudgetModalOpen(true);
  };

  const handleSendBudget = () => {
    if (!budgetRequest) return;
    const amount = Number(budgetAmount);
    if (!amount || amount <= 0) {
      toast.error("Ingresá un monto válido");
      return;
    }
    if (!budgetMessage.trim()) {
      toast.error("Agregá un mensaje para el cliente");
      return;
    }

    setSubmitting(true);
    // Simulate send
    setTimeout(() => {
      addInterest(budgetRequest.id, {
        id: "current-pro",
        name: "Tech Portal",
        initials: "TP",
        rating: 4.9,
        specialty: budgetRequest.category,
      });
      setContactedIds((prev) => new Set(prev).add(budgetRequest.id));
      setBudgetModalOpen(false);
      setSubmitting(false);
      toast.success("Presupuesto enviado", {
          description: `El cliente de "${budgetRequest.title}" recibirá tu propuesta de ${formatCurrencyEUR(amount)}.`,
      });
    }, 800);
  };

  const timeAgo = (date: Date) => {
    const mins = Math.floor((Date.now() - date.getTime()) / 60000);
    if (mins < 60) return `Hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${Math.floor(hours / 24)}d`;
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg md:text-xl text-foreground flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" />
            Solicitudes de Clientes
          </h2>
          <p className="text-sm text-muted-foreground">{filtered.length} solicitudes disponibles</p>
        </div>
        <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
          {availableRequests.filter((r) => r.urgency === "urgent").length} urgentes
        </Badge>
      </div>

      {/* Search + filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar solicitudes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categoryFilters.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                categoryFilter === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:bg-accent"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Request cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((request) => {
            const urg = urgencyConfig[request.urgency];
            const isExpanded = expandedId === request.id;
            const alreadyContacted =
              contactedIds.has(request.id) ||
              request.interestedProfessionals.some((p) => p.id === "current-pro");

            return (
              <motion.div
                key={request.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
              >
                <Card className={`card-hover overflow-hidden transition-all ${request.urgency === "urgent" ? "border-destructive/30" : ""}`}>
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start gap-3 md:gap-4">
                      <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Megaphone className="w-5 h-5 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">{request.title}</h3>
                          <Badge className={`shrink-0 text-[10px] ${urg.color}`}>{urg.label}</Badge>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mb-2">
                          <Badge variant="outline" className="text-[10px]">{normalizeCategoryLabel(request.category) ?? request.category}</Badge>
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{request.location}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(request.createdAt)}</span>
                        </div>

                        <p className={`text-sm text-muted-foreground ${isExpanded ? "" : "line-clamp-2"}`}>
                          {request.description}
                        </p>

                        {/* Budget hint */}
                        {request.budget && (
                          <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-foreground">
                            <DollarSign className="w-3.5 h-3.5 text-primary" />
                            Presupuesto del cliente: {formatCurrencyEUR(request.budget.min)} — {formatCurrencyEUR(request.budget.max)}
                          </div>
                        )}

                        {/* Expanded details */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 pt-3 border-t border-border space-y-2">
                                <div className="flex items-center gap-4 flex-wrap text-xs">
                                  {request.photos.length > 0 && (
                                    <span className="flex items-center gap-1 text-foreground font-medium">
                                      <Camera className="w-3.5 h-3.5 text-primary" />
                                      {request.photos.length} foto{request.photos.length > 1 ? "s" : ""}
                                    </span>
                                  )}
                                  {request.availability && (
                                    <span className="flex items-center gap-1 text-foreground font-medium">
                                      <Clock className="w-3.5 h-3.5 text-primary" />
                                      {request.availability}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1 text-foreground font-medium">
                                    <AlertTriangle className="w-3.5 h-3.5 text-primary" />
                                    {urgencyConfig[request.urgency].label}
                                  </span>
                                </div>
                                {request.interestedProfessionals.length > 0 && (
                                  <p className="text-xs text-muted-foreground">
                                    {request.interestedProfessionals.length} profesional{request.interestedProfessionals.length > 1 ? "es" : ""} ya enviaron presupuesto
                                  </p>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-3">
                          <Button
                            size="sm"
                            className="gap-1.5 text-xs"
                            disabled={alreadyContacted}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!alreadyContacted) openBudgetModal(request);
                            }}
                          >
                            {alreadyContacted ? (
                              <><FileText className="w-3.5 h-3.5" /> Presupuesto enviado</>
                            ) : (
                              <><Send className="w-3.5 h-3.5" /> Enviar presupuesto</>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 text-xs"
                            onClick={() => setExpandedId(isExpanded ? null : request.id)}
                          >
                            {isExpanded ? "Menos" : "Ver más"}
                            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No hay solicitudes que coincidan</p>
          <p className="text-sm mt-1">Probá ajustando los filtros</p>
        </div>
      )}

      {/* Budget Modal */}
      <Dialog open={budgetModalOpen} onOpenChange={setBudgetModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-heading">
              <Send className="w-5 h-5 text-primary" />
              Enviar presupuesto
            </DialogTitle>
            <DialogDescription>
              {budgetRequest && (
                <span>Para: <strong className="text-foreground">{budgetRequest.title}</strong></span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Client budget reference */}
            {budgetRequest?.budget && (
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-xs text-muted-foreground mb-0.5">Presupuesto del cliente</p>
                <p className="text-sm font-semibold text-primary">
                  ${budgetRequest.budget.min} — ${budgetRequest.budget.max}
                </p>
              </div>
            )}

            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Monto del presupuesto *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Ej: 850"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  className="pl-9"
                  min={0}
                />
              </div>
            </div>

            {/* Estimated days */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Tiempo estimado</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Ej: 2-3 días"
                  value={budgetEstDays}
                  onChange={(e) => setBudgetEstDays(e.target.value)}
                  className="pl-9"
                  maxLength={50}
                />
              </div>
            </div>

            {/* What's included */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">¿Qué incluye?</label>
              <Textarea
                placeholder="Ej: Materiales, mano de obra, garantía de 6 meses..."
                value={budgetIncludes}
                onChange={(e) => setBudgetIncludes(e.target.value)}
                className="min-h-[60px] resize-none"
                maxLength={300}
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Mensaje al cliente *</label>
              <Textarea
                placeholder="Presentate y explicá por qué sos la mejor opción para este trabajo..."
                value={budgetMessage}
                onChange={(e) => setBudgetMessage(e.target.value)}
                className="min-h-[80px] resize-none"
                maxLength={500}
              />
              <p className="text-[10px] text-muted-foreground text-right">{budgetMessage.length}/500</p>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setBudgetModalOpen(false)} className="w-full sm:w-auto">
              Cancelar
            </Button>
            <Button onClick={handleSendBudget} disabled={submitting} className="w-full sm:w-auto gap-1.5">
              {submitting ? (
                <span className="flex items-center gap-2">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                  Enviando...
                </span>
              ) : (
                <><Send className="w-4 h-4" /> Enviar presupuesto</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceRequestsPage;
