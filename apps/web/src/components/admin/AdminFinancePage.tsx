import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DollarSign, ArrowUpRight, ArrowDownRight, TrendingUp, Clock,
  CheckCircle2, XCircle, AlertTriangle, Search, ChevronDown,
  Download, Eye, Ban, CreditCard, Wallet, Receipt, Building2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatCurrencyEUR } from "@/lib/utils";

type FinanceTab = "overview" | "payments" | "withdrawals" | "invoices";

interface Payment {
  id: string;
  user: string;
  userInitials: string;
  professional: string;
  proInitials: string;
  service: string;
  amount: number;
  platformFee: number;
  status: "completado" | "pendiente" | "fallido" | "reembolsado";
  date: string;
  method: string;
}

interface Withdrawal {
  id: string;
  professional: string;
  initials: string;
  amount: number;
  bank: string;
  accountLast4: string;
  status: "pendiente" | "aprobado" | "rechazado" | "procesado";
  requestedAt: string;
  processedAt?: string;
}

interface Invoice {
  id: string;
  type: "servicio" | "suscripción" | "comisión";
  from: string;
  to: string;
  amount: number;
  status: "emitida" | "pagada" | "vencida";
  date: string;
  dueDate: string;
}

const balanceCards = [
  { label: "Balance Total", value: formatCurrencyEUR(128450), change: "+18.3%", up: true, icon: Wallet, color: "text-primary", bg: "bg-primary/10" },
  { label: "Pagos del Mes", value: formatCurrencyEUR(48250), change: "+22.1%", up: true, icon: CreditCard, color: "text-success", bg: "bg-success/10" },
  { label: "Retiros Pendientes", value: formatCurrencyEUR(12840), count: 8, icon: Clock, color: "text-warning", bg: "bg-warning/10" },
  { label: "Comisiones Ganadas", value: formatCurrencyEUR(7237.5), change: "+15.8%", up: true, icon: Building2, color: "text-primary", bg: "bg-primary/10" },
];

const mockPayments: Payment[] = [
  { id: "PAY-001", user: "Alejandro Ruiz", userInitials: "AR", professional: "Carlos Méndez", proInitials: "CM", service: "Mantenimiento de climatización", amount: 170, platformFee: 25.5, status: "completado", date: "08 Mar 2026 · 10:30", method: "Visa ****4242" },
  { id: "PAY-002", user: "María González", userInitials: "MG", professional: "Marta Sánchez", proInitials: "MS", service: "Pintura exterior", amount: 1200, platformFee: 180, status: "completado", date: "07 Mar 2026 · 14:20", method: "MercadoPago" },
  { id: "PAY-003", user: "Lucas Fernández", userInitials: "LF", professional: "Juan Pérez", proInitials: "JP", service: "Reparación de cañería", amount: 85, platformFee: 12.75, status: "pendiente", date: "08 Mar 2026 · 09:00", method: "Transferencia" },
  { id: "PAY-004", user: "Ana Martínez", userInitials: "AM", professional: "David Kim", proInitials: "DK", service: "Instalación eléctrica", amount: 95, platformFee: 14.25, status: "fallido", date: "07 Mar 2026 · 18:45", method: "Visa ****1234" },
  { id: "PAY-005", user: "Roberto Díaz", userInitials: "RD", professional: "Sara Chen", proInitials: "SC", service: "Inspección de climatización", amount: 75, platformFee: 11.25, status: "reembolsado", date: "06 Mar 2026 · 11:00", method: "Mastercard ****5678" },
  { id: "PAY-006", user: "Carolina López", userInitials: "CL", professional: "Carlos Méndez", proInitials: "CM", service: "Reparación calefacción", amount: 220, platformFee: 33, status: "completado", date: "06 Mar 2026 · 16:30", method: "Visa ****4242" },
];

