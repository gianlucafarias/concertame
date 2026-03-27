import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Star, MapPin, Clock, Shield, Search, MessageCircle,
  Calendar, Trash2, ChevronRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyEUR } from "@/lib/utils";

interface FavoritePro {
  id: number;
  name: string;
  initials: string;
  specialty: string;
  rating: number;
  reviews: number;
  rate: number;
  distance: string;
  verified: boolean;
  lastHired?: string;
  timesHired: number;
}

const mockFavorites: FavoritePro[] = [
  { id: 1, name: "Miguel Torres", initials: "MT", specialty: "Fontanería", rating: 4.9, reviews: 127, rate: 85, distance: "1,3 km", verified: true, lastHired: "Hace 2 semanas", timesHired: 3 },
  { id: 5, name: "David Ruiz", initials: "DR", specialty: "Electricidad", rating: 5.0, reviews: 201, rate: 95, distance: "0,8 km", verified: true, lastHired: "Hace 1 mes", timesHired: 1 },
  { id: 2, name: "Sara Chen", initials: "SC", specialty: "Electricidad", rating: 4.8, reviews: 93, rate: 75, distance: "1,9 km", verified: true, timesHired: 0 },
];

interface RecentService {
  id: string;
  professional: string;
  initials: string;
  service: string;
  date: string;
  amount: number;
  rating: number;
  status: "completado" | "en_curso";
}

const mockRecent: RecentService[] = [
  { id: "SV-101", professional: "Miguel Torres", initials: "MT", service: "Reparación de cañería en cocina", date: "28 feb 2026", amount: 170, rating: 5, status: "completado" },
  { id: "SV-102", professional: "David Ruiz", initials: "DR", service: "Instalación de tomas eléctricas", date: "15 feb 2026", amount: 190, rating: 5, status: "completado" },
  { id: "SV-103", professional: "Carlos Rivera", initials: "CR", service: "Mantenimiento de aire acondicionado", date: "Hoy", amount: 90, rating: 0, status: "en_curso" },
  { id: "SV-104", professional: "Sara Chen", initials: "SC", service: "Revisión de cuadro eléctrico", date: "1 ene 2026", amount: 75, rating: 4, status: "completado" },
];

type ViewTab = "favoritos" | "historial";

const FavoritesPage = () => {
  const [tab, setTab] = useState<ViewTab>("favoritos");
  const [favorites, setFavorites] = useState(mockFavorites);
  const [search, setSearch] = useState("");

  const removeFavorite = (id: number) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const filteredFavorites = favorites.filter(
    (f) => f.name.toLowerCase().includes(search.toLowerCase()) || f.specialty.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRecent = mockRecent.filter(
    (r) => r.professional.toLowerCase().includes(search.toLowerCase()) || r.service.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {([
          { key: "favoritos" as ViewTab, label: "Favoritos", count: favorites.length },
          { key: "historial" as ViewTab, label: "Historial Reciente", count: mockRecent.length },
        ]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
              tab === t.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            <Badge variant="outline" className="ml-2 text-[10px]">{t.count}</Badge>
            {tab === t.key && (
              <motion.div layoutId="fav-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={tab === "favoritos" ? "Buscar en favoritos..." : "Buscar en historial..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <AnimatePresence mode="wait">
        {tab === "favoritos" && (
          <motion.div key="favs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {filteredFavorites.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="No tenés favoritos aún"
                description="Marcá profesionales con ♥ desde la búsqueda para encontrarlos rápido."
                actionLabel="Buscar profesionales"
                onAction={() => window.location.href = "/search"}
              />
            ) : (
              filteredFavorites.map((pro) => (
                <motion.div key={pro.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <Card className="card-hover overflow-hidden">
                    <CardContent className="p-4 md:p-5">
                      <div className="flex items-start gap-3 md:gap-4">
                        <div className="w-12 md:w-14 h-12 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-primary font-heading font-bold text-base md:text-lg">{pro.initials}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h4 className="font-heading font-semibold text-foreground text-sm md:text-base truncate">{pro.name}</h4>
                            {pro.verified && <Shield className="w-3.5 h-3.5 text-success shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground mb-1.5">{pro.specialty}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-warning fill-warning" />{pro.rating} ({pro.reviews})</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{pro.distance}</span>
                            <span className="font-semibold text-primary">{formatCurrencyEUR(pro.rate)}/h</span>
                          </div>
                          {pro.timesHired > 0 && (
                            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                              <Badge variant="outline" className="text-[10px]">Contratado {pro.timesHired}x</Badge>
                              {pro.lastHired && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{pro.lastHired}</span>}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <button
                            onClick={() => removeFavorite(pro.id)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                            title="Quitar de favoritos"
                          >
                            <Heart className="w-4 h-4 fill-destructive" />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                        <Button size="sm" className="gap-1.5 text-xs flex-1">
                          <Calendar className="w-3.5 h-3.5" /> Agendar
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-1">
                          <MessageCircle className="w-3.5 h-3.5" /> Mensaje
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        )}

        {tab === "historial" && (
          <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {filteredRecent.map((service) => (
              <motion.div key={service.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="card-hover overflow-hidden">
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start gap-3 md:gap-4">
                      <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-primary font-heading font-bold text-sm">{service.initials}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h4 className="font-heading font-semibold text-foreground text-sm truncate">{service.service}</h4>
                          <Badge className={`shrink-0 text-[10px] ${
                            service.status === "completado"
                              ? "bg-success/10 text-success border-success/20"
                              : "bg-primary/10 text-primary border-primary/20"
                          }`}>
                            {service.status === "completado" ? "Completado" : "En curso"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{service.professional}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{service.date}</span>
                          <span className="font-semibold text-primary">{formatCurrencyEUR(service.amount)}</span>
                        </div>
                        {service.rating > 0 && (
                          <div className="flex items-center gap-0.5 mt-1.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-3 h-3 ${i < service.rating ? "text-warning fill-warning" : "text-border"}`} />
                            ))}
                          </div>
                        )}
                      </div>
                      <Button size="sm" variant="ghost" className="shrink-0 p-2">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FavoritesPage;
