import { motion } from "framer-motion";
import { X, Star, Shield, Clock, MapPin, DollarSign, MessageSquare, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MarketplaceProfessional } from "@/lib/marketplace";

interface Props {
  professionals: MarketplaceProfessional[];
  onClose: () => void;
  onSelect: (pro: MarketplaceProfessional) => void;
}

const statRows: {
  label: string;
  icon: React.ReactNode;
  getValue: (p: MarketplaceProfessional) => React.ReactNode;
  getBest: (pros: MarketplaceProfessional[]) => number;
}[] = [
  {
    label: "Calificación",
    icon: <Star className="w-4 h-4 text-warning fill-warning" />,
    getValue: (p) => (
      <div className="flex items-center gap-1.5 justify-center">
        <span className="text-lg font-heading font-bold text-foreground">{p.rating}</span>
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`w-3 h-3 ${i < Math.round(p.rating) ? "text-warning fill-warning" : "text-border"}`} />
          ))}
        </div>
      </div>
    ),
    getBest: (pros) => pros.reduce((best, p, i) => p.rating > pros[best].rating ? i : best, 0),
  },
  {
    label: "Reseñas",
    icon: <MessageSquare className="w-4 h-4 text-primary" />,
    getValue: (p) => <span className="text-lg font-heading font-bold text-foreground">{p.reviews}</span>,
    getBest: (pros) => pros.reduce((best, p, i) => p.reviews > pros[best].reviews ? i : best, 0),
  },
  {
    label: "Tarifa",
    icon: <DollarSign className="w-4 h-4 text-success" />,
    getValue: (p) => <span className="text-lg font-heading font-bold text-primary">{p.rate}€</span>,
    getBest: (pros) => pros.reduce((best, p, i) => p.rate < pros[best].rate ? i : best, 0),
  },
  {
    label: "Distancia",
    icon: <MapPin className="w-4 h-4 text-muted-foreground" />,
    getValue: (p) => <span className="text-sm font-semibold text-foreground">{p.distance}</span>,
    getBest: (pros) => pros.reduce((best, p, i) => parseFloat(p.distance) < parseFloat(pros[best].distance) ? i : best, 0),
  },
  {
    label: "Disponibilidad",
    icon: <Clock className="w-4 h-4 text-muted-foreground" />,
    getValue: (p) => <span className="text-sm font-semibold text-foreground">{p.available}</span>,
    getBest: () => -1, // no "best" for availability
  },
  {
    label: "Verificado",
    icon: <Shield className="w-4 h-4 text-success" />,
    getValue: (p) => p.verified
      ? <CheckCircle2 className="w-5 h-5 text-success mx-auto" />
      : <XCircle className="w-5 h-5 text-muted-foreground/40 mx-auto" />,
    getBest: () => -1,
  },
];

const CompareModal = ({ professionals, onClose, onSelect }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-heading font-bold text-foreground text-lg">Comparar Profesionales</h2>
            <p className="text-xs text-muted-foreground">{professionals.length} seleccionados</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Pro headers */}
          <div className="grid border-b border-border" style={{ gridTemplateColumns: `140px repeat(${professionals.length}, 1fr)` }}>
            <div className="p-4" />
            {professionals.map((pro) => (
              <div key={pro.id} className="p-4 text-center border-l border-border">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-lg mx-auto mb-2">
                  {pro.avatar}
                </div>
                <h3 className="font-heading font-semibold text-foreground text-sm">{pro.name}</h3>
                <p className="text-xs text-muted-foreground">{pro.specialty}</p>
              </div>
            ))}
          </div>

          {/* Stat rows */}
          {statRows.map((row, rowIdx) => {
            const bestIdx = row.getBest(professionals);
            return (
              <div
                key={row.label}
                className={`grid items-center ${rowIdx % 2 === 0 ? "bg-secondary/30" : ""}`}
                style={{ gridTemplateColumns: `140px repeat(${professionals.length}, 1fr)` }}
              >
                <div className="p-3 px-4 flex items-center gap-2">
                  {row.icon}
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{row.label}</span>
                </div>
                {professionals.map((pro, i) => (
                  <div
                    key={pro.id}
                    className={`p-3 text-center border-l border-border relative ${
                      bestIdx === i ? "bg-success/[0.06]" : ""
                    }`}
                  >
                    {row.getValue(pro)}
                    {bestIdx === i && (
                      <span className="absolute top-1.5 right-1.5 text-[8px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-full uppercase">
                        Mejor
                      </span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${professionals.length}, 1fr)` }}>
            {professionals.map((pro) => (
              <Button
                key={pro.id}
                variant="hero"
                className="gap-2 h-11"
                onClick={() => { onSelect(pro); onClose(); }}
              >
                Elegir a {pro.name.split(" ")[0]}
              </Button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CompareModal;
