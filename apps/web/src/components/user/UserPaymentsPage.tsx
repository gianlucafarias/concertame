import { useState } from "react";
import {
  CheckCircle2, XCircle, Clock, CreditCard, FileText, Download,
  Lock, Shield, Filter, Eye, ChevronRight, Wrench, Package, Users
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

type PaymentView = "list" | "quote" | "payment";

interface Quote {
  id: string;
  professional: string;
  initials: string;
  service: string;
  items: { icon: React.ElementType; name: string; description: string; amount: number }[];
  subtotal: number;
  tax: number;
  total: number;
  expiresIn: string;
  status: "pending" | "accepted" | "rejected";
}

interface Transaction {
  id: string;
  service: string;
  professional: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "refunded";
  method: string;
}

const quotes: Quote[] = [
  {
    id: "CP-88421",
    professional: "Marcus V.",
    initials: "MV",
    service: "Reparación de Sistema Hidráulico",
    items: [
      { icon: Wrench, name: "Diagnóstico Inicial", description: "Evaluación técnica profunda de avería", amount: 25 },
      { icon: Package, name: "Repuesto Válvula X-2", description: "Componente original certificado", amount: 60 },
      { icon: Users, name: "Mano de Obra (1.5h)", description: "Especialista Senior en sistemas", amount: 60 },
    ],
    subtotal: 145,
    tax: 0,
    total: 145,
    expiresIn: "48h",
    status: "pending",
  },
];

const transactions: Transaction[] = [
  { id: "PAY-9921", service: "Mantenimiento de climatización", professional: "Carlos Méndez", amount: 170, date: "Hoy, 13:00", status: "paid", method: "Visa ****4242" },
  { id: "PAY-9920", service: "Instalación Eléctrica", professional: "Marta Sánchez", amount: 120, date: "02 Oct 2023", status: "paid", method: "Visa ****4242" },
  { id: "PAY-9918", service: "Reparación Fontanería", professional: "Juan Pérez", amount: 85, date: "15 Oct 2023", status: "paid", method: "PayPal" },
  { id: "PAY-9915", service: "Mantenimiento Aire", professional: "Roberto Gómez", amount: 45, date: "28 Sep 2023", status: "refunded", method: "Visa ****4242" },
];

const UserPaymentsPage = () => {
  const [view, setView] = useState<PaymentView>("list");
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  if (view === "quote" && selectedQuote) {
    return (
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-2xl mx-auto space-y-4 md:space-y-6">
        <button onClick={() => setView("list")} className="text-sm text-primary hover:underline flex items-center gap-1">
          ← Volver a pagos
        </button>

        <div>
          <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">Presupuesto de Servicio</h2>
          <p className="text-sm text-muted-foreground">ID de Orden: #{selectedQuote.id} · Expira en {selectedQuote.expiresIn}</p>
        </div>

        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-start justify-between mb-6 pb-4 border-b border-dashed border-border">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">DETALLE DEL SERVICIO</span>
                <h3 className="font-heading font-bold text-base md:text-lg text-foreground mt-1">{selectedQuote.service}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {selectedQuote.items.map((item, i) => (
                <div key={i} className="flex items-start md:items-center justify-between gap-3">
                  <div className="flex items-start md:items-center gap-3">
                    <item.icon className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5 md:mt-0" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-foreground whitespace-nowrap">{formatCurrencyEUR(item.amount)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">{formatCurrencyEUR(selectedQuote.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-success">Impuestos incluidos</span>
                <span className="text-success">{formatCurrencyEUR(selectedQuote.tax)}</span>
              </div>
            </div>

            <div className="mt-6 p-4 md:p-6 bg-accent/30 rounded-xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">TOTAL A PAGAR</span>
              <p className="text-3xl md:text-4xl font-heading font-bold text-foreground mt-1">{formatCurrencyEUR(selectedQuote.total)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <p className="text-sm text-muted-foreground">
              Este presupuesto está respaldado por la <strong className="text-foreground">Garantía de Satisfacción de Concertame</strong>. El trabajo no iniciará hasta su aprobación.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Button
            variant="hero"
            className="w-full h-12 rounded-xl gap-2"
            onClick={() => { setView("payment"); setShowPayment(true); }}
          >
            <CheckCircle2 className="w-5 h-5" /> Confirmar Presupuesto
          </Button>
          <Button variant="outline" className="w-full h-12 rounded-xl gap-2">
            <XCircle className="w-5 h-5" /> Rechazar
          </Button>
        </div>
      </motion.div>
    );
  }

  if (view === "payment") {
    return (
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-lg mx-auto space-y-4 md:space-y-6">
        <button onClick={() => setView("list")} className="text-sm text-primary hover:underline flex items-center gap-1">
          ← Volver a pagos
        </button>

        <div className="text-center py-4 md:py-6">
          <div className="w-16 md:w-20 h-16 md:h-20 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 md:w-10 h-8 md:h-10 text-primary" />
          </div>
          <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">Trabajo Finalizado con Éxito</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
            El servicio ha sido completado satisfactoriamente por su profesional. Por favor, revise los detalles y proceda al pago final.
          </p>
        </div>

        <Card>
          <CardContent className="p-4 md:p-6">
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider text-foreground mb-4">RESUMEN DE PAGO</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Servicio Profesional</span>
                <span className="text-foreground">{formatCurrencyEUR(1250)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IVA (16%)</span>
                <span className="text-foreground">{formatCurrencyEUR(200)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-semibold text-foreground">Total a Pagar</span>
                <span className="text-xl font-heading font-bold text-primary">{formatCurrencyEUR(1450)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div>
          <h4 className="font-heading font-semibold text-sm text-foreground mb-3">Método de Pago</h4>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">Visa **** 4242</p>
                <p className="text-xs text-muted-foreground">Vence 12/26</p>
              </div>
              <button className="text-xs font-bold text-primary uppercase tracking-wider shrink-0">CAMBIAR</button>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="w-3 h-3 text-success" />
          PAGO SEGURO ENCRIPTADO
        </div>

        <div className="space-y-3">
          <Button variant="hero" className="w-full h-12 rounded-xl">Proceder al Pago</Button>
          <Button variant="outline" className="w-full h-12 rounded-xl">Ver Factura Detallada</Button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          ¿Necesitas ayuda? <button className="underline text-primary">Contactar a soporte</button>
        </p>
      </motion.div>
    );
  }

  // Main list view
  return (
    <div className="space-y-4 md:space-y-6">
      {/* Pending quotes */}
      {quotes.filter((q) => q.status === "pending").length > 0 && (
        <div>
          <h3 className="font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5 text-warning" /> Presupuestos Pendientes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quotes.filter((q) => q.status === "pending").map((q) => (
              <Card key={q.id} className="card-hover cursor-pointer" onClick={() => { setSelectedQuote(q); setView("quote"); }}>
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className="bg-warning/10 text-warning border-warning/20">PENDIENTE</Badge>
                    <span className="text-xs text-muted-foreground font-mono">#{q.id}</span>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-primary font-heading font-bold text-sm">{q.initials}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{q.professional}</p>
                      <p className="text-xs text-muted-foreground truncate">{q.service}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <span className="text-xl font-heading font-bold text-primary">{formatCurrencyEUR(q.total)}</span>
                    <span className="text-xs text-muted-foreground">Expira en {q.expiresIn}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Payment to complete */}
      <Card className="card-hover cursor-pointer border-primary/20 bg-primary/[0.02]" onClick={() => setView("payment")}>
        <CardContent className="p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 md:w-12 h-10 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 md:w-6 h-5 md:h-6 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-semibold text-foreground text-sm md:text-base">Pago pendiente por completar</p>
              <p className="text-xs md:text-sm text-muted-foreground truncate">Servicio finalizado — Mantenimiento de climatización</p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-lg md:text-xl font-heading font-bold text-primary">{formatCurrencyEUR(1450)}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>

      {/* Transaction history */}
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-4">
          <CardTitle className="text-base">Historial de Pagos</CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filtrar</span></Button>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="w-3.5 h-3.5" /><span className="hidden sm:inline">Exportar</span></Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Desktop table */}
          <div className="hidden md:block space-y-1">
            <div className="grid grid-cols-12 gap-4 px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <span className="col-span-3">Servicio</span>
              <span className="col-span-2">Profesional</span>
              <span className="col-span-2">Fecha</span>
              <span className="col-span-2">Método</span>
              <span className="col-span-1 text-right">Monto</span>
              <span className="col-span-2 text-center">Estado</span>
            </div>
            {transactions.map((tx) => (
              <div key={tx.id} className="grid grid-cols-12 gap-4 px-3 py-3 rounded-lg hover:bg-secondary/50 transition-colors items-center">
                <div className="col-span-3">
                  <p className="text-sm font-medium text-foreground">{tx.service}</p>
                  <p className="text-xs text-muted-foreground font-mono">{tx.id}</p>
                </div>
                <span className="col-span-2 text-sm text-foreground">{tx.professional}</span>
                <span className="col-span-2 text-xs text-muted-foreground">{tx.date}</span>
                <span className="col-span-2 text-xs text-muted-foreground">{tx.method}</span>
                <span className="col-span-1 text-sm font-semibold text-foreground text-right">{formatCurrencyEUR(tx.amount)}</span>
                <div className="col-span-2 flex justify-center">
                  <Badge className={
                    tx.status === "paid"
                      ? "bg-success/10 text-success border-success/20"
                      : tx.status === "pending"
                      ? "bg-warning/10 text-warning border-warning/20"
                      : "bg-muted text-muted-foreground"
                  }>
                    {tx.status === "paid" ? "Pagado" : tx.status === "pending" ? "Pendiente" : "Reembolsado"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-3 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">{tx.service}</p>
                  <Badge className={`text-[10px] ${
                    tx.status === "paid"
                      ? "bg-success/10 text-success border-success/20"
                      : tx.status === "pending"
                      ? "bg-warning/10 text-warning border-warning/20"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {tx.status === "paid" ? "Pagado" : tx.status === "pending" ? "Pendiente" : "Reembolsado"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{tx.professional} · {tx.date}</span>
                  <span className="text-sm font-semibold text-foreground">{formatCurrencyEUR(tx.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment methods */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Métodos de Pago</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-lg border border-primary bg-primary/5">
            <CreditCard className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">Visa **** 4242</p>
              <p className="text-xs text-muted-foreground">Vence 12/26 · Principal</p>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">Principal</Badge>
          </div>
          <button className="w-full p-3 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
            + Añadir método de pago
          </button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserPaymentsPage;
