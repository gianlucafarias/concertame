import { useState } from "react";
import {
  TrendingUp, TrendingDown, DollarSign, CreditCard, ArrowUpRight,
  ArrowDownRight, Download, Filter, Clock, CheckCircle2, XCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { formatCompactCurrencyEUR, formatCurrencyEUR } from "@/lib/utils";

const transactions = [
  { id: "TXN-4821", title: "Mantenimiento de climatización", client: "Carlos Méndez", amount: 170, date: "Hoy, 13:00", status: "completed" as const, method: "En app" },
  { id: "TXN-4820", title: "Inspección de cuadro eléctrico", client: "Ana García", amount: 112.50, date: "Ayer, 16:00", status: "completed" as const, method: "En app" },
  { id: "TXN-4819", title: "Reparación de fuga en cocina", client: "Roberto López", amount: 97.50, date: "6 mar, 10:30", status: "completed" as const, method: "En app" },
  { id: "TXN-4818", title: "Instalación de aire acondicionado", client: "María Torres", amount: 240, date: "5 mar, 12:00", status: "pending" as const, method: "En app" },
  { id: "TXN-4815", title: "Reparación de calefacción", client: "Luis Rodríguez", amount: 185, date: "4 mar, 15:00", status: "completed" as const, method: "En app" },
  { id: "TXN-4812", title: "Actualización de cableado eléctrico", client: "Patricia Sánchez", amount: 95, date: "3 mar, 11:00", status: "failed" as const, method: "En app" },
];

const monthlyData = [
  { month: "Oct", value: 2800 },
  { month: "Nov", value: 3200 },
  { month: "Dec", value: 2500 },
  { month: "Ene", value: 3800 },
  { month: "Feb", value: 4100 },
  { month: "Mar", value: 4650 },
];

const EarningsPage = () => {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  const maxVal = Math.max(...monthlyData.map((d) => d.value));

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: "Balance disponible", value: formatCurrencyEUR(2340.5), change: "+12%", up: true, icon: DollarSign },
          { label: "Ingresos este mes", value: formatCurrencyEUR(4650), change: "+18%", up: true, icon: TrendingUp },
          { label: "Pendiente de cobro", value: formatCurrencyEUR(240), change: "1 pago", up: false, icon: Clock },
          { label: "Total retirado", value: formatCurrencyEUR(12850), change: "6 meses", up: true, icon: ArrowUpRight },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-3 md:p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className={`text-[10px] md:text-xs font-semibold flex items-center gap-0.5 ${stat.up ? "text-success" : "text-warning"}`}>
                    {stat.up ? <TrendingUp className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {stat.change}
                  </span>
                </div>
                <p className="text-lg md:text-xl font-heading font-bold text-foreground">{stat.value}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Revenue chart */}
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="flex-row items-center justify-between pb-4">
              <CardTitle className="text-base">Ingresos mensuales</CardTitle>
              <div className="flex gap-1">
                {(["week", "month", "year"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-2 md:px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {p === "week" ? "Sem" : p === "month" ? "Mes" : "Año"}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between gap-2 md:gap-3 h-36 md:h-44">
                {monthlyData.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 md:gap-2">
                    <span className="text-[9px] md:text-[10px] font-semibold text-foreground">{formatCompactCurrencyEUR(d.value)}</span>
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        i === monthlyData.length - 1 ? "bg-primary" : "bg-primary/20"
                      }`}
                      style={{ height: `${(d.value / maxVal) * 100}%` }}
                    />
                    <span className="text-[10px] md:text-xs text-muted-foreground font-medium">{d.month}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Payout */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Retirar fondos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-3 md:p-4 rounded-xl bg-accent/50 border border-border">
                <p className="text-xs text-muted-foreground mb-1">Balance disponible</p>
                <p className="text-2xl md:text-3xl font-heading font-bold text-foreground">{formatCurrencyEUR(2340.5)}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-3 rounded-lg border border-primary bg-primary/5 cursor-pointer">
                  <CreditCard className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">Transferencia bancaria</p>
                    <p className="text-xs text-muted-foreground">****4521 · 2-3 días</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer hover:border-primary/30 transition-colors">
                  <DollarSign className="w-5 h-5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">PayPal</p>
                    <p className="text-xs text-muted-foreground">Instantáneo</p>
                  </div>
                </div>
              </div>
              <Button className="w-full" variant="hero">
                Retirar {formatCurrencyEUR(2340.5)}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground">Mínimo de retiro: {formatCurrencyEUR(50)}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Transaction history */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-4">
            <CardTitle className="text-base">Historial de transacciones</CardTitle>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filtrar</span>
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Download className="w-3.5 h-3.5" /><span className="hidden sm:inline">Exportar</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Desktop table */}
            <div className="hidden md:block space-y-1">
              <div className="grid grid-cols-12 gap-4 px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <span className="col-span-4">Servicio</span>
                <span className="col-span-2">Cliente</span>
                <span className="col-span-2">Fecha</span>
                <span className="col-span-1">Método</span>
                <span className="col-span-1 text-right">Monto</span>
                <span className="col-span-2 text-center">Estado</span>
              </div>
              {transactions.map((tx) => (
                <div key={tx.id} className="grid grid-cols-12 gap-4 px-3 py-3 rounded-lg hover:bg-secondary/50 transition-colors items-center">
                  <div className="col-span-4">
                    <p className="text-sm font-medium text-foreground truncate">{tx.title}</p>
                    <p className="text-xs text-muted-foreground font-mono">{tx.id}</p>
                  </div>
                  <span className="col-span-2 text-sm text-foreground truncate">{tx.client}</span>
                  <span className="col-span-2 text-xs text-muted-foreground">{tx.date}</span>
                  <span className="col-span-1 text-xs text-muted-foreground">{tx.method}</span>
                  <span className="col-span-1 text-sm font-semibold text-foreground text-right">{formatCurrencyEUR(tx.amount)}</span>
                  <div className="col-span-2 flex justify-center">
                    <Badge className={
                      tx.status === "completed"
                        ? "bg-success/10 text-success border-success/20"
                        : tx.status === "pending"
                        ? "bg-warning/10 text-warning border-warning/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    }>
                      {tx.status === "completed" ? <><CheckCircle2 className="w-3 h-3 mr-1" />Completado</> : tx.status === "pending" ? <><Clock className="w-3 h-3 mr-1" />Pendiente</> : <><XCircle className="w-3 h-3 mr-1" />Fallido</>}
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
                    <p className="text-sm font-medium text-foreground truncate flex-1">{tx.title}</p>
                    <Badge className={`ml-2 shrink-0 text-[10px] ${
                      tx.status === "completed" ? "bg-success/10 text-success border-success/20"
                        : tx.status === "pending" ? "bg-warning/10 text-warning border-warning/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    }`}>
                      {tx.status === "completed" ? "Completado" : tx.status === "pending" ? "Pendiente" : "Fallido"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{tx.client} · {tx.date}</span>
                    <span className="text-sm font-semibold text-foreground">{formatCurrencyEUR(tx.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default EarningsPage;
