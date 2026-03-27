import { useState } from "react";
import {
  CheckCircle2, XCircle, Eye, FileText, Star, MapPin, Clock,
  Briefcase, Shield, ArrowLeft, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";

type VerifStatus = "pending" | "approved" | "rejected";

interface ProfessionalApp {
  id: string;
  name: string;
  email: string;
  specialty: string;
  experience: string;
  location: string;
  licenseNumber: string;
  appliedAt: string;
  status: VerifStatus;
  documents: string[];
  rating: number;
  bio: string;
}

const mockApplications: ProfessionalApp[] = [
  {
    id: "PA-001", name: "Carlos Méndez", email: "carlos@email.com", specialty: "Fontanería",
    experience: "8 años", location: "Madrid Centro", licenseNumber: "FONT-2024-8834",
    appliedAt: "Hoy", status: "pending", documents: ["Licencia profesional", "Seguro de responsabilidad"],
    rating: 0, bio: "Fontanero certificado con experiencia en instalaciones residenciales y comerciales.",
  },
  {
    id: "PA-002", name: "Elena Torres", email: "elena@email.com", specialty: "Electricidad",
    experience: "12 años", location: "Barcelona", licenseNumber: "ELEC-2023-5521",
    appliedAt: "Ayer", status: "pending", documents: ["Licencia profesional", "Certificado de formación", "Seguro"],
    rating: 0, bio: "Electricista industrial y residencial con certificación en energías renovables.",
  },
  {
    id: "PA-003", name: "Pedro Romero", email: "pedro@email.com", specialty: "Climatización",
    experience: "5 años", location: "Barcelona", licenseNumber: "CLIMA-2024-1192",
    appliedAt: "Hace 3 días", status: "pending", documents: ["Licencia de climatización"],
    rating: 0, bio: "Técnico especializado en sistemas de climatización eficientes.",
  },
  {
    id: "PA-004", name: "Lucía Martín", email: "lucia@email.com", specialty: "Pintura",
    experience: "6 años", location: "Sevilla", licenseNumber: "PINT-2024-7743",
    appliedAt: "Hace 5 días", status: "approved", documents: ["Licencia profesional", "Portafolio"],
    rating: 4.8, bio: "Pintora profesional con experiencia en restauración y decoración de interiores.",
  },
  {
    id: "PA-005", name: "Miguel Ángel Díaz", email: "miguel@email.com", specialty: "Fontanería",
    experience: "2 años", location: "Málaga", licenseNumber: "FONT-2024-INVAL",
    appliedAt: "Hace 7 días", status: "rejected", documents: ["Licencia (inválida)"],
    rating: 0, bio: "Fontanero con formación básica.",
  },
];

const statusConfig: Record<VerifStatus, { label: string; color: string; bg: string }> = {
  pending: { label: "Pendiente", color: "text-warning", bg: "bg-warning/10" },
  approved: { label: "Aprobado", color: "text-success", bg: "bg-success/10" },
  rejected: { label: "Rechazado", color: "text-destructive", bg: "bg-destructive/10" },
};

const AdminVerification = () => {
  const [apps, setApps] = useState(mockApplications);
  const [filter, setFilter] = useState<"all" | VerifStatus>("all");
  const [selected, setSelected] = useState<ProfessionalApp | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const filtered = filter === "all" ? apps : apps.filter(a => a.status === filter);
  const pendingCount = apps.filter(a => a.status === "pending").length;

  const updateStatus = (id: string, status: VerifStatus) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    setSelected(prev => prev ? { ...prev, status } : null);
    setRejectReason("");
  };

  if (selected) {
    const st = statusConfig[selected.status];
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-3xl">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Volver a solicitudes
        </button>

        <div className="p-5 rounded-xl bg-card border border-border">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-lg shrink-0">
              {selected.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-bold text-lg text-foreground">{selected.name}</h3>
                <Badge className={`${st.bg} ${st.color} border-0 text-xs`}>{st.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{selected.email}</p>
              <p className="text-sm text-foreground mt-2">{selected.bio}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <div><p className="text-[10px] text-muted-foreground">Especialidad</p><p className="font-medium text-foreground">{selected.specialty}</p></div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <div><p className="text-[10px] text-muted-foreground">Experiencia</p><p className="font-medium text-foreground">{selected.experience}</p></div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <div><p className="text-[10px] text-muted-foreground">Ubicación</p><p className="font-medium text-foreground">{selected.location}</p></div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <div><p className="text-[10px] text-muted-foreground">Licencia</p><p className="font-medium text-foreground font-mono text-xs">{selected.licenseNumber}</p></div>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <h4 className="font-heading font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> Documentos Adjuntos
          </h4>
          <div className="space-y-2">
            {selected.documents.map((doc, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/30">
                <span className="text-sm text-foreground">{doc}</span>
                <Button size="sm" variant="ghost" className="text-xs gap-1 h-7"><ExternalLink className="w-3 h-3" /> Ver</Button>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        {selected.status === "pending" && (
          <div className="p-4 rounded-xl bg-card border border-border space-y-3">
            <h4 className="font-heading font-semibold text-sm text-foreground">Acción</h4>
            <div className="flex gap-3">
              <Button className="flex-1 gap-2 bg-success hover:bg-success/90 text-success-foreground" onClick={() => updateStatus(selected.id, "approved")}>
                <CheckCircle2 className="w-4 h-4" /> Aprobar
              </Button>
              <Button variant="destructive" className="flex-1 gap-2" onClick={() => {
                if (!rejectReason.trim()) return;
                updateStatus(selected.id, "rejected");
              }}>
                <XCircle className="w-4 h-4" /> Rechazar
              </Button>
            </div>
            <Textarea placeholder="Motivo de rechazo (requerido para rechazar)" value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={2} />
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {pendingCount > 0 && (
        <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 flex items-center gap-3">
          <Shield className="w-5 h-5 text-warning" />
          <p className="text-sm text-foreground"><span className="font-bold">{pendingCount}</span> solicitudes pendientes de verificación</p>
        </div>
      )}

      <div className="flex gap-1.5">
        {[
          { id: "all" as const, label: "Todas" },
          { id: "pending" as const, label: "Pendientes" },
          { id: "approved" as const, label: "Aprobadas" },
          { id: "rejected" as const, label: "Rechazadas" },
        ].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map(app => {
          const st = statusConfig[app.status];
          return (
            <motion.div key={app.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="p-4 rounded-xl bg-card border border-border hover:shadow-elegant transition-shadow cursor-pointer"
              onClick={() => setSelected(app)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                  {app.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground">{app.name}</p>
                    <Badge className={`${st.bg} ${st.color} border-0 text-[10px] px-1.5 py-0`}>{st.label}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{app.specialty} · {app.experience} · {app.location}</p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">{app.appliedAt}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{app.documents.length} docs</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminVerification;