const mockWithdrawals: Withdrawal[] = [
  { id: "WD-001", professional: "Carlos Méndez", initials: "CM", amount: 2340.50, bank: "Banco Nación", accountLast4: "4521", status: "pendiente", requestedAt: "Hace 2 horas" },
  { id: "WD-002", professional: "Marta Sánchez", initials: "MS", amount: 1850.00, bank: "Banco Galicia", accountLast4: "7890", status: "pendiente", requestedAt: "Hace 5 horas" },
  { id: "WD-003", professional: "Juan Pérez", initials: "JP", amount: 980.00, bank: "BBVA", accountLast4: "3456", status: "pendiente", requestedAt: "Hace 8 horas" },
  { id: "WD-004", professional: "David Kim", initials: "DK", amount: 3200.00, bank: "Santander", accountLast4: "9012", status: "aprobado", requestedAt: "Hace 1 día", processedAt: "Hace 12 horas" },
  { id: "WD-005", professional: "Sara Chen", initials: "SC", amount: 1560.00, bank: "HSBC", accountLast4: "6543", status: "procesado", requestedAt: "Hace 2 días", processedAt: "Hace 1 día" },
  { id: "WD-006", professional: "Ana López", initials: "AL", amount: 450.00, bank: "Macro", accountLast4: "2109", status: "rechazado", requestedAt: "Hace 3 días" },
];

const mockInvoices: Invoice[] = [
  { id: "INV-2026-0341", type: "servicio", from: "Concertame", to: "Alejandro Ruiz", amount: 170, status: "pagada", date: "08 Mar 2026", dueDate: "08 Mar 2026" },
  { id: "INV-2026-0340", type: "comisión", from: "Concertame", to: "Carlos Méndez", amount: 25.5, status: "emitida", date: "08 Mar 2026", dueDate: "15 Mar 2026" },
  { id: "INV-2026-0339", type: "servicio", from: "Concertame", to: "María González", amount: 1200, status: "pagada", date: "07 Mar 2026", dueDate: "07 Mar 2026" },
  { id: "INV-2026-0338", type: "comisión", from: "Concertame", to: "Marta Sánchez", amount: 180, status: "emitida", date: "07 Mar 2026", dueDate: "14 Mar 2026" },
  { id: "INV-2026-0337", type: "servicio", from: "Concertame", to: "Lucas Fernández", amount: 85, status: "vencida", date: "01 Mar 2026", dueDate: "05 Mar 2026" },
  { id: "INV-2026-0336", type: "suscripción", from: "Concertame", to: "David Kim", amount: 29.99, status: "pagada", date: "01 Mar 2026", dueDate: "01 Mar 2026" },
];

