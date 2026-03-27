import { useState, useRef, useEffect } from "react";
import {
  Send, Plus, Image, Phone, MoreVertical, Shield, CheckCheck,
  Lock, FileText, Wrench, Package, Users, X, Trash2, ArrowLeft,
  CheckCircle2, XCircle, MapPin, Mail, Clock, EyeOff,
  CreditCard, Loader2, AlertTriangle, DollarSign, Receipt
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { ReviewCard } from "@/components/ReviewCard";
import { formatCurrencyEUR } from "@/lib/utils";

interface ChatContact {
  id: string;
  name: string;
  initials: string;
  status: "online" | "offline";
  lastMessage: string;
  time: string;
  unread: number;
  jobId?: string;
  quoteApproved?: boolean;
  completed?: boolean;
}

interface QuoteItem {
  name: string;
  description: string;
  amount: number;
  icon: "wrench" | "package" | "labor";
}

interface Message {
  id: string;
  sender: "professional" | "client" | "system";
  text?: string;
  image?: boolean;
  imageLabel?: string;
  time: string;
  read?: boolean;
  systemType?: "quote" | "quote_approved" | "quote_rejected" | "payment_request" | "payment_processing" | "payment_completed" | "payment_failed" | "review_request" | "review_submitted";
  quoteAmount?: number;
  quoteReason?: string;
  quoteItems?: QuoteItem[];
  quoteStatus?: "pending" | "approved" | "rejected";
  paymentAmount?: number;
  paymentMethod?: string;
  paymentStatus?: "pending" | "processing" | "completed" | "failed";
  reviewSubmitted?: boolean;
  reviewData?: { criteria: { id: string; label: string; rating: number }[]; comment: string; overall: number };
}

const contacts: ChatContact[] = [
  { id: "1", name: "Carlos Méndez", initials: "CM", status: "online", lastMessage: "Perfecto, te espero.", time: "01:20 PM", unread: 1, jobId: "WO-99281", quoteApproved: true },
  { id: "2", name: "Ana García", initials: "AG", status: "offline", lastMessage: "¿A qué hora llega?", time: "Ayer", unread: 0, jobId: "WO-99275", quoteApproved: false },
  { id: "3", name: "Roberto López", initials: "RL", status: "online", lastMessage: "Servicio completado. Gracias.", time: "Lun", unread: 0, jobId: "WO-99270", quoteApproved: false, completed: true },
];

const initialMessages: Message[] = [
  { id: "1", sender: "client", text: "Hola, tengo un problema con el sistema de climatización del piso 4. ¿Puede revisarlo hoy?", time: "12:30" },
  { id: "2", sender: "professional", text: "Claro, estoy revisando el aviso. Puedo llegar a las 14:00. ¿Me puede enviar una foto del equipo?", time: "12:35", read: true },
  { id: "3", sender: "client", image: true, imageLabel: "JPG · 3,1 MB", time: "12:38" },
  { id: "4", sender: "professional", text: "Perfecto, ya identifiqué el modelo. Voy a preparar el presupuesto.", time: "12:42", read: true },
  { id: "5", sender: "system", systemType: "quote", quoteAmount: 170, quoteReason: "Mantenimiento de climatización · Eixample", quoteStatus: "approved", quoteItems: [
    { name: "Diagnóstico", description: "Inspección del sistema", amount: 25, icon: "wrench" },
    { name: "Filtro premium de climatización", description: "Repuesto original", amount: 85, icon: "package" },
    { name: "Mano de Obra (1h)", description: "Técnico especialista", amount: 60, icon: "labor" },
  ], time: "12:45" },
  { id: "5b", sender: "system", systemType: "quote_approved", time: "12:50" },
  { id: "5c", sender: "system", systemType: "payment_completed", paymentAmount: 170, paymentStatus: "completed", paymentMethod: "Visa ****4242", time: "12:55" },
  { id: "5d", sender: "system", systemType: "review_request", time: "13:00" },
  { id: "6", sender: "client", text: "Perfecto, te espero.", time: "13:20" },
];

const iconMap = { wrench: Wrench, package: Package, labor: Users };

const ProfessionalChatPage = () => {
  const [selectedContact, setSelectedContact] = useState("1");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [showQuoteBuilder, setShowQuoteBuilder] = useState(false);
  const [showContacts, setShowContacts] = useState(true);
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([
    { name: "", description: "", amount: 0, icon: "wrench" },
  ]);
  const [quoteService, setQuoteService] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const contact = contacts.find((c) => c.id === selectedContact)!;

  // Check if any quote has been approved
  const quoteApproved = messages.some(
    (m) => m.systemType === "quote_approved" || (m.systemType === "quote" && m.quoteStatus === "approved")
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), sender: "professional", text: message, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), read: false },
    ]);
    setMessage("");
  };

  const handleReviewSubmit = (reviewId: string, review: { criteria: { id: string; rating: number }[]; comment: string; overall: number }) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === reviewId ? {
          ...m,
          systemType: "review_submitted" as const,
          reviewSubmitted: true,
          reviewData: {
            criteria: review.criteria.map((c) => ({
              ...c,
              label: c.id === "clarity" ? "Claridad del pedido" : c.id === "punctuality" ? "Puntualidad" : "Trato y respeto",
            })),
            comment: review.comment,
            overall: review.overall,
          },
        } : m
      )
    );
  };

  const handleSendQuote = () => {
    const validItems = quoteItems.filter((i) => i.name && i.amount > 0);
    if (validItems.length === 0) return;
    const total = validItems.reduce((sum, i) => sum + i.amount, 0);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: "system",
        systemType: "quote",
        quoteAmount: total,
        quoteReason: quoteService || "Presupuesto de servicio",
        quoteItems: validItems,
        quoteStatus: "pending",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setShowQuoteBuilder(false);
    setQuoteItems([{ name: "", description: "", amount: 0, icon: "wrench" }]);
    setQuoteService("");
  };

  const addQuoteItem = () => {
    setQuoteItems((prev) => [...prev, { name: "", description: "", amount: 0, icon: "wrench" }]);
  };

  const updateQuoteItem = (idx: number, field: keyof QuoteItem, value: string | number) => {
    setQuoteItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const removeQuoteItem = (idx: number) => {
    if (quoteItems.length > 1) setQuoteItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSelectContact = (id: string) => {
    setSelectedContact(id);
    if (isMobile) setShowContacts(false);
  };

  const quoteTotal = quoteItems.reduce((sum, i) => sum + (i.amount || 0), 0);

  const showContactList = !isMobile || showContacts;
  const showChat = !isMobile || !showContacts;

  return (
    <div className="flex h-[calc(100vh-8rem)] rounded-xl border border-border overflow-hidden bg-card">
      {/* Contact list */}
      {showContactList && (
        <div className={`${isMobile ? "w-full" : "w-80"} border-r border-border flex flex-col`}>
          <div className="p-4 border-b border-border">
            <h3 className="font-heading font-bold text-foreground">Chats con Clientes</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {contacts.map((c) => (
              <button
                key={c.id}
                onClick={() => handleSelectContact(c.id)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors border-b border-border ${
                  selectedContact === c.id ? "bg-accent/50" : "hover:bg-secondary/50"
                }`}
              >
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-heading font-bold text-sm">{c.initials}</span>
                  </div>
                  {c.status === "online" && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-card" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{c.name}</span>
                    <span className="text-[10px] text-muted-foreground">{c.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{c.lastMessage}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {c.jobId && <span className="text-[10px] text-primary font-mono">#{c.jobId}</span>}
                    {c.completed ? (
                      <Badge className="bg-muted text-muted-foreground border-border text-[8px] px-1.5 py-0">
                        <Lock className="w-2.5 h-2.5 mr-0.5" />FINALIZADO
                      </Badge>
                    ) : c.quoteApproved ? (
                      <Badge className="bg-success/10 text-success border-success/20 text-[8px] px-1.5 py-0">
                        <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />APROBADO
                      </Badge>
                    ) : null}
                  </div>
                </div>
                {c.unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">{c.unread}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat area */}
      {showChat && (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="px-3 md:px-5 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isMobile && (
                <button onClick={() => setShowContacts(true)} className="p-1 rounded-lg hover:bg-secondary">
                  <ArrowLeft className="w-5 h-5 text-foreground" />
                </button>
              )}
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-heading font-bold text-sm">{contact.initials}</span>
                </div>
                {contact.status === "online" && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success rounded-full border-2 border-card" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-foreground truncate">{contact.name}</h4>
                <p className="text-xs text-muted-foreground truncate">
                  {contact.jobId && <span className="font-mono text-primary">#{contact.jobId} · </span>}
                  <span className={contact.status === "online" ? "text-success font-medium" : ""}>{contact.status === "online" ? "DISPONIBLE" : "NO DISPONIBLE"}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" className="w-9 h-9"><Phone className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="w-9 h-9"><MoreVertical className="w-4 h-4" /></Button>
            </div>
          </div>

          {/* Encrypted banner */}
          <div className="px-4 py-1.5 bg-accent/30 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" /> CHAT CIFRADO DE EXTREMO A EXTREMO
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 md:px-5 py-4 space-y-4">
            {messages.map((msg) => {
              // Quote approved system message — reveals client info to professional
              if (msg.systemType === "quote_approved") {
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className="w-full max-w-sm md:max-w-md rounded-xl overflow-hidden border border-success/30 bg-success/[0.03]">
                      <div className="p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                          <CheckCircle2 className="w-6 h-6 text-success" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-success">PRESUPUESTO APROBADO POR EL CLIENTE</span>
                        <p className="text-xs text-muted-foreground mt-1">El cliente ha aprobado tu presupuesto. Ahora tienes acceso a su información de contacto.</p>
                      </div>
                      {/* Client info revealed */}
                      <div className="px-4 pb-4 space-y-2">
                        <div className="p-3 rounded-lg bg-card border border-border">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">DATOS DEL CLIENTE</span>
                          <div className="mt-2 space-y-1.5 text-sm">
                            <p className="flex items-center gap-2 text-foreground"><MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />Carrer d'Aragó 214, Eixample</p>
                            <p className="flex items-center gap-2 text-foreground"><Phone className="w-3.5 h-3.5 text-muted-foreground shrink-0" />+34 612 345 678</p>
                            <p className="flex items-center gap-2 text-foreground"><Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />carlos@email.com</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs">
                            <Phone className="w-3.5 h-3.5" />Llamar
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs">
                            <MapPin className="w-3.5 h-3.5" />Ver mapa
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              }

              // Quote rejected
              if (msg.systemType === "quote_rejected") {
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className="text-center py-3 px-5 border border-dashed border-destructive/30 rounded-xl bg-destructive/[0.03]">
                      <XCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-destructive">PRESUPUESTO RECHAZADO</span>
                      <p className="text-xs text-muted-foreground mt-1">El cliente ha rechazado el presupuesto. Puedes enviar uno nuevo.</p>
                    </div>
                  </motion.div>
                );
              }

              // Payment status cards (read-only for professional)
              if (msg.systemType === "payment_request" || msg.systemType === "payment_processing" || msg.systemType === "payment_completed" || msg.systemType === "payment_failed") {
                const isCompleted = msg.paymentStatus === "completed";
                const isFailed = msg.paymentStatus === "failed";
                const isProcessing = msg.paymentStatus === "processing";

                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className={`w-full max-w-sm md:max-w-md rounded-xl overflow-hidden border ${
                      isCompleted ? "border-success/30 bg-success/[0.03]"
                        : isFailed ? "border-destructive/30 bg-destructive/[0.03]"
                        : isProcessing ? "border-primary/30 bg-primary/[0.03]"
                        : "border-border bg-card"
                    }`}>
                      <div className="p-4 text-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
                          isCompleted ? "bg-success/10" : isFailed ? "bg-destructive/10" : "bg-primary/10"
                        }`}>
                          {isCompleted ? <CheckCircle2 className="w-6 h-6 text-success" /> :
                           isFailed ? <AlertTriangle className="w-6 h-6 text-destructive" /> :
                           isProcessing ? <Loader2 className="w-6 h-6 text-primary animate-spin" /> :
                           <CreditCard className="w-6 h-6 text-primary" />}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          isCompleted ? "text-success" : isFailed ? "text-destructive" : "text-primary"
                        }`}>
                          {isCompleted ? "PAGO RECIBIDO" : isFailed ? "PAGO FALLIDO" : isProcessing ? "CLIENTE PROCESANDO PAGO..." : "PAGO PENDIENTE DEL CLIENTE"}
                        </span>
                        <p className="text-2xl font-heading font-bold text-foreground mt-2">{formatCurrencyEUR(msg.paymentAmount ?? 0)}</p>
                        {isCompleted && (
                          <p className="text-xs text-success mt-1 font-medium">
                            Los fondos estarán disponibles en tu balance en 24-48h
                          </p>
                        )}
                        {!isCompleted && !isFailed && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {isProcessing ? "El cliente está completando el pago..." : "Esperando a que el cliente realice el pago"}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              }

              // Review request / submitted (professional reviews client)
              if (msg.systemType === "review_request" || msg.systemType === "review_submitted") {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <ReviewCard
                      targetName={contact.name}
                      targetInitials={contact.initials}
                      reviewType="client"
                      serviceTitle="Mantenimiento de climatización · Eixample"
                      submitted={msg.reviewSubmitted}
                      submittedData={msg.reviewData}
                      onSubmit={(review) => handleReviewSubmit(msg.id, review)}
                    />
                  </div>
                );
              }

              // Quote card
              if (msg.sender === "system" && msg.systemType === "quote") {
                const isPending = msg.quoteStatus === "pending";
                const isApproved = msg.quoteStatus === "approved";
                const isRejected = msg.quoteStatus === "rejected";

                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className={`w-full max-w-sm md:max-w-md rounded-xl p-3 md:p-4 border ${
                      isApproved ? "border-success/30 bg-success/[0.02]"
                        : isRejected ? "border-destructive/30 bg-destructive/[0.02] opacity-60"
                        : "border-dashed border-primary/30 bg-primary/[0.02]"
                    }`}>
                      <div className="text-center mb-3">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">PRESUPUESTO ENVIADO</span>
                          {isPending && (
                            <Badge className="bg-warning/10 text-warning border-warning/20 text-[9px]">
                              <Clock className="w-2.5 h-2.5 mr-0.5" />ESPERANDO
                            </Badge>
                          )}
                          {isApproved && (
                            <Badge className="bg-success/10 text-success border-success/20 text-[9px]">
                              <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />APROBADO
                            </Badge>
                          )}
                          {isRejected && (
                            <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[9px]">
                              <XCircle className="w-2.5 h-2.5 mr-0.5" />RECHAZADO
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-foreground mt-0.5">{msg.quoteReason}</p>
                      </div>
                      {msg.quoteItems && (
                        <div className="space-y-2 mb-3">
                          {msg.quoteItems.map((item, i) => {
                            const Icon = iconMap[item.icon];
                            return (
                              <div key={i} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                                  <span className="text-foreground truncate">{item.name}</span>
                                </div>
                                <span className="font-semibold text-foreground ml-2">{formatCurrencyEUR(item.amount)}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="pt-2 border-t border-border text-center">
                        <span className="text-xs text-muted-foreground">TOTAL</span>
                        <p className="text-xl md:text-2xl font-heading font-bold text-primary">{formatCurrencyEUR(msg.quoteAmount ?? 0)}</p>
                      </div>

                      {/* Pending notice for professional */}
                      {isPending && (
                        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-warning">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="font-medium">Esperando aprobación del cliente</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const isPro = msg.sender === "professional";
              return (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`flex ${isPro ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[80%] md:max-w-[65%]">
                    {msg.image ? (
                      <div className="rounded-xl overflow-hidden border border-border bg-muted">
                        <div className="w-48 md:w-64 h-36 md:h-48 bg-gradient-to-br from-muted to-accent flex items-center justify-center">
                          <Image className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div className="px-3 py-1.5 text-xs text-muted-foreground text-right">{msg.imageLabel}</div>
                      </div>
                    ) : (
                      <div className={`px-3 md:px-4 py-2.5 md:py-3 rounded-2xl text-sm ${
                        isPro ? "bg-primary text-primary-foreground rounded-br-md" : "bg-card border border-border text-foreground rounded-bl-md"
                      }`}>
                        {msg.text}
                      </div>
                    )}
                    <div className={`flex items-center gap-1 mt-1 ${isPro ? "justify-end" : ""}`}>
                      <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                      {isPro && msg.read && <CheckCheck className="w-3 h-3 text-primary" />}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Info banner when quote not approved */}
          {!quoteApproved && (
            <div className="px-4 py-2 bg-warning/5 border-t border-warning/20 flex items-center justify-center gap-2">
              <EyeOff className="w-3.5 h-3.5 text-warning shrink-0" />
              <span className="text-[10px] md:text-xs text-warning font-medium">
                La información de contacto del cliente se revelará al aprobar el presupuesto
              </span>
            </div>
          )}

          {/* Quote builder overlay */}
          <AnimatePresence>
            {showQuoteBuilder && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-border bg-card overflow-hidden"
              >
                <div className="p-3 md:p-4 max-h-80 overflow-y-auto">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-heading font-bold text-sm text-foreground flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" /> Crear Presupuesto
                    </h4>
                    <button onClick={() => setShowQuoteBuilder(false)} className="p-1 hover:bg-secondary rounded-md text-muted-foreground">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    value={quoteService}
                    onChange={(e) => setQuoteService(e.target.value)}
                    placeholder="Nombre del servicio"
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-ring"
                  />

                  <div className="space-y-2 mb-3">
                    {quoteItems.map((item, i) => (
                      <div key={i} className="flex flex-wrap md:flex-nowrap items-center gap-2">
                        <select
                          value={item.icon}
                          onChange={(e) => updateQuoteItem(i, "icon", e.target.value)}
                          className="w-16 md:w-20 px-2 py-1.5 rounded-md border border-input bg-background text-xs focus:outline-none"
                        >
                          <option value="wrench">🔧</option>
                          <option value="package">📦</option>
                          <option value="labor">👷</option>
                        </select>
                        <input
                          value={item.name}
                          onChange={(e) => updateQuoteItem(i, "name", e.target.value)}
                          placeholder="Concepto"
                          className="flex-1 min-w-[80px] px-2 py-1.5 rounded-md border border-input bg-background text-xs focus:outline-none"
                        />
                        <input
                          value={item.description}
                          onChange={(e) => updateQuoteItem(i, "description", e.target.value)}
                          placeholder="Descripción"
                          className="flex-1 min-w-[80px] px-2 py-1.5 rounded-md border border-input bg-background text-xs focus:outline-none hidden md:block"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">€</span>
                          <input
                            type="number"
                            value={item.amount || ""}
                            onChange={(e) => updateQuoteItem(i, "amount", parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="w-16 px-2 py-1.5 rounded-md border border-input bg-background text-xs text-right focus:outline-none"
                          />
                        </div>
                        <button onClick={() => removeQuoteItem(i)} className="p-1 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button onClick={addQuoteItem} className="text-xs text-primary hover:underline flex items-center gap-1 mb-3">
                    <Plus className="w-3 h-3" /> Añadir concepto
                  </button>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div>
                      <span className="text-xs text-muted-foreground">Total:</span>
                      <span className="text-lg font-heading font-bold text-primary ml-2">{formatCurrencyEUR(quoteTotal)}</span>
                    </div>
                    <Button size="sm" onClick={handleSendQuote} className="gap-1.5" disabled={quoteTotal === 0}>
                      <Send className="w-3.5 h-3.5" /> Enviar
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="p-3 md:p-4 border-t border-border">
            {contact.completed ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Lock className="w-4 h-4" />
                  <span className="text-sm font-medium">Chat finalizado — Servicio completado</span>
                </div>
                <p className="text-xs text-muted-foreground text-center max-w-sm">
                  El cliente deberá enviar una nueva solicitud para volver a contactarte a través de la plataforma.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="outline" className="w-10 h-10 shrink-0" onClick={() => setShowQuoteBuilder(!showQuoteBuilder)}>
                    <Plus className="w-5 h-5" />
                  </Button>
                  {!showQuoteBuilder && !isMobile && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 gap-1.5 text-xs"
                      onClick={() => setShowQuoteBuilder(true)}
                    >
                      <FileText className="w-3.5 h-3.5" /> Presupuesto
                    </Button>
                  )}
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Escribir mensaje..."
                    className="flex-1 px-3 md:px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <Button size="icon" onClick={handleSend} className="w-10 h-10 shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalChatPage;
