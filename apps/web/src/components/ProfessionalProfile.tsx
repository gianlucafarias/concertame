import { Star, Shield, MapPin, Clock, MessageCircle, Calendar, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import type { MarketplaceAvailabilityDay, MarketplaceProfessional } from "@/lib/marketplace";

interface Props {
  professional: MarketplaceProfessional;
  availabilityDays?: MarketplaceAvailabilityDay[];
  availabilityLoading?: boolean;
  onClose: () => void;
  onBook: () => void;
}

const ProfessionalProfile = ({
  professional,
  availabilityDays = [],
  availabilityLoading = false,
  onClose,
  onBook,
}: Props) => {
  const navigate = useNavigate();
  const handleMessage = () => {
    navigate("/user", {
      state: {
        tab: "chat",
        chatContact: {
          id: professional.id,
          name: professional.name,
          initials: professional.avatar,
          specialty: professional.specialty,
          verified: professional.verified,
        },
      },
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-heading font-bold text-lg text-foreground">Perfil Profesional</h2>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 text-center border-b border-border">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-2xl mx-auto mb-4">
            {professional.avatar}
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <h3 className="font-heading font-bold text-xl text-foreground">{professional.name}</h3>
            {professional.verified && <Shield className="w-5 h-5 text-success" />}
          </div>
          <p className="text-sm text-muted-foreground">{professional.specialty}</p>
          <p className="text-sm text-foreground leading-relaxed mt-3">{professional.headline}</p>
          <div className="flex items-center justify-center gap-4 mt-4 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-warning fill-warning" />
              <strong className="text-foreground">{professional.rating}</strong>
              <span>({professional.reviews})</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {professional.available}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {professional.distance}
            </span>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-heading font-bold text-primary">{professional.rate}€</span>
            <span className="text-muted-foreground"> desde</span>
          </div>
        </div>

        <div className="p-6 border-b border-border">
          <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">
            Cobertura y respuesta
          </h4>
          <div className="space-y-3">
            <div className="rounded-xl bg-accent/60 border border-border px-4 py-3">
              <p className="text-sm font-medium text-foreground">
                {professional.neighborhood}, {professional.district}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Atiende esta zona con ranking publicado en la API.</p>
            </div>
            <div className="rounded-xl bg-accent/60 border border-border px-4 py-3">
              <p className="text-sm font-medium text-foreground">Respuesta estimada {professional.responseTime}</p>
              <p className="text-xs text-muted-foreground mt-1">La plataforma usa esta señal en el ranking inicial.</p>
            </div>
          </div>
        </div>

        <div className="p-6 border-b border-border">
          <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">
            Disponibilidad
          </h4>
          {availabilityLoading ? (
            <p className="text-sm text-muted-foreground">Cargando horarios publicados…</p>
          ) : availabilityDays.length > 0 ? (
            <div className="space-y-3">
              {availabilityDays.slice(0, 3).map((day) => (
                <div key={day.id}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{day.label}</p>
                  <div className="flex flex-wrap gap-2">
                    {day.slots.slice(0, 4).map((slot) => (
                      <div
                        key={slot.id}
                        className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium border border-border text-foreground"
                      >
                        {slot.label}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Todavía no publicó horarios disponibles.</p>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-border bg-card space-y-2">
        <Button variant="hero" className="w-full h-12 rounded-lg gap-2" onClick={onBook}>
          <Calendar className="w-4 h-4" />
          Agendar cita
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 h-10 rounded-lg gap-2" onClick={handleMessage}>
            <MessageCircle className="w-4 h-4" />
            Mensaje
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-10 rounded-lg gap-1.5 text-xs"
            onClick={() => navigate(`/professional-profile/${professional.slug}`, { state: { professional } })}
          >
            Ver perfil completo <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalProfile;
