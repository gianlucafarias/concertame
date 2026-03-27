import { useState } from "react";
import {
  Camera, Star, Shield, MapPin, Clock, Edit3, Save, Plus, X, Award
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

const specialties = ["Climatización", "Electricidad", "Fontanería", "Instalaciones", "Emergencias"];
const certifications = [
  { name: "Certificado Electricista Nivel III", issuer: "Instituto Técnico Nacional", year: "2020" },
  { name: "Licencia profesional de climatización", issuer: "ASHRAE", year: "2019" },
  { name: "Certificación maestra en fontanería", issuer: "Trade Association", year: "2018" },
];

const reviews = [
  { name: "Carlos M.", rating: 5, text: "Excelente trabajo, muy profesional y puntual.", date: "Hace 2 días" },
  { name: "Ana G.", rating: 5, text: "Resolvió el problema rápidamente. Muy recomendado.", date: "Hace 1 semana" },
  { name: "Roberto L.", rating: 4, text: "Buen servicio, precios justos.", date: "Hace 2 semanas" },
];

const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(
    "Profesional certificado con más de 10 años de experiencia en mantenimiento e instalaciones residenciales y comerciales. Especializado en climatización, electricidad y fontanería. Servicio rápido, garantizado y a precios competitivos."
  );
  const [rate, setRate] = useState("85");

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Left: Profile info */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* Main profile card */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className="w-20 md:w-24 h-20 md:h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-2xl md:text-3xl">
                      TP
                    </div>
                    <button className="absolute -bottom-1 -right-1 w-7 md:w-8 h-7 md:h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-elegant">
                      <Camera className="w-3.5 md:w-4 h-3.5 md:h-4" />
                    </button>
                  </div>

                  <div className="flex-1 w-full">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-heading font-bold text-lg md:text-xl text-foreground">Tech Portal</h3>
                          <Shield className="w-5 h-5 text-success" />
                        </div>
                        <p className="text-sm text-muted-foreground">ID: #88291-TX · Madrid, España</p>
                      </div>
                      <Button
                        size="sm"
                        variant={isEditing ? "default" : "outline"}
                        className="gap-1.5 self-start"
                        onClick={() => setIsEditing(!isEditing)}
                      >
                        {isEditing ? <><Save className="w-4 h-4" />Guardar</> : <><Edit3 className="w-4 h-4" />Editar</>}
                      </Button>
                    </div>

                    {/* Stats row */}
                    <div className="flex flex-wrap items-center gap-3 md:gap-6 mt-4">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-warning fill-warning" />
                        <span className="font-semibold text-foreground">4.9</span>
                        <span className="text-xs text-muted-foreground">(127)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs md:text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        98% puntualidad
                      </div>
                      <div className="flex items-center gap-1.5 text-xs md:text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        Radio: 15 km
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="mt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Biografía</h4>
                  {isEditing ? (
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full p-3 rounded-lg border border-input bg-background text-sm text-foreground resize-none h-24 focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  ) : (
                    <p className="text-sm text-foreground leading-relaxed">{bio}</p>
                  )}
                </div>

                {/* Specialties */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Especialidades</h4>
                  <div className="flex flex-wrap gap-2">
                    {specialties.map((s) => (
                      <Badge key={s} variant="secondary" className="px-3 py-1">
                        {s}
                        {isEditing && <X className="w-3 h-3 ml-1 cursor-pointer" />}
                      </Badge>
                    ))}
                    {isEditing && (
                      <button className="px-3 py-1 rounded-full border border-dashed border-primary text-primary text-xs font-medium flex items-center gap-1 hover:bg-primary/5">
                        <Plus className="w-3 h-3" /> Añadir
                      </button>
                    )}
                  </div>
                </div>

                {/* Rate */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Tarifa por hora</h4>
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-foreground">€</span>
                      <input
                        type="number"
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                        className="w-24 p-2 rounded-lg border border-input bg-background text-lg font-heading font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <span className="text-muted-foreground">/h</span>
                    </div>
                  ) : (
                    <p className="text-2xl font-heading font-bold text-primary">{formatCurrencyEUR(Number(rate))}<span className="text-sm text-muted-foreground font-normal">/h</span></p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Certifications */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader className="flex-row items-center justify-between pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Award className="w-5 h-5 text-primary" />
                  Certificaciones
                </CardTitle>
                {isEditing && (
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                    <Plus className="w-3.5 h-3.5" /> Añadir
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                {certifications.map((cert, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{cert.name}</p>
                      <p className="text-xs text-muted-foreground">{cert.issuer} · {cert.year}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right: Reviews + Stats */}
        <div className="space-y-4 md:space-y-6">
          {/* Rating summary */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Valoraciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center p-4">
                  <p className="text-4xl font-heading font-bold text-foreground">4.9</p>
                  <div className="flex justify-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-warning fill-warning" />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">127 reseñas</p>
                </div>
                {[5, 4, 3, 2, 1].map((stars) => {
                  const pct = stars === 5 ? 82 : stars === 4 ? 14 : stars === 3 ? 3 : 1;
                  return (
                    <div key={stars} className="flex items-center gap-2">
                      <span className="text-xs w-3 text-muted-foreground">{stars}</span>
                      <Star className="w-3 h-3 text-warning fill-warning" />
                      <Progress value={pct} className="flex-1 h-2" />
                      <span className="text-xs text-muted-foreground w-8 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent reviews */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Reseñas recientes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {reviews.map((r, i) => (
                  <div key={i} className="pb-3 border-b border-border last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-foreground">{r.name}</span>
                      <span className="text-xs text-muted-foreground">{r.date}</span>
                    </div>
                    <div className="flex gap-0.5 mb-1">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} className={`w-3 h-3 ${j < r.rating ? "text-warning fill-warning" : "text-border"}`} />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{r.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
