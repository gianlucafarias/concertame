import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft, Star, Shield, MapPin, Clock, MessageCircle, Calendar,
  Briefcase, Award, Share2, Heart, ChevronRight, CheckCircle2, Euro
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { searchClient } from "@/lib/api";
import {
  groupAvailabilitySlots,
  mapProfessionalProfileToMarketplace,
  type MarketplaceProfessional,
} from "@/lib/marketplace";

const reviewDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const PublicProfilePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ slug?: string }>();
  const fallbackProfessional = location.state?.professional as MarketplaceProfessional | undefined;
  const slug = params.slug ?? fallbackProfessional?.slug;

  const [activeSection, setActiveSection] = useState<"info" | "pricing" | "reviews">("info");
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["catalog-categories"],
    queryFn: () => searchClient.listCategories(),
  });

  const profileQuery = useQuery({
    queryKey: ["public-professional-profile", slug],
    enabled: Boolean(slug),
    queryFn: () => searchClient.getProfessional(slug!),
  });

  const availabilityQuery = useQuery({
    queryKey: ["public-professional-availability", profileQuery.data?.id],
    enabled: Boolean(profileQuery.data?.id),
    queryFn: () => searchClient.getAvailability(profileQuery.data!.id),
  });

  const categories = categoriesQuery.data ?? [];
  const profile = profileQuery.data;
  const professional = profile && categories.length > 0
    ? mapProfessionalProfileToMarketplace(profile, categories)
    : fallbackProfessional;
  const availabilityDays = availabilityQuery.data ? groupAvailabilitySlots(availabilityQuery.data) : [];
  const handleMessage = () => {
    if (!professional) return;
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

  if (!slug && !professional) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">Profesional no encontrado</p>
          <Button variant="outline" onClick={() => navigate("/search")}>Volver a buscar</Button>
        </div>
      </div>
    );
  }

  if (profileQuery.isLoading && !professional) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">Cargando perfil profesional…</p>
        </div>
      </div>
    );
  }

  if ((profileQuery.isError || !profile) && !professional) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">Profesional no encontrado</p>
          <Button variant="outline" onClick={() => navigate("/search")}>Volver a buscar</Button>
        </div>
      </div>
    );
  }

  const coverageSummary = profile?.coverageAreas[0];
  const primaryProfessional = professional ?? mapProfessionalProfileToMarketplace(profile!, categories);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto flex items-center justify-between px-4 py-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-heading font-bold text-base text-foreground">Perfil Profesional</h1>
          <div className="flex gap-1">
            <button onClick={() => setIsFavorite(!isFavorite)} className="p-2 rounded-xl hover:bg-secondary transition-colors">
              <Heart className={`w-5 h-5 ${isFavorite ? "text-destructive fill-destructive" : "text-muted-foreground"}`} />
            </button>
            <button className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto pb-28">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="p-5 md:p-8 text-center">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-2xl md:text-3xl mx-auto mb-4 ring-4 ring-primary/10">
            {primaryProfessional.avatar}
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">{primaryProfessional.name}</h2>
            {primaryProfessional.verified && <Shield className="w-5 h-5 text-success" />}
          </div>
          {primaryProfessional.verified && (
            <span className="text-xs font-semibold text-success uppercase tracking-wider">Profesional Verificado</span>
          )}
          <p className="text-sm text-muted-foreground mt-1">{primaryProfessional.specialty}</p>
          <p className="text-sm text-foreground leading-relaxed mt-3 max-w-xl mx-auto">{profile?.biography ?? primaryProfessional.headline}</p>

          <div className="flex items-center justify-center gap-6 mt-4 flex-wrap">
            <div className="text-center">
              <div className="flex items-center gap-1 justify-center">
                <Star className="w-4 h-4 text-warning fill-warning" />
                <span className="font-heading font-bold text-foreground">{primaryProfessional.rating}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">{primaryProfessional.reviews} reseñas</span>
            </div>
            <div className="w-px h-8 bg-border hidden sm:block" />
            <div className="text-center">
              <span className="font-heading font-bold text-foreground">{profile?.credentials.length ?? 0}</span>
              <p className="text-[10px] text-muted-foreground">Credenciales</p>
            </div>
            <div className="w-px h-8 bg-border hidden sm:block" />
            <div className="text-center">
              <span className="font-heading font-bold text-foreground">{profile?.coverageAreas.length ?? 0}</span>
              <p className="text-[10px] text-muted-foreground">Zonas</p>
            </div>
            <div className="w-px h-8 bg-border hidden sm:block" />
            <div className="text-center">
              <span className="font-heading font-bold text-primary text-lg">{primaryProfessional.rate}€</span>
              <p className="text-[10px] text-muted-foreground">desde</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 mt-3 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{primaryProfessional.distance}</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Responde en {primaryProfessional.responseTime}</span>
            {coverageSummary && (
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{coverageSummary.label}</span>
            )}
          </div>
        </motion.div>

        <div className="flex gap-1 border-b border-border px-4">
          {([
            { key: "info", label: "Información" },
            { key: "pricing", label: "Tarifas" },
            { key: "reviews", label: `Reseñas (${primaryProfessional.reviews})` },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveSection(tab.key)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                activeSection === tab.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {activeSection === tab.key && (
                <motion.div layoutId="profile-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>

        <div className="p-4 md:p-6 space-y-4">
          {activeSection === "info" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-primary" /> Cobertura y especialidad
                  </h3>
                  <div className="space-y-3">
                    {profile?.coverageAreas.map((area) => (
                      <div key={area.id} className="rounded-xl bg-accent/60 border border-border px-4 py-3">
                        <p className="text-sm font-medium text-foreground">{area.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">{area.district}, {area.city} · Radio {area.radiusKm} km</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-3">
                  <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" /> Disponibilidad publicada
                  </h3>
                  {availabilityQuery.isLoading ? (
                    <p className="text-sm text-muted-foreground">Cargando horarios…</p>
                  ) : availabilityDays.length > 0 ? (
                    <div className="space-y-3">
                      {availabilityDays.slice(0, 4).map((day) => (
                        <div key={day.id}>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{day.label}</p>
                          <div className="flex flex-wrap gap-2">
                            {day.slots.map((slot) => (
                              <button
                                key={slot.id}
                                onClick={() => setSelectedSlotId(slot.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                                  selectedSlotId === slot.id
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "border-border text-foreground hover:border-primary/50"
                                }`}
                              >
                                {slot.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Todavía no hay horarios públicos para este profesional.</p>
                  )}
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Award className="w-6 h-6 text-warning mx-auto mb-1" />
                    <p className="text-lg font-heading font-bold text-foreground">{profile?.credentials.filter((credential) => credential.verified).length ?? 0}</p>
                    <p className="text-[10px] text-muted-foreground">Verificadas</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Clock className="w-6 h-6 text-primary mx-auto mb-1" />
                    <p className="text-lg font-heading font-bold text-foreground">{primaryProfessional.responseTime}</p>
                    <p className="text-[10px] text-muted-foreground">Tiempo respuesta</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="p-4 space-y-3">
                  <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" /> Credenciales
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {profile?.credentials.map((credential) => (
                      <Badge
                        key={credential.id}
                        className={credential.verified ? "bg-success/10 text-success border-success/20" : "bg-secondary text-muted-foreground border-border"}
                      >
                        {credential.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeSection === "pricing" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                    <Euro className="w-4 h-4 text-primary" /> Tarifas orientativas
                  </h3>
                  {profile?.rateCard.length ? (
                    <div className="space-y-3">
                      {profile.rateCard.map((item) => (
                        <div key={item.id} className="rounded-xl border border-border px-4 py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{item.label}</p>
                              {item.note && <p className="text-xs text-muted-foreground mt-1">{item.note}</p>}
                            </div>
                            <span className="text-base font-heading font-bold text-primary">{Math.round(item.amountCents / 100)}€</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Este profesional todavía no publicó una tarifa desglosada.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeSection === "reviews" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-heading font-bold text-foreground">{primaryProfessional.rating}</p>
                      <div className="flex gap-0.5 justify-center my-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(primaryProfessional.rating) ? "text-warning fill-warning" : "text-border"}`} />
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">{primaryProfessional.reviews} reseñas</p>
                    </div>
                    <div className="flex-1 rounded-xl bg-accent/60 border border-border px-4 py-3">
                      <p className="text-sm font-medium text-foreground">Reseñas publicadas en el perfil</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Se muestran {profile?.reviewSnippets.length ?? 0} extractos del backend para esta ficha.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {profile?.reviewSnippets.length ? (
                profile.reviewSnippets.map((review, i) => (
                  <motion.div key={review.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary">
                              {review.authorLabel
                                .split(",")[0]
                                .split(" ")
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((part) => part[0]?.toUpperCase() ?? "")
                                .join("")}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-foreground">{review.authorLabel}</p>
                            <p className="text-[10px] text-muted-foreground">{reviewDateFormatter.format(new Date(review.createdAt))}</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {Array.from({ length: 5 }).map((_, j) => (
                            <Star key={j} className={`w-3.5 h-3.5 ${j < review.rating ? "text-warning fill-warning" : "text-border"}`} />
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">Todavía no hay reseñas públicas en este perfil.</p>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 bg-card/95 backdrop-blur-md border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-12 rounded-xl gap-2"
            onClick={handleMessage}
          >
            <MessageCircle className="w-4 h-4" /> Mensaje
          </Button>
          <Button
            variant="hero"
            className="flex-1 h-12 rounded-xl gap-2"
            onClick={() => navigate("/search", { state: { bookPro: primaryProfessional } })}
          >
            <Calendar className="w-4 h-4" /> Agendar cita
          </Button>
          <Button
            variant="outline"
            className="h-12 rounded-xl gap-2 hidden sm:inline-flex"
            onClick={() => navigate("/search", { state: { category: primaryProfessional.specialty } })}
          >
            Ver más <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PublicProfilePage;
