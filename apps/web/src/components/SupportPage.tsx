import { useState } from "react";
import {
  AlertTriangle, CreditCard, UserX, HelpCircle, Send, Clock,
  CheckCircle2, Eye, ChevronRight, Plus, ArrowLeft, MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type TicketStatus = "open" | "in_review" | "resolved";
type TicketCategory = "payment" | "report_professional" | "report_client" | "technical" | "other";
type View = "list" | "new" | "detail";

interface Ticket {
  id: string;
  category: TicketCategory;
  subject: string;
  description: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: { from: "user" | "support"; text: string; time: string }[];
}

const categoryConfig: Record<TicketCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  payment: { label: "Problema con pago", icon: CreditCard, color: "text-warning", bg: "bg-warning/10" },
  report_professional: { label: "Reportar profesional", icon: UserX, color: "text-destructive", bg: "bg-destructive/10" },
  report_client: { label: "Reportar cliente", icon: UserX, color: "text-destructive", bg: "bg-destructive/10" },
  technical: { label: "Problema técnico", icon: AlertTriangle, color: "text-primary", bg: "bg-primary/10" },
  other: { label: "Otro", icon: HelpCircle, color: "text-muted-foreground", bg: "bg-secondary" },
};

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  open: { label: "Abierto", color: "text-warning", bg: "bg-warning/10", icon: Clock },
  in_review: { label: "En revisión", color: "text-primary", bg: "bg-primary/10", icon: Eye },
  resolved: { label: "Resuelto", color: "text-success", bg: "bg-success/10", icon: CheckCircle2 },
};

const mockTickets: Ticket[] = [
  {
    id: "TK-001", category: "payment", subject: "Cobro duplicado en servicio de fontanería",
    description: `Me cobraron dos veces por el servicio realizado el 5 de marzo. El importe de ${formatCurrencyEUR(145)} aparece duplicado en mi tarjeta.`,
    status: "in_review", createdAt: "Hace 2 días", updatedAt: "Hace 1 hora",
    messages: [
      { from: "user", text: `Me cobraron dos veces por el servicio realizado el 5 de marzo. El importe de ${formatCurrencyEUR(145)} aparece duplicado.`, time: "05 Mar, 14:20" },
      { from: "support", text: "Hemos recibido tu reporte. Estamos revisando el cargo con nuestro equipo de pagos. Te actualizaremos en las próximas 24 horas.", time: "05 Mar, 15:45" },
      { from: "user", text: "Gracias, quedo atento.", time: "05 Mar, 16:00" },
    ],
  },
  {
    id: "TK-002", category: "report_professional", subject: "Profesional no se presentó a la cita",
    description: "El profesional Juan Pérez no se presentó a la cita programada para las 10:00 AM y no contestó llamadas.",
    status: "open", createdAt: "Hoy", updatedAt: "Hoy",
    messages: [
      { from: "user", text: "El profesional Juan Pérez no se presentó a la cita programada para las 10:00 AM y no contestó llamadas ni mensajes.", time: "Hoy, 11:30" },
    ],
  },
  {
    id: "TK-003", category: "technical", subject: "No puedo cargar fotos en el chat",
    description: "Al intentar enviar fotos por el chat, la app muestra un error.",
    status: "resolved", createdAt: "Hace 5 días", updatedAt: "Hace 3 días",
    messages: [
      { from: "user", text: "Al intentar enviar fotos por el chat sale error.", time: "01 Mar, 09:00" },
      { from: "support", text: "Hemos identificado el problema. Era un bug en el procesamiento de imágenes. Ya fue corregido.", time: "03 Mar, 10:15" },
    ],
  },
];

interface SupportPageProps {
  role: "user" | "professional";
}

