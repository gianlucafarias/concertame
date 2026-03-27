import { useState } from "react";
import {
  Search, Send, Eye, Clock, CheckCircle2, AlertTriangle, MessageCircle,
  CreditCard, UserX, HelpCircle, ArrowLeft, X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type TicketStatus = "open" | "in_review" | "resolved";
type TicketCategory = "payment" | "report_professional" | "report_client" | "technical" | "other";

interface Ticket {
  id: string;
  category: TicketCategory;
  subject: string;
  userName: string;
  userRole: "client" | "professional";
  status: TicketStatus;
  createdAt: string;
  messages: { from: "user" | "support"; text: string; time: string }[];
}

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  open: { label: "Abierto", color: "text-warning", bg: "bg-warning/10", icon: Clock },
  in_review: { label: "En revisión", color: "text-primary", bg: "bg-primary/10", icon: Eye },
  resolved: { label: "Resuelto", color: "text-success", bg: "bg-success/10", icon: CheckCircle2 },
};

const categoryConfig: Record<TicketCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  payment: { label: "Pago", icon: CreditCard, color: "text-warning", bg: "bg-warning/10" },
  report_professional: { label: "Reporte Prof.", icon: UserX, color: "text-destructive", bg: "bg-destructive/10" },
  report_client: { label: "Reporte Cliente", icon: UserX, color: "text-destructive", bg: "bg-destructive/10" },
  technical: { label: "Técnico", icon: AlertTriangle, color: "text-primary", bg: "bg-primary/10" },
  other: { label: "Otro", icon: HelpCircle, color: "text-muted-foreground", bg: "bg-secondary" },
};

const mockTickets: Ticket[] = [
  { id: "TK-001", category: "payment", subject: "Cobro duplicado en servicio", userName: "Alejandro Ruiz", userRole: "client", status: "in_review", createdAt: "Hace 2 días",
    messages: [
      { from: "user", text: `Me cobraron dos veces ${formatCurrencyEUR(145)} por el servicio de fontanería.`, time: "05 Mar, 14:20" },
      { from: "support", text: "Estamos revisando el cargo. Te actualizaremos pronto.", time: "05 Mar, 15:45" },
    ]},
  { id: "TK-002", category: "report_professional", subject: "Profesional no se presentó", userName: "Ana García", userRole: "client", status: "open", createdAt: "Hoy",
    messages: [
      { from: "user", text: "Juan Pérez no vino a la cita de las 10 AM.", time: "Hoy, 11:30" },
    ]},
  { id: "TK-003", category: "technical", subject: "Error al cargar fotos en chat", userName: "Marcus V.", userRole: "professional", status: "resolved", createdAt: "Hace 5 días",
    messages: [
      { from: "user", text: "No puedo enviar fotos por el chat.", time: "01 Mar, 09:00" },
      { from: "support", text: "Bug corregido. Ya puedes enviar fotos.", time: "03 Mar, 10:15" },
    ]},
  { id: "TK-004", category: "report_client", subject: "Cliente agresivo", userName: "Marta Sánchez", userRole: "professional", status: "open", createdAt: "Ayer",
    messages: [
      { from: "user", text: "El cliente Roberto López fue verbalmente agresivo durante el servicio.", time: "Ayer, 16:00" },
    ]},
  { id: "TK-005", category: "payment", subject: "No recibí el pago", userName: "Carlos Méndez", userRole: "professional", status: "in_review", createdAt: "Hace 3 días",
    messages: [
      { from: "user", text: "Completé el servicio hace 5 días y no he recibido el pago.", time: "02 Mar, 10:00" },
      { from: "support", text: "Estamos verificando con el equipo de pagos.", time: "02 Mar, 14:30" },
    ]},
];

