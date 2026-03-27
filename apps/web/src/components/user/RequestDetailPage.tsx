import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, MapPin, Clock, DollarSign, Camera, Star, Shield,
  AlertTriangle, Users, UserCheck, CheckCircle2, X, MessageCircle,
  Phone, Navigation, Truck, Calendar, FileText, ChevronRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  useServiceRequestsStore,
  type ServiceRequest,
  type RequestStatus,
} from "@/stores/serviceRequestsStore";
import ProfessionalMapView from "@/components/ProfessionalMapView";
import { formatCurrencyEUR } from "@/lib/utils";
import { normalizeCategoryLabel } from "@/lib/marketplace";

const statusConfig: Record<RequestStatus, { label: string; color: string; icon: React.ElementType; step: number }> = {
  activa: { label: "Activa — Buscando profesionales", color: "bg-primary/10 text-primary border-primary/20", icon: Users, step: 1 },
  con_postulantes: { label: "Profesionales interesados", color: "bg-warning/10 text-warning border-warning/20", icon: Users, step: 2 },
  asignada: { label: "Profesional asignado", color: "bg-success/10 text-success border-success/20", icon: UserCheck, step: 3 },
  completada: { label: "Trabajo completado", color: "bg-muted text-muted-foreground border-border", icon: CheckCircle2, step: 4 },
  cancelada: { label: "Cancelada", color: "bg-destructive/10 text-destructive border-destructive/20", icon: X, step: 0 },
};

const urgencyConfig: Record<string, { label: string; color: string }> = {
  urgent: { label: "Urgente", color: "bg-destructive/10 text-destructive" },
  soon: { label: "Próximos días", color: "bg-warning/10 text-warning" },
  flexible: { label: "Flexible", color: "bg-primary/10 text-primary" },
};

const statusSteps = [
  { label: "Publicada", icon: FileText },
  { label: "Con interesados", icon: Users },
  { label: "Asignada", icon: UserCheck },
  { label: "Completada", icon: CheckCircle2 },
];

interface RequestDetailPageProps {
  requestId: string;
  onBack: () => void;
  onChat: () => void;
}

