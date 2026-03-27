import { useState, useRef, useEffect } from "react";
import {
  Send, Plus, Image, Phone, MoreVertical, Shield, Check, CheckCheck,
  Lock, ArrowLeft, CheckCircle2, XCircle, MapPin, Mail, Clock,
  CreditCard, Loader2, AlertTriangle, DollarSign, Receipt
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { ReviewCard } from "@/components/ReviewCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatCurrencyEUR } from "@/lib/utils";

interface ChatContact {
  id: string;
  name: string;
  initials: string;
  status: "online" | "offline";
  lastMessage: string;
  time: string;
  unread: number;
  verified: boolean;
  completed?: boolean;
}

export interface UserChatContactSeed {
  id: string;
  initials: string;
  name: string;
  specialty?: string;
  verified: boolean;
}

interface QuoteItem {
  name: string;
  description: string;
  amount: number;
  icon: "wrench" | "package" | "labor";
}

interface Message {
  id: string;
  sender: "user" | "professional" | "system";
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

const defaultContacts: ChatContact[] = [
  { id: "1", name: "Marc V.", initials: "MV", status: "online", lastMessage: "Perfecto, nos vemos a las 14:00.", time: "13:20", unread: 0, verified: true },
  { id: "2", name: "Juan Pérez", initials: "JP", status: "offline", lastMessage: "El trabajo está terminado.", time: "Ayer", unread: 0, verified: true, completed: true },
  { id: "3", name: "Marta Sánchez", initials: "MS", status: "online", lastMessage: "Le envío el presupuesto.", time: "Lun", unread: 2, verified: false },
];

const chatMessages: Message[] = [
  { id: "1", sender: "professional", text: "Hola, estoy revisando el aviso. Puedo llegar a las 14:00. Envíame una foto de la fuga para llevar los repuestos correctos.", time: "13:14" },
  { id: "2", sender: "user", text: "Sí, dame un segundo.", time: "13:15", read: true },
  { id: "3", sender: "user", image: true, imageLabel: "JPG · 2,4 MB", time: "13:16", read: true },
  { id: "4", sender: "system", systemType: "quote", quoteAmount: 145, quoteReason: "Reparación del sistema hidráulico", quoteStatus: "pending", quoteItems: [
    { name: "Diagnóstico Inicial", description: "Evaluación técnica", amount: 25, icon: "wrench" },
    { name: "Repuesto Válvula X-2", description: "Componente original", amount: 60, icon: "package" },
    { name: "Mano de Obra (1.5h)", description: "Especialista Senior", amount: 60, icon: "labor" },
  ], time: "13:17" },
];

// Icons for quote items
import { Wrench, Package, Users } from "lucide-react";
const iconMap = { wrench: Wrench, package: Package, labor: Users };

interface UserChatPageProps {
  initialContact?: UserChatContactSeed | null;
}

const UserChatPage = ({ initialContact = null }: UserChatPageProps) => {
  const contacts = initialContact
    ? [
        {
          id: initialContact.id,
          name: initialContact.name,
          initials: initialContact.initials,
          status: "online" as const,
          lastMessage: initialContact.specialty
            ? `${initialContact.specialty} · Inicia la conversación`
            : "Inicia la conversación",
          time: "Ahora",
          unread: 0,
          verified: initialContact.verified,
        },
        ...defaultContacts.filter((contact) => contact.id !== initialContact.id),
      ]
    : defaultContacts;
  const [selectedContact, setSelectedContact] = useState<string>(initialContact?.id ?? contacts[0]?.id ?? "1");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(chatMessages);
  const [showContacts, setShowContacts] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!initialContact) return;
    setSelectedContact(initialContact.id);
    if (isMobile) setShowContacts(false);
  }, [initialContact, isMobile]);

  const contact = contacts.find((c) => c.id === selectedContact)!;

  // Check if any quote has been approved in this conversation
  const quoteApproved = messages.some((m) => m.systemType === "quote" && m.quoteStatus === "approved");

  const handleSend = () => {
    if (!message.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), sender: "user", text: message, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), read: false },
    ]);
    setMessage("");
  };

  const handleApproveQuote = (quoteId: string) => {
    const quote = messages.find((m) => m.id === quoteId);
    setMessages((prev) => {
      const updated = prev.map((m) =>
        m.id === quoteId ? { ...m, quoteStatus: "approved" as const } : m
      );
      updated.push({
        id: Date.now().toString(),
        sender: "system",
        systemType: "quote_approved",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      // Add payment request after approval
      updated.push({
        id: (Date.now() + 1).toString(),
        sender: "system",
        systemType: "payment_request",
        paymentAmount: quote?.quoteAmount || 0,
        paymentStatus: "pending",
        paymentMethod: "Visa ****4242",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      return updated;
    });
  };

  const handlePayment = (paymentId: string) => {
    // Set to processing
    setMessages((prev) =>
      prev.map((m) =>
        m.id === paymentId ? { ...m, paymentStatus: "processing" as const, systemType: "payment_processing" as const } : m
      )
    );
    // Simulate processing delay
    setTimeout(() => {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === paymentId ? { ...m, paymentStatus: "completed" as const, systemType: "payment_completed" as const } : m
        );
        updated.push({
          id: Date.now().toString(),
          sender: "system",
          text: "✅ Pago recibido exitosamente. El profesional ha sido notificado y confirmará la fecha de servicio.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        });
        // Add review request after a short delay
        updated.push({
          id: (Date.now() + 1).toString(),
          sender: "system",
          systemType: "review_request",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        });
        return updated;
      });
    }, 2500);
  };

  const handleReviewSubmit = (reviewId: string, review: { criteria: { id: string; rating: number }[]; comment: string; overall: number }) => {
    setMessages((prev) => {
      const updated = prev.map((m) =>
        m.id === reviewId ? {
          ...m,
          systemType: "review_submitted" as const,
          reviewSubmitted: true,
          reviewData: {
            criteria: review.criteria.map((c) => ({
              ...c,
              label: c.id === "quality" ? "Calidad del trabajo" : c.id === "punctuality" ? "Puntualidad" : c.id === "communication" ? "Comunicación" : "Precio justo",
            })),
            comment: review.comment,
            overall: review.overall,
          },
        } : m
      );
      return updated;
    });
  };

  const handleRejectQuote = (quoteId: string) => {
    setMessages((prev) => {
      const updated = prev.map((m) =>
        m.id === quoteId ? { ...m, quoteStatus: "rejected" as const } : m
      );
      updated.push({
        id: Date.now().toString(),
        sender: "system",
        systemType: "quote_rejected",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      return updated;
    });
  };

  const handleSelectContact = (id: string) => {
    setSelectedContact(id);
    if (isMobile) setShowContacts(false);
  };

  const showContactList = !isMobile || showContacts;
  const showChat = !isMobile || !showContacts;

  return (
    <div className={`flex overflow-hidden bg-card ${isMobile ? "h-[calc(100vh-7.5rem)]" : "h-[calc(100vh-8rem)] rounded-xl border border-border"}`}>
      {/* Contact list */}
      {showContactList && (
        <div className={`${isMobile ? "w-full" : "w-80"} border-r border-border flex flex-col`}>
          <div className="p-4 border-b border-border">
            <h3 className="font-heading font-bold text-foreground">Mensajes</h3>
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
                     <span className="text-sm font-semibold text-foreground flex items-center gap-1">
                       {c.name}
                       {c.verified && <Shield className="w-3.5 h-3.5 text-success" />}
                     </span>
                     <span className="text-[10px] text-muted-foreground">{c.time}</span>
                   </div>
                   <p className="text-xs text-muted-foreground truncate mt-0.5">{c.lastMessage}</p>
                   {c.completed && (
                     <Badge className="bg-muted text-muted-foreground border-border text-[8px] px-1.5 py-0 mt-0.5 w-fit">
                       <Lock className="w-2.5 h-2.5 mr-0.5" />FINALIZADO
                     </Badge>
                   )}
                </div>
                {c.unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {c.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat area */}
      {showChat && (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="px-4 md:px-5 py-3 border-b border-border flex items-center justify-between">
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
              <div>
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  {contact.name}
                  {contact.verified && <Shield className="w-4 h-4 text-success" />}
                </h4>
                <p className="text-xs text-muted-foreground">
                  ID: #88219 · <span className="text-success font-medium">{contact.status === "online" ? "DISPONIBLE" : "NO DISPONIBLE"}</span>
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
              <Lock className="w-3 h-3" /> CANAL CIFRADO DE EXTREMO A EXTREMO
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 md:px-5 py-4 space-y-4">
            <div className="text-center">
              <span className="text-xs text-muted-foreground bg-secondary px-3 py-1 rounded-full">Hoy, 12 oct</span>
            </div>

            {messages.map((msg) => {
              // Quote approved system message
              if (msg.systemType === "quote_approved") {
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className="w-full max-w-sm md:max-w-md rounded-xl overflow-hidden border border-success/30 bg-success/[0.03]">
                      <div className="p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                          <CheckCircle2 className="w-6 h-6 text-success" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-success">PRESUPUESTO APROBADO</span>
                        <p className="text-xs text-muted-foreground mt-1">Has aprobado el presupuesto. El profesional ahora tiene acceso a tu información de contacto y dirección.</p>
                      </div>
                      {/* Contact info revealed */}
                      <div className="px-4 pb-4 space-y-2">
                        <div className="p-3 rounded-lg bg-card border border-border">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">INFORMACIÓN COMPARTIDA</span>
                          <div className="mt-2 space-y-1.5 text-sm">
                            <p className="flex items-center gap-2 text-foreground"><MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />Calle Mayor 12, 28013 Madrid</p>
                            <p className="flex items-center gap-2 text-foreground"><Phone className="w-3.5 h-3.5 text-muted-foreground shrink-0" />+34 612 345 678</p>
                            <p className="flex items-center gap-2 text-foreground"><Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />alejandro@email.com</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              }

              // Quote rejected system message
              if (msg.systemType === "quote_rejected") {
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className="text-center py-3 px-5 border border-dashed border-destructive/30 rounded-xl bg-destructive/[0.03]">
                      <XCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-destructive">PRESUPUESTO RECHAZADO</span>
                      <p className="text-xs text-muted-foreground mt-1">Puedes solicitar un nuevo presupuesto al profesional.</p>
                    </div>
                  </motion.div>
                );
              }

              // Review request / submitted
              if (msg.systemType === "review_request" || msg.systemType === "review_submitted") {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <ReviewCard
                      targetName={contact.name}
                      targetInitials={contact.initials}
                      reviewType="professional"
                      serviceTitle="Reparación Sistema Hidráulico"
                      submitted={msg.reviewSubmitted}
                      submittedData={msg.reviewData}
                      onSubmit={(review) => handleReviewSubmit(msg.id, review)}
                    />
                  </div>
                );
              }

              // Payment request / processing / completed / failed
              if (msg.systemType === "payment_request" || msg.systemType === "payment_processing" || msg.systemType === "payment_completed" || msg.systemType === "payment_failed") {
                const isPending = msg.paymentStatus === "pending";
                const isProcessing = msg.paymentStatus === "processing";
                const isCompleted = msg.paymentStatus === "completed";
                const isFailed = msg.paymentStatus === "failed";

                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                    <div className={`w-full max-w-sm md:max-w-md rounded-xl overflow-hidden border ${
                      isCompleted ? "border-success/30 bg-success/[0.03]"
                        : isFailed ? "border-destructive/30 bg-destructive/[0.03]"
                        : isProcessing ? "border-primary/30 bg-primary/[0.03]"
                        : "border-primary/30 bg-card"
                    }`}>
                      {/* Header */}
                      <div className="p-4 text-center border-b border-border">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
                          isCompleted ? "bg-success/10" : isFailed ? "bg-destructive/10" : isProcessing ? "bg-primary/10" : "bg-primary/10"
                        }`}>
                          {isCompleted ? <CheckCircle2 className="w-6 h-6 text-success" /> :
                           isFailed ? <AlertTriangle className="w-6 h-6 text-destructive" /> :
                           isProcessing ? <Loader2 className="w-6 h-6 text-primary animate-spin" /> :
                           <CreditCard className="w-6 h-6 text-primary" />}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          isCompleted ? "text-success" : isFailed ? "text-destructive" : "text-primary"
                        }`}>
                          {isCompleted ? "PAGO COMPLETADO" : isFailed ? "PAGO FALLIDO" : isProcessing ? "PROCESANDO PAGO..." : "PAGO REQUERIDO"}
                        </span>
                      </div>

                      {/* Amount */}
                      <div className="p-4">
                        <div className="text-center mb-4">
                          <p className="text-xs text-muted-foreground mb-1">Total a pagar</p>
                          <p className={`text-2xl md:text-3xl font-heading font-bold ${isCompleted ? "text-success" : "text-foreground"}`}>
                            {formatCurrencyEUR(msg.paymentAmount ?? 0)}
                          </p>
                        </div>

                        {/* Payment method */}
                        <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-accent/30 mb-3">
                          <CreditCard className="w-5 h-5 text-muted-foreground shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{msg.paymentMethod}</p>
                            <p className="text-xs text-muted-foreground">Tarjeta principal</p>
                          </div>
                          {isPending && <button className="text-[10px] font-bold text-primary uppercase">Cambiar</button>}
                        </div>

                        {/* Security badge */}
                        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground mb-3">
                          <Lock className="w-3 h-3 text-success" />
                          <span>Pago seguro encriptado</span>
                        </div>

                        {/* Action buttons based on state */}
                        {isPending && (
                          <Button
                            variant="hero"
                            className="w-full gap-2"
                            onClick={() => handlePayment(msg.id)}
                          >
                            <DollarSign className="w-4 h-4" /> Pagar {formatCurrencyEUR(msg.paymentAmount ?? 0)}
                          </Button>
                        )}

                        {isProcessing && (
                          <div className="space-y-3">
                            <div className="h-2 rounded-full bg-secondary overflow-hidden">
                              <motion.div
                                className="h-full bg-primary rounded-full"
                                initial={{ width: "0%" }}
                                animate={{ width: "80%" }}
                                transition={{ duration: 2, ease: "easeInOut" }}
                              />
                            </div>
                            <p className="text-xs text-center text-muted-foreground">Verificando pago con tu banco...</p>
                          </div>
                        )}

                        {isCompleted && (
                          <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-center">
                              <p className="text-xs text-success font-semibold">Pago procesado exitosamente</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">ID: TXN-{Math.random().toString(36).substring(2, 8).toUpperCase()}</p>
                            </div>
                            <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs">
                              <Receipt className="w-3.5 h-3.5" /> Descargar Recibo
                            </Button>
                          </div>
                        )}

                        {isFailed && (
                          <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-center">
                              <p className="text-xs text-destructive font-semibold">El pago no pudo ser procesado</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">Verifica los datos de tu tarjeta o intenta otro método</p>
                            </div>
                            <Button variant="hero" className="w-full gap-2" onClick={() => handlePayment(msg.id)}>
                              Reintentar pago
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              }

              // Quote message with approve/reject buttons
              if (msg.sender === "system" && msg.systemType === "quote") {
                const isPending = msg.quoteStatus === "pending";
                const isApproved = msg.quoteStatus === "approved";
                const isRejected = msg.quoteStatus === "rejected";

                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
                    <div className={`w-full max-w-sm md:max-w-md rounded-xl p-3 md:p-4 border ${
                      isApproved ? "border-success/30 bg-success/[0.02]"
                        : isRejected ? "border-destructive/30 bg-destructive/[0.02] opacity-60"
                        : "border-dashed border-primary/30 bg-primary/[0.02]"
                    }`}>
                      <div className="text-center mb-3">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {isPending ? "PRESUPUESTO RECIBIDO" : isApproved ? "PRESUPUESTO APROBADO ✓" : "PRESUPUESTO RECHAZADO"}
                          </span>
                          {isPending && (
                            <Badge className="bg-warning/10 text-warning border-warning/20 text-[9px]">
                              <Clock className="w-2.5 h-2.5 mr-0.5" />PENDIENTE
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
                                  <div className="min-w-0">
                                    <span className="text-foreground block truncate">{item.name}</span>
                                    <span className="text-[10px] text-muted-foreground">{item.description}</span>
                                  </div>
                                </div>
                                <span className="font-semibold text-foreground ml-2 whitespace-nowrap">{formatCurrencyEUR(item.amount)}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="pt-2 border-t border-border text-center">
                        <span className="text-xs text-muted-foreground">TOTAL</span>
                        <p className="text-xl md:text-2xl font-heading font-bold text-primary">{formatCurrencyEUR(msg.quoteAmount ?? 0)}</p>
                      </div>

                      {/* Approve / Reject buttons */}
                      {isPending && (
                        <div className="mt-4 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                            onClick={() => handleRejectQuote(msg.id)}
                          >
                            <XCircle className="w-4 h-4" /> Rechazar
                          </Button>
                          <Button
                            size="sm"
                            className="flex-1 gap-1.5 bg-success hover:bg-success/90 text-success-foreground"
                            onClick={() => handleApproveQuote(msg.id)}
                          >
                            <CheckCircle2 className="w-4 h-4" /> Aprobar
                          </Button>
                        </div>
                      )}

                      {isApproved && (
                        <div className="mt-3 text-center">
                          <span className="text-xs text-success font-semibold flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Aprobado
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              }

              const isUser = msg.sender === "user";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] md:max-w-[65%] ${isUser ? "items-end" : "items-start"}`}>
                    {msg.image ? (
                      <div className="rounded-xl overflow-hidden border border-border bg-muted">
                        <div className="w-48 md:w-64 h-36 md:h-48 bg-gradient-to-br from-muted to-accent flex items-center justify-center">
                          <Image className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div className="px-3 py-1.5 text-xs text-muted-foreground text-right">{msg.imageLabel}</div>
                      </div>
                    ) : (
                      <div className={`px-3 md:px-4 py-2.5 md:py-3 rounded-2xl text-sm ${
                        isUser
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-card border border-border text-foreground rounded-bl-md"
                      }`}>
                        {msg.text}
                      </div>
                    )}
                    <div className={`flex items-center gap-1 mt-1 ${isUser ? "justify-end" : ""}`}>
                      <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                      {isUser && msg.read && <CheckCheck className="w-3 h-3 text-primary" />}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 md:p-4 border-t border-border">
            {contact.completed ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Lock className="w-4 h-4" />
                  <span className="text-sm font-medium">Chat finalizado — Servicio completado</span>
                </div>
                <p className="text-xs text-muted-foreground text-center max-w-sm">
                  Para volver a contactar a {contact.name}, enviá una nueva solicitud de servicio desde la plataforma.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="outline" className="w-10 h-10 shrink-0">
                    <Plus className="w-5 h-5" />
                  </Button>
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <Button size="icon" onClick={handleSend} className="w-10 h-10 shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center mt-1.5 hidden md:block">
                  Chats are monitored for quality assurance. <button className="underline">Terms</button>
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserChatPage;