const paymentStatusConfig = {
  completado: { label: "Completado", color: "bg-success/10 text-success border-success/20", icon: CheckCircle2 },
  pendiente: { label: "Pendiente", color: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  fallido: { label: "Fallido", color: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
  reembolsado: { label: "Reembolsado", color: "bg-muted text-muted-foreground border-border", icon: ArrowDownRight },
};

const withdrawalStatusConfig = {
  pendiente: { label: "Pendiente", color: "bg-warning/10 text-warning border-warning/20" },
  aprobado: { label: "Aprobado", color: "bg-primary/10 text-primary border-primary/20" },
  procesado: { label: "Procesado", color: "bg-success/10 text-success border-success/20" },
  rechazado: { label: "Rechazado", color: "bg-destructive/10 text-destructive border-destructive/20" },
};

const invoiceStatusConfig = {
  emitida: { label: "Emitida", color: "bg-primary/10 text-primary border-primary/20" },
  pagada: { label: "Pagada", color: "bg-success/10 text-success border-success/20" },
  vencida: { label: "Vencida", color: "bg-destructive/10 text-destructive border-destructive/20" },
};

const invoiceTypeConfig = {
  servicio: { label: "Servicio", color: "bg-primary/10 text-primary border-primary/20" },
  suscripción: { label: "Suscripción", color: "bg-warning/10 text-warning border-warning/20" },
  comisión: { label: "Comisión", color: "bg-muted text-muted-foreground border-border" },
};

const tabs: { key: FinanceTab; label: string }[] = [
  { key: "overview", label: "Resumen" },
  { key: "payments", label: "Pagos" },
  { key: "withdrawals", label: "Retiros" },
  { key: "invoices", label: "Facturas" },
];

const AdminFinancePage = () => {
  const [activeTab, setActiveTab] = useState<FinanceTab>("overview");
  const [search, setSearch] = useState("");
  const [withdrawals, setWithdrawals] = useState(mockWithdrawals);

  const handleApproveWithdrawal = (id: string) => {
    setWithdrawals((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: "aprobado" as const, processedAt: "Ahora" } : w))
    );
    toast.success("Retiro aprobado");
  };

  const handleRejectWithdrawal = (id: string) => {
    setWithdrawals((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: "rechazado" as const } : w))
    );
    toast.error("Retiro rechazado");
  };

  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pendiente");

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {balanceCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                  {card.change && (
                    <div className={`flex items-center gap-1 text-xs font-semibold ${card.up ? "text-success" : "text-destructive"}`}>
                      {card.up ? <TrendingUp className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {card.change}
                    </div>
                  )}
                  {card.count !== undefined && (
                    <Badge className="bg-warning/10 text-warning border-warning/20 text-[10px]">
                      {card.count} pendientes
                    </Badge>
                  )}
                </div>
                <p className="text-2xl font-heading font-bold text-foreground mt-3">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent payments */}
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" /> Últimos Pagos
            </CardTitle>
            <button onClick={() => setActiveTab("payments")} className="text-xs text-primary hover:underline font-medium">Ver todos</button>
          </CardHeader>
          <CardContent className="space-y-2">
            {mockPayments.slice(0, 4).map((p) => {
              const st = paymentStatusConfig[p.status];
              return (
                <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-primary">{p.proInitials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.service}</p>
                    <p className="text-[10px] text-muted-foreground">{p.user} → {p.professional}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-foreground">{formatCurrencyEUR(p.amount)}</p>
                    <Badge className={`text-[8px] px-1 py-0 ${st.color}`}>{st.label}</Badge>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Pending withdrawals */}
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" /> Retiros Pendientes
            </CardTitle>
            <Badge className="bg-warning/10 text-warning border-warning/20 text-[10px]">{pendingWithdrawals.length}</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingWithdrawals.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No hay retiros pendientes 🎉</p>
            ) : (
              pendingWithdrawals.slice(0, 4).map((w) => (
                <div key={w.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-warning/[0.03] border border-warning/10">
                  <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-warning">{w.initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{w.professional}</p>
                    <p className="text-[10px] text-muted-foreground">{w.bank} ****{w.accountLast4} · {w.requestedAt}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-bold text-foreground">{formatCurrencyEUR(w.amount)}</span>
                    <Button size="sm" className="h-7 text-[10px] px-2" onClick={() => handleApproveWithdrawal(w.id)}>
                      <CheckCircle2 className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-[10px] px-2 text-destructive hover:bg-destructive/10" onClick={() => handleRejectWithdrawal(w.id)}>
                      <XCircle className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            {pendingWithdrawals.length > 4 && (
              <button onClick={() => setActiveTab("withdrawals")} className="w-full text-center text-xs text-primary hover:underline py-1">
                Ver todos ({pendingWithdrawals.length})
              </button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderPayments = () => {
    const filtered = mockPayments.filter(
      (p) =>
        p.user.toLowerCase().includes(search.toLowerCase()) ||
        p.professional.toLowerCase().includes(search.toLowerCase()) ||
        p.service.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por usuario, profesional o servicio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs shrink-0">
            <Download className="w-3.5 h-3.5" /> Exportar
          </Button>
        </div>

        <div className="space-y-2">
          {filtered.map((p) => {
            const st = paymentStatusConfig[p.status];
            const StIcon = st.icon;
            return (
              <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <DollarSign className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <h4 className="text-sm font-semibold text-foreground">{p.service}</h4>
                            <p className="text-xs text-muted-foreground">{p.id} · {p.date}</p>
                          </div>
                          <Badge className={`shrink-0 text-[10px] flex items-center gap-1 ${st.color}`}>
                            <StIcon className="w-3 h-3" /> {st.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[9px] font-bold text-muted-foreground">{p.userInitials}</div>
                            <span>{p.user}</span>
                          </div>
                          <ArrowUpRight className="w-3 h-3 text-muted-foreground" />
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary">{p.proInitials}</div>
                            <span>{p.professional}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                          <div className="flex items-center gap-3 text-xs">
                            <span className="text-muted-foreground">{p.method}</span>
                            <span className="text-muted-foreground">Comisión: <strong className="text-foreground">{formatCurrencyEUR(p.platformFee)}</strong></span>
                          </div>
                          <span className="text-lg font-heading font-bold text-foreground">{formatCurrencyEUR(p.amount)}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWithdrawals = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{withdrawals.length} retiros · {pendingWithdrawals.length} pendientes de aprobación</p>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <Download className="w-3.5 h-3.5" /> Exportar
        </Button>
      </div>

      <div className="space-y-2">
        {withdrawals.map((w) => {
          const st = withdrawalStatusConfig[w.status];
          return (
            <motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className={w.status === "pendiente" ? "border-warning/30" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      w.status === "pendiente" ? "bg-warning/10" : "bg-primary/10"
                    }`}>
                      <span className={`text-sm font-bold ${w.status === "pendiente" ? "text-warning" : "text-primary"}`}>{w.initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-foreground">{w.professional}</h4>
                        <Badge className={`text-[10px] ${st.color}`}>{st.label}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{w.bank} ****{w.accountLast4}</span>
                        <span>{w.requestedAt}</span>
                        {w.processedAt && <span className="text-success">Procesado: {w.processedAt}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-lg font-heading font-bold text-foreground">{formatCurrencyEUR(w.amount)}</span>
                      {w.status === "pendiente" && (
                        <div className="flex gap-1">
                          <Button size="sm" className="h-8 text-xs gap-1" onClick={() => handleApproveWithdrawal(w.id)}>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs text-destructive hover:bg-destructive/10" onClick={() => handleRejectWithdrawal(w.id)}>
                            <Ban className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  const renderInvoices = () => {
    const filtered = mockInvoices.filter(
      (inv) =>
        inv.id.toLowerCase().includes(search.toLowerCase()) ||
        inv.to.toLowerCase().includes(search.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar factura por ID o destinatario..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs shrink-0">
            <Download className="w-3.5 h-3.5" /> Exportar
          </Button>
        </div>

        <div className="space-y-2">
          {filtered.map((inv) => {
            const st = invoiceStatusConfig[inv.status];
            const tp = invoiceTypeConfig[inv.type];
            return (
              <motion.div key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                        <Receipt className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <h4 className="text-sm font-semibold text-foreground font-mono">{inv.id}</h4>
                              <Badge className={`text-[9px] px-1.5 ${tp.color}`}>{tp.label}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {inv.from} → {inv.to}
                            </p>
                          </div>
                          <Badge className={`text-[10px] ${st.color}`}>{st.label}</Badge>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>Emitida: {inv.date}</span>
                            <span className={inv.status === "vencida" ? "text-destructive font-medium" : ""}>
                              Vence: {inv.dueDate}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-heading font-bold text-foreground">{formatCurrencyEUR(inv.amount)}</span>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setSearch(""); }}
            className={`px-3 md:px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
              activeTab === tab.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {tab.key === "withdrawals" && pendingWithdrawals.length > 0 && (
              <span className="ml-1.5 w-4 h-4 inline-flex items-center justify-center rounded-full bg-warning text-warning-foreground text-[9px] font-bold">
                {pendingWithdrawals.length}
              </span>
            )}
            {activeTab === tab.key && (
              <motion.div layoutId="admin-finance-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {activeTab === "overview" && renderOverview()}
          {activeTab === "payments" && renderPayments()}
          {activeTab === "withdrawals" && renderWithdrawals()}
          {activeTab === "invoices" && renderInvoices()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default AdminFinancePage;
