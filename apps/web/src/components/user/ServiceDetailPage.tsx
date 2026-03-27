import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, MapPin, Clock, Star, Shield, MessageCircle, Phone,
  FileText, RotateCcw, CheckCircle2, XCircle, Truck, Navigation,
  DollarSign, Calendar, User, ChevronRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import ProfessionalMapView from "@/components/ProfessionalMapView";
import { formatCurrencyEUR } from "@/lib/utils";

type ServiceStatus = "completado" | "en_curso" | "cancelado";

interface ServiceData {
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

interface ServiceDetailPageProps {
  service: ServiceData;
  onBack: () => void;
  onChat: () => void;
  onReview: (service: ServiceData) => void;
}

const statusConfig: Record<ServiceStatus, { label: string; color: string; icon: React.ElementType; step: number }> = {
  en_curso: { label: "En curso", color: "bg-primary/10 text-primary border-primary/20", icon: Truck, step: 2 },
  completado: { label: "Completado", color: "bg-success/10 text-success border-success/20", icon: CheckCircle2, step: 3 },
  cancelado: { label: "Cancelado", color: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle, step: 0 },
};

const serviceSteps = [
  { label: "Solicitado", icon: FileText },
  { label: "En camino", icon: Truck },
  { label: "Completado", icon: CheckCircle2 },
];

const ServiceDetailPage = ({ service, onBack, onChat, onReview }: ServiceDetailPageProps) => {
  const st = statusConfig[service.status];
  const StatusIcon = st.icon;
  const currentStep = st.step;

  // Tracking simulation for en_curso
  const [trackingActive, setTrackingActive] = useState(false);
  const [proEta, setProEta] = useState(8);

  useEffect(() => {
    if (service.status !== "en_curso" || !trackingActive) return;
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
  }, [service.status, trackingActive]);

  const mockProForMap = {
    id: 99,
    name: service.professional,
    specialty: service.specialty,
    rating: service.rating || 4.8,
    reviews: 42,
    rate: service.amount,
    distance: "1.2 km",
    available: `${proEta} min`,
    verified: true,
    avatar: service.initials,
    lat: 41.3902,
    lng: 2.154,
  };

  const userLocation: [number, number] = [41.3874, 2.1686];

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-bold text-lg md:text-xl text-foreground truncate">
              {service.specialty}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge className={`text-[10px] ${st.color}`}>{st.label}</Badge>
              <span className="text-xs text-muted-foreground">{service.id}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress stepper — not for cancelled */}
      {service.status !== "cancelado" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card>
            <CardContent className="p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                {serviceSteps.map((step, i) => {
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
              <Progress value={(currentStep / 3) * 100} className="h-1.5" />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Map tracking — only for en_curso */}
      {service.status === "en_curso" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {trackingActive ? (
                <>
                  <div className="h-[280px] md:h-[350px] relative">
                    <ProfessionalMapView
                      professionals={[mockProForMap]}
                      selectedPro={mockProForMap}
                      onSelectPro={() => {}}
                      userLocation={userLocation}
                      onLocateUser={() => {}}
                      trackingPro={mockProForMap}
                    />
                    <div className="absolute top-3 left-3 right-3 z-10">
                      <div className="bg-card/95 backdrop-blur-md rounded-xl border border-border p-3 shadow-sm flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                          <Truck className="w-5 h-5 text-success" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-foreground">
                            {service.professional} en camino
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
                      Activá el seguimiento para ver a {service.professional} en el mapa
                    </p>
                  </div>
                  <Button onClick={() => { setTrackingActive(true); setProEta(8); }} className="gap-2">
                    <Truck className="w-4 h-4" /> Activar seguimiento
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Professional card */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card>
          <CardContent className="p-4 md:p-5">
            <h3 className="font-heading font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" /> Profesional
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-heading font-bold">{service.initials}</span>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  {service.professional}
                  <Shield className="w-3.5 h-3.5 text-success" />
                </p>
                <p className="text-xs text-muted-foreground">{service.specialty}</p>
                {service.rating && (
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < service.rating! ? "text-warning fill-warning" : "text-border"}`} />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">{service.rating}.0</span>
                  </div>
                )}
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
          </CardContent>
        </Card>
      </motion.div>

      {/* Service details */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardContent className="p-4 md:p-5 space-y-4">
            <h3 className="font-heading font-semibold text-foreground text-sm">Detalles del servicio</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <MapPin className="w-3.5 h-3.5" /> Ubicación
                </div>
                <p className="text-sm font-medium text-foreground">{service.location}</p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Fecha
                </div>
                <p className="text-sm font-medium text-foreground">{service.date}</p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <DollarSign className="w-3.5 h-3.5" /> Monto
                </div>
                <p className="text-sm font-heading font-bold text-primary">{formatCurrencyEUR(service.amount)}</p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <FileText className="w-3.5 h-3.5" /> ID
                </div>
                <p className="text-sm font-medium text-foreground">{service.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Status-specific actions */}
      {service.status === "completado" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="border-success/20">
            <CardContent className="p-5 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">Servicio completado</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {service.professional} completó este servicio
                </p>
              </div>
              <div className="flex gap-2 justify-center flex-wrap">
                {service.needsReview && (
                  <Button size="sm" className="gap-1.5 text-xs bg-warning hover:bg-warning/90 text-warning-foreground" onClick={() => onReview(service)}>
                    <Star className="w-3.5 h-3.5" /> Dejar reseña
                  </Button>
                )}
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5" /> Ver factura
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <RotateCcw className="w-3.5 h-3.5" /> Repetir servicio
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {service.status === "cancelado" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="border-destructive/20">
            <CardContent className="p-5 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                <XCircle className="w-7 h-7 text-destructive" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">Servicio cancelado</p>
                <p className="text-sm text-muted-foreground mt-1">Este servicio fue cancelado</p>
              </div>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <RotateCcw className="w-3.5 h-3.5" /> Reservar de nuevo
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default ServiceDetailPage;