const AdminTickets = () => {
  const [tickets, setTickets] = useState(mockTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");

  const filtered = tickets.filter(t => {
    const matchSearch = t.subject.toLowerCase().includes(search.toLowerCase()) || t.userName.toLowerCase().includes(search.toLowerCase()) || t.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleReply = () => {
    if (!reply.trim() || !selected) return;
    setTickets(prev => prev.map(t =>
      t.id === selected.id
        ? { ...t, messages: [...t.messages, { from: "support" as const, text: reply, time: "Ahora" }], status: "in_review" as TicketStatus }
        : t
    ));
    setSelected(prev => prev ? { ...prev, messages: [...prev.messages, { from: "support", text: reply, time: "Ahora" }], status: "in_review" } : null);
    setReply("");
  };

  const changeStatus = (id: string, status: TicketStatus) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
  };

  if (selected) {
    const st = statusConfig[selected.status];
    const cat = categoryConfig[selected.category];
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Volver a tickets
        </button>

        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="text-xs font-mono text-muted-foreground">{selected.id}</span>
            <Badge className={`${st.bg} ${st.color} border-0 text-[10px]`}>{st.label}</Badge>
            <Badge className={`${cat.bg} ${cat.color} border-0 text-[10px]`}>{cat.label}</Badge>
            <Badge variant="outline" className="text-[10px]">{selected.userRole === "client" ? "Cliente" : "Profesional"}: {selected.userName}</Badge>
          </div>
          <h3 className="font-heading font-bold text-foreground">{selected.subject}</h3>
          <p className="text-xs text-muted-foreground mt-1">Creado: {selected.createdAt}</p>

          <div className="flex gap-2 mt-3">
            {(["open", "in_review", "resolved"] as TicketStatus[]).map(s => (
              <Button key={s} size="sm" variant={selected.status === s ? "default" : "outline"} className="text-xs h-7"
                onClick={() => changeStatus(selected.id, s)}>
                {statusConfig[s].label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {selected.messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.from === "user" ? "justify-start" : "justify-end"}`}>
              <div className={`max-w-[80%] p-3 rounded-xl text-sm ${
                msg.from === "user" ? "bg-secondary text-foreground rounded-bl-sm" : "bg-primary text-primary-foreground rounded-br-sm"
              }`}>
                <span className="text-[10px] font-semibold opacity-70 block mb-1">
                  {msg.from === "user" ? selected.userName : "Admin Concertame"}
                </span>
                <p>{msg.text}</p>
                <span className={`text-[9px] block mt-1 ${msg.from === "user" ? "text-muted-foreground" : "opacity-60"}`}>{msg.time}</span>
              </div>
            </div>
          ))}
        </div>

        {selected.status !== "resolved" && (
          <div className="flex gap-2">
            <Textarea placeholder="Escribe una respuesta como admin..." value={reply} onChange={e => setReply(e.target.value)} rows={2} className="flex-1" />
            <Button onClick={handleReply} disabled={!reply.trim()} className="self-end gap-2">
              <Send className="w-4 h-4" /> Enviar
            </Button>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar tickets..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-10 rounded-xl" />
        </div>
        <div className="flex gap-1.5">
          {[
            { id: "all" as const, label: "Todos" },
            { id: "open" as const, label: "Abiertos" },
            { id: "in_review" as const, label: "En revisión" },
            { id: "resolved" as const, label: "Resueltos" },
          ].map(f => (
            <button key={f.id} onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === f.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-foreground">{tickets.length}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-warning">{tickets.filter(t => t.status === "open").length}</p>
          <p className="text-[10px] text-muted-foreground">Abiertos</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-primary">{tickets.filter(t => t.status === "in_review").length}</p>
          <p className="text-[10px] text-muted-foreground">En revisión</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-success">{tickets.filter(t => t.status === "resolved").length}</p>
          <p className="text-[10px] text-muted-foreground">Resueltos</p>
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map(ticket => {
          const st = statusConfig[ticket.status];
          const cat = categoryConfig[ticket.category];
          return (
            <motion.div key={ticket.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="p-4 rounded-xl bg-card border border-border hover:shadow-elegant transition-shadow cursor-pointer"
              onClick={() => setSelected(ticket)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${cat.bg} flex items-center justify-center shrink-0`}>
                  <cat.icon className={`w-4 h-4 ${cat.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                    <Badge className={`${st.bg} ${st.color} border-0 text-[10px] px-1.5 py-0`}>{st.label}</Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-0.5">{ticket.subject}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {ticket.userRole === "client" ? "Cliente" : "Profesional"}: {ticket.userName} · {ticket.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MessageCircle className="w-3.5 h-3.5" /> {ticket.messages.length}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminTickets;