const RequestDetailPage = ({ requestId, onBack, onChat }: RequestDetailPageProps) => {
  const { requests, assignProfessional, cancelRequest, completeRequest } = useServiceRequestsStore();
  const request = requests.find((r) => r.id === requestId);

  // Simulated tracking state
  const [trackingActive, setTrackingActive] = useState(false);
  const [proEta, setProEta] = useState(12);
  const [proPosition, setProPosition] = useState<[number, number] | null>(null);

  // Simulate professional movement when assigned and tracking
  useEffect(() => {
    if (request?.status !== "asignada" || !trackingActive) return;
    
    // Simulate professional approaching
    const interval = setInterval(() => {
      setProEta((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast.success("¡El profesional ha llegado!");
          return 0;
        }
        return prev - 1;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [request?.status, trackingActive]);

  if (!request) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="font-medium">Solicitud no encontrada</p>
        <Button variant="outline" className="mt-4" onClick={onBack}>Volver</Button>
      </div>
    );
  }

  const st = statusConfig[request.status];
  const StatusIcon = st.icon;
  const currentStep = st.step;
  const urgency = urgencyConfig[request.urgency];

  const timeAgo = (date: Date) => {
    const mins = Math.floor((Date.now() - date.getTime()) / 60000);
    if (mins < 60) return `Hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${Math.floor(hours / 24)}d`;
  };

  const handleAssign = (proId: string) => {
    assignProfessional(request.id, proId);
    toast.success("Profesional asignado correctamente");
  };

  const handleStartTracking = () => {
    setTrackingActive(true);
    setProEta(12);
    toast.info("Seguimiento activado — verás al profesional en el mapa");
  };

  // Mock professional data for map
  const mockProForMap = request.assignedProfessional ? {
    id: 99,
    name: request.assignedProfessional.name,
    specialty: request.category,
    rating: 4.8,
    reviews: 42,
    rate: 65,
    distance: "1.2 km",
    available: `${proEta} min`,
    verified: true,
    avatar: request.assignedProfessional.initials,
    lat: 40.722,
    lng: -73.998,
  } : null;

  const userLocation: [number, number] = [40.72, -74.00];

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-bold text-lg md:text-xl text-foreground truncate">
              {request.title}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge className={`text-[10px] ${st.color}`}>{st.label}</Badge>
              <span className="text-xs text-muted-foreground">{request.id}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress stepper — only for non-cancelled */}
      {request.status !== "cancelada" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card>
            <CardContent className="p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                {statusSteps.map((step, i) => {
                  const StepIcon = step.icon;
                  const isActive = i + 1 === currentStep;
                  const isDone = i + 1 < currentStep;
                  return (
                    <div key={step.label} className="flex flex-col items-center flex-1 relative">
                      {i > 0 && (
                        <div className={`absolute top-4 right-1/2 w-full h-0.5 -translate-y-1/2 ${isDone || isActive ? "bg-primary" : "bg-border"}`} />
                      )}
                      <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isDone ? "bg-primary text-primary-foreground" :
                        isActive ? "bg-primary text-primary-foreground ring-4 ring-primary/20" :
                        "bg-secondary text-muted-foreground"
                      }`}>
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                      </div>
                      <span className={`text-[10px] mt-1.5 text-center font-medium ${isActive ? "text-primary" : isDone ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Progress value={(currentStep / 4) * 100} className="h-1.5" />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Map tracking — only for assigned status */}
      {request.status === "asignada" && request.assignedProfessional && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {trackingActive ? (
                <>
                  <div className="h-[280px] md:h-[350px] relative">
                    <ProfessionalMapView
                      professionals={mockProForMap ? [mockProForMap] : []}
                      selectedPro={mockProForMap}
                      onSelectPro={() => {}}
                      userLocation={userLocation}
                      onLocateUser={() => {}}
                      trackingPro={mockProForMap}
                    />
                    {/* ETA overlay */}
                    <div className="absolute top-3 left-3 right-3 z-10">
                      <div className="bg-card/95 backdrop-blur-md rounded-xl border border-border p-3 shadow-sm flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                          <Truck className="w-5 h-5 text-success" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-foreground">
                            {request.assignedProfessional.name} en camino
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {proEta > 0 ? `Llega en ~${proEta} minutos` : "¡Ha llegado!"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-heading font-bold text-primary">{proEta}'</p>
                          <p className="text-[10px] text-muted-foreground">ETA</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 border-t border-border flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs" onClick={onChat}>
                      <MessageCircle className="w-3.5 h-3.5" /> Enviar mensaje
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs">
                      <Phone className="w-3.5 h-3.5" /> Llamar
                    </Button>
                  </div>
                </>
              ) : (
                <div className="p-5 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                    <Navigation className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-foreground">Seguí al profesional en tiempo real</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Activá el seguimiento para ver a {request.assignedProfessional.name} en el mapa mientras va en camino
                    </p>
                  </div>
                  <Button onClick={handleStartTracking} className="gap-2">
                    <Truck className="w-4 h-4" /> Activar seguimiento
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Request details */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card>
          <CardContent className="p-4 md:p-5 space-y-4">
            <h3 className="font-heading font-semibold text-foreground text-sm">Detalles de la solicitud</h3>

            <p className="text-sm text-muted-foreground leading-relaxed">{request.description}</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <MapPin className="w-3.5 h-3.5" /> Ubicación
                </div>
                <p className="text-sm font-medium text-foreground">{request.location}</p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Urgencia
                </div>
                <Badge className={`text-[10px] ${urgency.color}`}>{urgency.label}</Badge>
              </div>
              {request.budget && (
                <div className="p-3 rounded-xl bg-secondary/50">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <DollarSign className="w-3.5 h-3.5" /> Presupuesto
                  </div>
                  <p className="text-sm font-medium text-foreground">{formatCurrencyEUR(request.budget.min)} — {formatCurrencyEUR(request.budget.max)}</p>
                </div>
              )}
              {request.availability && (
                <div className="p-3 rounded-xl bg-secondary/50">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <Calendar className="w-3.5 h-3.5" /> Disponibilidad
                  </div>
                  <p className="text-sm font-medium text-foreground">{request.availability}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
              <Clock className="w-3.5 h-3.5" />
              Publicada {timeAgo(request.createdAt)}
              {request.photos.length > 0 && (
                <span className="flex items-center gap-1 ml-2">
                  <Camera className="w-3.5 h-3.5" /> {request.photos.length} foto{request.photos.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Assigned professional card */}
      {request.assignedProfessional && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-success/20">
            <CardContent className="p-4 md:p-5">
              <h3 className="font-heading font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-success" /> Profesional asignado
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <span className="text-success font-heading font-bold">{request.assignedProfessional.initials}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    {request.assignedProfessional.name}
                    <Shield className="w-3.5 h-3.5 text-success" />
                  </p>
                  <p className="text-xs text-muted-foreground">{normalizeCategoryLabel(request.category) ?? request.category}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="outline" className="text-xs h-8 gap-1" onClick={onChat}>
                    <MessageCircle className="w-3.5 h-3.5" /> Chat
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-8 gap-1">
                    <Phone className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {request.status === "asignada" && (
                <div className="mt-3 pt-3 border-t border-border flex gap-2">
                  <Button size="sm" className="flex-1 text-xs gap-1.5 bg-success hover:bg-success/90 text-success-foreground" onClick={() => {
                    completeRequest(request.id);
                    toast.success("¡Servicio marcado como completado!");
                  }}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Marcar como completado
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Interested professionals */}
      {request.interestedProfessionals.length > 0 && request.status !== "completada" && request.status !== "cancelada" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card>
            <CardContent className="p-4 md:p-5">
              <h3 className="font-heading font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Profesionales interesados ({request.interestedProfessionals.length})
              </h3>
              <div className="space-y-2.5">
                {request.interestedProfessionals.map((pro) => (
                  <div key={pro.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/40 border border-border/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{pro.initials}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{pro.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5">
                            <Star className="w-3 h-3 text-warning fill-warning" /> {pro.rating}
                          </span>
                          <span>{pro.specialty}</span>
                          <span>{timeAgo(pro.contactedAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" className="text-xs h-8 gap-1" onClick={onChat}>
                        <MessageCircle className="w-3.5 h-3.5" />
                      </Button>
                      {request.status !== "asignada" && (
                        <Button size="sm" className="text-xs h-8" onClick={() => handleAssign(pro.id)}>
                          Asignar
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Completed summary */}
      {request.status === "completada" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border">
            <CardContent className="p-5 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">Trabajo completado</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {request.assignedProfessional?.name} completó este servicio
                </p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <Star className="w-3.5 h-3.5" /> Dejar reseña
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5" /> Ver factura
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Cancelled info */}
      {request.status === "cancelada" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-destructive/20">
            <CardContent className="p-5 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                <X className="w-7 h-7 text-destructive" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">Solicitud cancelada</p>
                <p className="text-sm text-muted-foreground mt-1">Esta solicitud fue cancelada y ya no está activa</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Action buttons */}
      {(request.status === "activa" || request.status === "con_postulantes") && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 gap-1.5 text-destructive hover:bg-destructive/10 border-destructive/20"
              onClick={() => {
                cancelRequest(request.id);
                toast.info("Solicitud cancelada");
              }}
            >
              <X className="w-4 h-4" /> Cancelar solicitud
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default RequestDetailPage;
