import { useState } from "react";
import {
  TrendingUp, TrendingDown, Users, Briefcase, DollarSign, ClipboardList,
  ArrowUpRight, Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { formatCompactCurrencyEUR, formatCurrencyEUR } from "@/lib/utils";

const kpis = [
  { label: "Usuarios Totales", value: "12,847", change: "+12.5%", up: true, icon: Users, color: "text-primary", bg: "bg-primary/10" },
  { label: "Profesionales Activos", value: "1,234", change: "+8.2%", up: true, icon: Briefcase, color: "text-success", bg: "bg-success/10" },
  { label: "Ingresos del Mes", value: formatCurrencyEUR(48250), change: "+22.1%", up: true, icon: DollarSign, color: "text-warning", bg: "bg-warning/10" },
  { label: "Servicios Completados", value: "3,891", change: "-3.4%", up: false, icon: ClipboardList, color: "text-destructive", bg: "bg-destructive/10" },
];

const weeklyRevenue = [
  { day: "Lun", value: 4200 }, { day: "Mar", value: 5800 }, { day: "Mié", value: 4900 },
  { day: "Jue", value: 7200 }, { day: "Vie", value: 8100 }, { day: "Sáb", value: 3400 }, { day: "Dom", value: 2100 },
];

const topServices = [
  { name: "Fontanería", count: 842, pct: 28 },
  { name: "Electricidad", count: 634, pct: 21 },
  { name: "Climatización", count: 521, pct: 17 },
  { name: "Limpieza", count: 445, pct: 15 },
  { name: "Pintura", count: 312, pct: 10 },
];

const recentActivity = [
  { text: "Nuevo profesional registrado: Carlos Méndez", time: "Hace 5 min", type: "user" as const },
  { text: "Ticket #TK-045 escalado a urgente", time: "Hace 12 min", type: "ticket" as const },
  { text: `Pago de ${formatCurrencyEUR(340)} procesado correctamente`, time: "Hace 25 min", type: "payment" as const },
  { text: "Profesional María López verificada", time: "Hace 1 hora", type: "verification" as const },
  { text: "Reporte contra profesional Juan P. recibido", time: "Hace 2 horas", type: "ticket" as const },
  { text: "Nuevo usuario registrado: Ana García", time: "Hace 3 horas", type: "user" as const },
];

const activityColors: Record<string, { color: string; bg: string }> = {
  user: { color: "text-primary", bg: "bg-primary/10" },
  ticket: { color: "text-destructive", bg: "bg-destructive/10" },
  payment: { color: "text-success", bg: "bg-success/10" },
  verification: { color: "text-warning", bg: "bg-warning/10" },
};

const AdminOverview = () => {
  const maxRevenue = Math.max(...weeklyRevenue.map(d => d.value));

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold ${kpi.up ? "text-success" : "text-destructive"}`}>
                    {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {kpi.change}
                  </div>
                </div>
                <p className="text-2xl font-heading font-bold text-foreground mt-3">{kpi.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" /> Ingresos Semanales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-40">
              {weeklyRevenue.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-muted-foreground font-medium">{formatCompactCurrencyEUR(d.value)}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.value / maxRevenue) * 100}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="w-full rounded-lg bg-primary/80 hover:bg-primary transition-colors cursor-pointer min-h-[4px]"
                  />
                  <span className="text-[10px] text-muted-foreground font-medium">{d.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top services */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-primary" /> Servicios Top
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topServices.map((s, i) => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="text-xs font-mono text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium text-foreground">{s.name}</span>
                    <span className="text-[10px] text-muted-foreground">{s.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.1 }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" /> Actividad Reciente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.map((a, i) => {
              const ac = activityColors[a.type];
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full ${ac.bg.replace("/10", "")} shrink-0`} />
                  <p className="text-sm text-foreground flex-1">{a.text}</p>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{a.time}</span>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverview;