const SupportPage = ({ role }: SupportPageProps) => {
  const [view, setView] = useState<View>("list");
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");

  // New ticket form
  const [newCategory, setNewCategory] = useState<TicketCategory | null>(null);
  const [newSubject, setNewSubject] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [replyText, setReplyText] = useState("");

  const filteredTickets = statusFilter === "all" ? tickets : tickets.filter(t => t.status === statusFilter);

  const categories = Object.entries(categoryConfig).filter(([key]) => {
    if (role === "user") return key !== "report_client";
    return key !== "report_professional";
  });

  const handleSubmitTicket = () => {
    if (!newCategory || !newSubject.trim() || !newDescription.trim()) return;
    const ticket: Ticket = {
      id: `TK-${String(tickets.length + 1).padStart(3, "0")}`,
      category: newCategory,
      subject: newSubject,
      description: newDescription,
      status: "open",
      createdAt: "Ahora",
      updatedAt: "Ahora",
      messages: [{ from: "user", text: newDescription, time: "Ahora" }],
    };
    setTickets(prev => [ticket, ...prev]);
    setNewCategory(null);
    setNewSubject("");
    setNewDescription("");
    setView("list");
  };

  const handleReply = () => {
    if (!replyText.trim() || !selectedTicket) return;
    const updated = tickets.map(t =>
      t.id === selectedTicket.id
        ? { ...t, messages: [...t.messages, { from: "user" as const, text: replyText, time: "Ahora" }], updatedAt: "Ahora" }
        : t
    );
    setTickets(updated);
    setSelectedTicket(updated.find(t => t.id === selectedTicket.id) || null);
    setReplyText("");
  };

  const renderList = () => (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading font-bold text-xl text-foreground">Centro de Soporte</h2>
          <p className="text-sm text-muted-foreground mt-0.5">¿Necesitas ayuda? Crea un ticket y nuestro equipo lo revisará.</p>
        </div>
        <Button onClick={() => setView("new")} className="gap-2">
          <Plus className="w-4 h-4" /> Nuevo Ticket
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: "all" as const, label: "Todos" },
          { id: "open" as const, label: "Abiertos" },
          { id: "in_review" as const, label: "En revisión" },
          { id: "resolved" as const, label: "Resueltos" },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setStatusFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === f.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Ticket list */}
      {filteredTickets.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-border bg-card">
          <HelpCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No hay tickets en esta categoría</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTickets.map((ticket) => {
            const cat = categoryConfig[ticket.category];
            const st = statusConfig[ticket.status];
            return (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-card border border-border hover:shadow-elegant transition-shadow cursor-pointer"
                onClick={() => { setSelectedTicket(ticket); setView("detail"); }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-lg ${cat.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <cat.icon className={`w-4 h-4 ${cat.color}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                        <Badge className={`${st.bg} ${st.color} border-0 text-[10px] px-1.5 py-0`}>
                          {st.label}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-foreground mt-1 truncate">{ticket.subject}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{cat.label} · {ticket.updatedAt}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderNew = () => (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => setView("list")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver a tickets
      </button>

      <div>
        <h2 className="font-heading font-bold text-xl text-foreground">Crear Ticket de Soporte</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Describe tu problema y te responderemos lo antes posible.</p>
      </div>

      {/* Category selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Categoría del problema</label>
        <div className="grid grid-cols-2 gap-2">
          {categories.map(([key, config]) => (
            <button
              key={key}
              onClick={() => setNewCategory(key as TicketCategory)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                newCategory === key
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-secondary/30"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center`}>
                  <config.icon className={`w-4 h-4 ${config.color}`} />
                </div>
                <span className="text-sm font-medium text-foreground">{config.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Subject */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Asunto</label>
        <Input
          placeholder="Describe brevemente el problema"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
          maxLength={120}
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Descripción detallada</label>
        <Textarea
          placeholder="Explica con detalle lo que sucedió. Incluye fechas, montos, nombres si aplica..."
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          rows={5}
          maxLength={2000}
        />
        <p className="text-[10px] text-muted-foreground text-right">{newDescription.length}/2000</p>
      </div>

      <Button
        onClick={handleSubmitTicket}
        disabled={!newCategory || !newSubject.trim() || !newDescription.trim()}
        className="w-full gap-2"
      >
        <Send className="w-4 h-4" /> Enviar Ticket
      </Button>
    </div>
  );

  const renderDetail = () => {
    if (!selectedTicket) return null;
    const cat = categoryConfig[selectedTicket.category];
    const st = statusConfig[selectedTicket.status];

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <button onClick={() => setView("list")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver a tickets
        </button>

        {/* Ticket header */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="text-xs font-mono text-muted-foreground">{selectedTicket.id}</span>
            <Badge className={`${st.bg} ${st.color} border-0 text-[10px] px-1.5 py-0`}>{st.label}</Badge>
            <Badge className={`${cat.bg} ${cat.color} border-0 text-[10px] px-1.5 py-0`}>{cat.label}</Badge>
          </div>
          <h3 className="font-heading font-bold text-foreground">{selectedTicket.subject}</h3>
          <p className="text-xs text-muted-foreground mt-1">Creado: {selectedTicket.createdAt} · Última actualización: {selectedTicket.updatedAt}</p>
        </div>

        {/* Conversation */}
        <div className="space-y-3">
          {selectedTicket.messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] p-3 rounded-xl ${
                msg.from === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-secondary text-foreground rounded-bl-sm"
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-semibold opacity-80">
                    {msg.from === "user" ? "Tú" : "Soporte Concertame"}
                  </span>
                </div>
                <p className="text-sm">{msg.text}</p>
                <span className={`text-[10px] block mt-1 ${msg.from === "user" ? "opacity-70" : "text-muted-foreground"}`}>{msg.time}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Reply */}
        {selectedTicket.status !== "resolved" && (
          <div className="flex gap-2">
            <Input
              placeholder="Escribe una respuesta..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleReply()}
              className="flex-1"
            />
            <Button onClick={handleReply} disabled={!replyText.trim()} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        )}

        {selectedTicket.status === "resolved" && (
          <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-center">
            <CheckCircle2 className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-sm font-medium text-success">Ticket resuelto</p>
            <p className="text-xs text-muted-foreground mt-0.5">Si el problema persiste, puedes crear un nuevo ticket.</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        {view === "list" && renderList()}
        {view === "new" && renderNew()}
        {view === "detail" && renderDetail()}
      </motion.div>
    </AnimatePresence>
  );
};

export default SupportPage;
