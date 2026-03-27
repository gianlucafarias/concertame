import { useState } from "react";
import {
  CheckCircle2, Car, MapPin as MapPinIcon, Wrench, Star, Clock,
  MoreVertical, Phone, MessageCircle, ChevronDown, Eye, FileText,
  ArrowLeft, Download, Printer, Package, Users, Calendar, DollarSign,
  ClipboardList, Camera, AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type JobStatus = "reservado" | "en_camino" | "en_sitio" | "trabajando" | "completado";

interface Job {
  id: string;
  title: string;
  client: string;
  clientPhone: string;
  clientEmail: string;
  location: string;
  date: string;
  time: string;
  rate: number;
  status: JobStatus;
  eta?: string;
  description: string;
  notes: string[];
  photos: number;
  invoiceItems?: { name: string; description: string; amount: number; icon: "wrench" | "package" | "labor" }[];
  invoiceSubtotal?: number;
  invoiceTax?: number;
  invoiceTotal?: number;
  invoiceDate?: string;
  invoiceId?: string;
  hoursWorked?: number;
}

const statusSteps: { key: JobStatus; label: string; icon: React.ElementType }[] = [
  { key: "reservado", label: "Reservado", icon: CheckCircle2 },
  { key: "en_camino", label: "En camino", icon: Car },
  { key: "en_sitio", label: "En el sitio", icon: MapPinIcon },
  { key: "trabajando", label: "Trabajando", icon: Wrench },
  { key: "completado", label: "Completado", icon: Star },
];

const statusIndex = (s: JobStatus) => statusSteps.findIndex((st) => st.key === s);

const iconMap = { wrench: Wrench, package: Package, labor: Users };

const initialJobs: Job[] = [
  {
    id: "WO-99281",
    title: "Mantenimiento de climatización · Eixample",
    client: "Carlos Méndez",
    clientPhone: "+34 612 345 678",
    clientEmail: "carlos@email.com",
    location: "Carrer d'Aragó 214, Barcelona",
    date: "Hoy",
    time: "11:30 - 13:00",
    rate: 85,
    status: "trabajando",
    eta: "8 min",
    description: "Mantenimiento preventivo del sistema de climatización. Incluye revisión de filtros, compresores y ventilación. El cliente reporta un ruido inusual en la unidad principal.",
    notes: ["Cliente solicita revisión urgente", "Filtro principal necesita reemplazo", "Compresor funcionando correctamente"],
    photos: 3,
  },
  {
    id: "WO-99275",
    title: "Inspección de cuadro eléctrico",
    client: "Ana García",
    clientPhone: "+34 698 765 432",
    clientEmail: "ana@email.com",
    location: "Carrer de Sants 88, Barcelona",
    date: "Hoy",
    time: "14:30 - 16:00",
    rate: 75,
    status: "reservado",
    description: "Inspección completa del panel eléctrico residencial. Verificar cumplimiento de normativa vigente y estado general de la instalación.",
    notes: ["Acceso por portería - preguntar por Sr. García"],
    photos: 0,
  },
  {
    id: "WO-99270",
    title: "Reparación de fuga en cocina",
    client: "Roberto López",
    clientPhone: "+34 655 443 221",
    clientEmail: "roberto@email.com",
    location: "Carrer Gran de Gràcia 42, Barcelona",
    date: "Mañana",
    time: "09:00 - 10:30",
    rate: 65,
    status: "reservado",
    description: "Reparación de fuga en la cocina. El cliente indica que la fuga está debajo del fregadero y empeora con el uso.",
    notes: [],
    photos: 0,
  },
  {
    id: "WO-99260",
    title: "Instalación de aire acondicionado",
    client: "María Torres",
    clientPhone: "+34 677 889 001",
    clientEmail: "maria@email.com",
    location: "Rambla del Poblenou 120, Barcelona",
    date: "05 Mar 2024",
    time: "10:00 - 12:00",
    rate: 120,
    status: "completado",
    description: "Instalación de sistema de aire acondicionado split en salón principal. Incluye unidad interior y exterior con conexión eléctrica.",
    notes: ["Instalación completada sin incidencias", "Cliente satisfecha con el resultado", "Garantía de 2 años activada"],
    photos: 5,
    hoursWorked: 2,
    invoiceId: "INV-2024-0087",
    invoiceDate: "05 Mar 2024",
    invoiceItems: [
      { name: "Diagnóstico e Instalación", description: "Montaje de unidad split interior/exterior", amount: 120, icon: "wrench" },
      { name: "Unidad AC Split 12000 BTU", description: "Equipo Samsung WindFree", amount: 450, icon: "package" },
      { name: "Material eléctrico", description: "Cable, interruptor, canaleta", amount: 35, icon: "package" },
      { name: "Mano de obra (2h)", description: "Técnico especialista certificado", amount: 120, icon: "labor" },
    ],
    invoiceSubtotal: 725,
    invoiceTax: 116,
    invoiceTotal: 841,
  },
];

const filterTabs = ["Todos", "Activos", "Completados"] as const;

const JobsPage = () => {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [filter, setFilter] = useState<typeof filterTabs[number]>("Todos");
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [detailJob, setDetailJob] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"resumen" | "notas" | "factura">("resumen");

  const filtered = jobs.filter((j) => {
    if (filter === "Activos") return j.status !== "completado";
    if (filter === "Completados") return j.status === "completado";
    return true;
  });

  const advanceStatus = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const idx = statusIndex(j.status);
        if (idx < statusSteps.length - 1) {
          return { ...j, status: statusSteps[idx + 1].key };
        }
        return j;
      })
    );
  };

  const getNextActionLabel = (status: JobStatus) => {
    switch (status) {
      case "reservado": return "Iniciar viaje";
      case "en_camino": return "Llegué al sitio";
      case "en_sitio": return "Comenzar trabajo";
      case "trabajando": return "Completar trabajo";
      default: return "";
    }
  };

  // Detail view
  if (detailJob) {
    const job = jobs.find((j) => j.id === detailJob);
    if (!job) return null;
    const currentIdx = statusIndex(job.status);

    return (
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 md:space-y-6">
        {/* Back + header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button onClick={() => { setDetailJob(null); setDetailTab("resumen"); }} className="flex items-center gap-2 text-sm text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" /> Volver a trabajos
          </button>
          {job.status !== "completado" && (
            <Button size="sm" onClick={() => advanceStatus(job.id)} className="w-full sm:w-auto">
              {getNextActionLabel(job.status)}
            </Button>
          )}
        </div>

        {/* Title + status */}
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <Badge className={
              job.status === "completado" ? "bg-success/10 text-success border-success/20"
                : job.status === "reservado" ? "bg-secondary text-muted-foreground"
                : "bg-primary/10 text-primary border-primary/20"
            }>
              {statusSteps[currentIdx].label.toUpperCase()}
            </Badge>
            <span className="text-sm text-muted-foreground font-mono">#{job.id}</span>
          </div>
          <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">{job.title}</h2>
        </div>

        {/* Status stepper */}
        <Card>
          <CardContent className="p-3 md:p-5 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[400px]">
              {statusSteps.map((step, i) => {
                const StepIcon = step.icon;
                const isDone = i <= currentIdx;
                const isCurrent = i === currentIdx;
                return (
                  <div key={step.key} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className={`w-10 md:w-12 h-10 md:h-12 rounded-xl flex items-center justify-center transition-colors ${
                        isCurrent ? "bg-primary text-primary-foreground shadow-elegant"
                          : isDone ? "bg-primary/10 text-primary"
                          : "bg-secondary text-muted-foreground"
                      }`}>
                        <StepIcon className="w-4 md:w-5 h-4 md:h-5" />
                      </div>
                      <span className={`text-[10px] md:text-xs font-medium ${isCurrent ? "text-primary font-semibold" : isDone ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.label}
                      </span>
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-2 md:mx-3 mt-[-18px] rounded-full ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border overflow-x-auto">
          {(["resumen", "notas", "factura"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setDetailTab(tab)}
              className={`px-3 md:px-4 py-2.5 text-sm font-medium capitalize transition-colors relative whitespace-nowrap ${
                detailTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "factura" ? "Factura" : tab === "notas" ? "Notas y Fotos" : "Resumen"}
              {detailTab === tab && <motion.div layoutId="job-detail-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {detailTab === "resumen" && (
            <motion.div key="resumen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
              {/* Main info */}
              <div className="lg:col-span-2 space-y-4 md:space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2"><ClipboardList className="w-5 h-5 text-primary" /> Descripción del Servicio</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground leading-relaxed">{job.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 pt-4 border-t border-border">
                      <div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Fecha</span>
                        <p className="text-sm font-semibold text-foreground mt-1">{job.date}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Horario</span>
                        <p className="text-sm font-semibold text-foreground mt-1">{job.time}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Tarifa</span>
                        <p className="text-sm font-semibold text-primary mt-1">{formatCurrencyEUR(job.rate)}/h</p>
                      </div>
                    </div>
                    {job.hoursWorked && (
                      <div className="mt-4 p-3 rounded-lg bg-success/5 border border-success/20">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-foreground">Horas trabajadas</span>
                          <span className="font-heading font-bold text-success">{job.hoursWorked}h</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Location */}
                <Card>
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start gap-3">
                      <MapPinIcon className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{job.location}</p>
                        <div className="mt-3 h-24 md:h-32 rounded-xl bg-accent/50 border border-border flex items-center justify-center">
                          <p className="text-xs text-muted-foreground">Mapa disponible con integración GPS</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar: Client info */}
              <div className="space-y-4 md:space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Cliente</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold shrink-0">
                        {job.client.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{job.client}</p>
                        <p className="text-xs text-muted-foreground">Cliente verificado</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4 shrink-0" /><span className="truncate">{job.clientPhone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MessageCircle className="w-4 h-4 shrink-0" /><span className="truncate">{job.clientEmail}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1 gap-1.5"><Phone className="w-3.5 h-3.5" />Llamar</Button>
                      <Button size="sm" className="flex-1 gap-1.5"><MessageCircle className="w-3.5 h-3.5" />Chat</Button>
                    </div>
                  </CardContent>
                </Card>

                {job.status === "completado" && job.invoiceTotal && (
                  <Card className="bg-primary text-primary-foreground">
                    <CardContent className="p-5 text-center">
                      <DollarSign className="w-8 h-8 mx-auto mb-2 text-primary-foreground/80" />
                      <p className="text-xs text-primary-foreground/70 uppercase tracking-wider">Total Cobrado</p>
                      <p className="text-2xl md:text-3xl font-heading font-bold mt-1">{formatCurrencyEUR(job.invoiceTotal)}</p>
                      <Button size="sm" variant="secondary" className="mt-3 gap-1.5 w-full" onClick={() => setDetailTab("factura")}>
                        <FileText className="w-3.5 h-3.5" /> Ver Factura
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </motion.div>
          )}

          {detailTab === "notas" && (
            <motion.div key="notas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Notes */}
              <Card>
                <CardHeader className="flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base">Notas del Trabajo</CardTitle>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs"><ClipboardList className="w-3.5 h-3.5" />Añadir</Button>
                </CardHeader>
                <CardContent>
                  {job.notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">Sin notas registradas</p>
                  ) : (
                    <div className="space-y-3">
                      {job.notes.map((note, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                          <AlertCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                          <p className="text-sm text-foreground">{note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Photos */}
              <Card>
                <CardHeader className="flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base">Fotos ({job.photos})</CardTitle>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Camera className="w-3.5 h-3.5" />Subir</Button>
                </CardHeader>
                <CardContent>
                  {job.photos === 0 ? (
                    <div className="text-center py-8">
                      <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Sin fotos registradas</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: job.photos }).map((_, i) => (
                        <div key={i} className="aspect-square rounded-lg bg-gradient-to-br from-accent to-muted border border-border flex items-center justify-center">
                          <Camera className="w-5 h-5 text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {detailTab === "factura" && (
            <motion.div key="factura" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-4 md:space-y-6">
              {!job.invoiceItems ? (
                <Card>
                  <CardContent className="p-8 md:p-12 text-center">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-heading font-bold text-lg text-foreground">Sin factura</h3>
                    <p className="text-sm text-muted-foreground mt-2">La factura se generará al completar y cobrar el trabajo.</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Invoice header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading font-bold text-lg md:text-xl text-foreground">Factura {job.invoiceId}</h3>
                      <p className="text-sm text-muted-foreground">Emitida el {job.invoiceDate}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-1 sm:flex-none"><Download className="w-3.5 h-3.5" />PDF</Button>
                      <Button size="sm" variant="outline" className="gap-1.5 text-xs flex-1 sm:flex-none"><Printer className="w-3.5 h-3.5" />Imprimir</Button>
                    </div>
                  </div>

                  {/* Invoice card */}
                  <Card>
                    <CardContent className="p-4 md:p-6">
                      {/* From / To */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 pb-5 border-b border-border mb-5">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-primary">DE</span>
                          <p className="text-sm font-semibold text-foreground mt-1">Portal técnico</p>
                          <p className="text-xs text-muted-foreground">ID: #88291-TX</p>
                          <p className="text-xs text-muted-foreground">techportal@email.com</p>
                        </div>
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-primary">PARA</span>
                          <p className="text-sm font-semibold text-foreground mt-1">{job.client}</p>
                          <p className="text-xs text-muted-foreground">{job.clientEmail}</p>
                          <p className="text-xs text-muted-foreground truncate">{job.location}</p>
                        </div>
                      </div>

                      {/* Service */}
                      <div className="mb-5 pb-4 border-b border-dashed border-border">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary">SERVICIO</span>
                        <h4 className="font-heading font-bold text-foreground mt-1">{job.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{job.date} · {job.time}</p>
                      </div>

                      {/* Line items - mobile friendly */}
                      <div className="space-y-3 mb-5">
                        {/* Desktop header */}
                        <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pb-2 border-b border-border">
                          <span className="col-span-6">Concepto</span>
                          <span className="col-span-4">Descripción</span>
                          <span className="col-span-2 text-right">Importe</span>
                        </div>
                        {job.invoiceItems.map((item, i) => {
                          const Icon = iconMap[item.icon];
                          return (
                            <div key={i} className="flex items-start md:items-center justify-between gap-3 py-2 md:grid md:grid-cols-12 md:gap-2">
                              <div className="flex items-start md:items-center gap-2 md:col-span-6 min-w-0">
                                <Icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5 md:mt-0" />
                                <div className="md:contents min-w-0">
                                  <span className="text-sm font-medium text-foreground block md:inline">{item.name}</span>
                                  <span className="text-xs text-muted-foreground block md:hidden">{item.description}</span>
                                </div>
                              </div>
                              <span className="hidden md:block col-span-4 text-xs text-muted-foreground">{item.description}</span>
                              <span className="text-sm font-semibold text-foreground md:col-span-2 md:text-right whitespace-nowrap">{formatCurrencyEUR(item.amount)}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Totals */}
                      <div className="border-t border-border pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span className="text-foreground">{formatCurrencyEUR(job.invoiceSubtotal ?? 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">IVA (16%)</span>
                          <span className="text-foreground">{formatCurrencyEUR(job.invoiceTax ?? 0)}</span>
                        </div>
                      </div>

                      {/* Grand total */}
                      <div className="mt-4 p-4 md:p-5 bg-accent/30 rounded-xl text-center">
                        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">TOTAL FACTURADO</span>
                        <p className="text-3xl md:text-4xl font-heading font-bold text-primary mt-1">{formatCurrencyEUR(job.invoiceTotal ?? 0)}</p>
                      </div>

                      {/* Payment status */}
                      <div className="mt-4 flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-success" />
                        <span className="text-sm font-semibold text-success">PAGADO</span>
                        <span className="text-xs text-muted-foreground">· via Concertame</span>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // List view
  return (
    <div className="space-y-4 md:space-y-6">
      {/* Filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
        <div className="ml-auto text-sm text-muted-foreground">
          {filtered.length} trabajo{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Jobs list */}
      <div className="space-y-3 md:space-y-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((job) => {
            const currentIdx = statusIndex(job.status);
            const isExpanded = expandedJob === job.id;

            return (
              <motion.div key={job.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                <Card className={`overflow-hidden transition-shadow hover:shadow-elegant ${
                  job.status !== "completado" && job.status !== "reservado" ? "border-primary/30" : ""
                }`}>
                  <CardContent className="p-0">
                    {/* Header row */}
                    <div className="p-3 md:p-4 cursor-pointer flex items-start gap-3 md:gap-4" onClick={() => setExpandedJob(isExpanded ? null : job.id)}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Badge className={`text-[10px] md:text-xs ${
                            job.status === "completado" ? "bg-success/10 text-success border-success/20"
                              : job.status === "reservado" ? "bg-secondary text-muted-foreground"
                              : "bg-primary/10 text-primary border-primary/20"
                          }`}>
                            {statusSteps[currentIdx].label.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-mono">#{job.id}</span>
                        </div>
                        <h4 className="font-heading font-semibold text-foreground text-sm md:text-base">{job.title}</h4>
                        <div className="flex items-center gap-2 md:gap-4 mt-1 text-xs md:text-sm text-muted-foreground">
                          <span className="flex items-center gap-1 truncate"><MapPinIcon className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{job.location}</span></span>
                        </div>
                        <div className="flex items-center gap-2 md:gap-4 mt-1.5 text-xs text-muted-foreground flex-wrap">
                          <span>{job.date} · {job.time}</span>
                          <span className="font-semibold text-foreground">{formatCurrencyEUR(job.rate)}/h</span>
                          {job.eta && job.status === "en_camino" && (
                            <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">ETA: {job.eta}</Badge>
                          )}
                          {job.status === "completado" && job.invoiceTotal && (
                            <Badge className="bg-success/10 text-success border-success/20 text-[10px]">
                              <FileText className="w-3 h-3 mr-1" /> {formatCurrencyEUR(job.invoiceTotal)}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform shrink-0 mt-1 ${isExpanded ? "rotate-180" : ""}`} />
                    </div>

                    {/* Expanded */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="px-3 md:px-4 pb-4 border-t border-border pt-4">
                            {/* Status stepper - scrollable on mobile */}
                            <div className="overflow-x-auto mb-4 md:mb-6">
                              <div className="flex items-center justify-between min-w-[350px]">
                                {statusSteps.map((step, i) => {
                                  const StepIcon = step.icon;
                                  const isDone = i <= currentIdx;
                                  const isCurrent = i === currentIdx;
                                  return (
                                    <div key={step.key} className="flex items-center flex-1 last:flex-none">
                                      <div className="flex flex-col items-center gap-1.5">
                                        <div className={`w-8 md:w-10 h-8 md:h-10 rounded-xl flex items-center justify-center transition-colors ${
                                          isCurrent ? "bg-primary text-primary-foreground shadow-elegant"
                                            : isDone ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                                        }`}>
                                          <StepIcon className="w-3.5 md:w-4 h-3.5 md:h-4" />
                                        </div>
                                        <span className={`text-[9px] md:text-[10px] font-medium ${isCurrent ? "text-primary font-semibold" : isDone ? "text-foreground" : "text-muted-foreground"}`}>
                                          {step.label}
                                        </span>
                                      </div>
                                      {i < statusSteps.length - 1 && (
                                        <div className={`flex-1 h-0.5 mx-1 md:mx-2 mt-[-18px] rounded-full ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Client + actions */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                                  {job.client.split(" ").map(n => n[0]).join("")}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-foreground">{job.client}</p>
                                  <p className="text-xs text-muted-foreground">Cliente</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <Button size="icon" variant="outline" className="w-9 h-9 rounded-lg"><Phone className="w-4 h-4" /></Button>
                                <Button size="icon" variant="outline" className="w-9 h-9 rounded-lg"><MessageCircle className="w-4 h-4" /></Button>
                                <Button size="sm" variant="outline" className="gap-1.5" onClick={(e) => { e.stopPropagation(); setDetailJob(job.id); }}>
                                  <Eye className="w-3.5 h-3.5" /> Detalle
                                </Button>
                                {job.status !== "completado" && (
                                  <Button size="sm" onClick={(e) => { e.stopPropagation(); advanceStatus(job.id); }}>
                                    {getNextActionLabel(job.status)}
                                  </Button>
                                )}
                              </div>
                            </div>

                            {/* Map placeholder */}
                            {(job.status === "en_camino" || job.status === "en_sitio") && (
                              <div className="mt-4 h-32 md:h-40 rounded-xl bg-accent/50 border border-border flex items-center justify-center">
                                <div className="text-center text-muted-foreground">
                                  <MapPinIcon className="w-6 md:w-8 h-6 md:h-8 mx-auto mb-2 text-primary" />
                                  <p className="text-sm font-medium">Seguimiento en vivo</p>
                                  <p className="text-xs">Mapa disponible con integración GPS</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default JobsPage;
