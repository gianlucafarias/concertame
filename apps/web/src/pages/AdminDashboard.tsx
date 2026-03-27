import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Users, Briefcase, MessageCircle, Shield, Settings,
  LogOut, Bell, Menu, Home, X, CreditCard
} from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminTickets from "@/components/admin/AdminTickets";
import AdminVerification from "@/components/admin/AdminVerification";
import AdminFinancePage from "@/components/admin/AdminFinancePage";

type Tab = "overview" | "users" | "tickets" | "verification" | "finance";

const sidebarItems: { icon: React.ElementType; label: string; tab: Tab; badge?: number }[] = [
  { icon: BarChart3, label: "Resumen", tab: "overview" },
  { icon: Users, label: "Usuarios", tab: "users" },
  { icon: CreditCard, label: "Finanzas", tab: "finance", badge: 3 },
  { icon: MessageCircle, label: "Tickets", tab: "tickets", badge: 3 },
  { icon: Shield, label: "Verificación", tab: "verification", badge: 3 },
];

const tabTitles: Record<Tab, string> = {
  overview: "Resumen",
  users: "Gestión de Usuarios",
  finance: "Finanzas y Pagos",
  tickets: "Tickets de Soporte",
  verification: "Verificación de Profesionales",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <AdminOverview />;
      case "users": return <AdminUsers />;
      case "finance": return <AdminFinancePage />;
      case "tickets": return <AdminTickets />;
      case "verification": return <AdminVerification />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-card border-r border-border flex-col shrink-0">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-destructive/10 flex items-center justify-center">
              <img src="/concertame.png" alt="Concertame" className="w-6 h-6 object-contain" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-sm text-foreground">Panel de administración</h2>
              <p className="text-xs text-muted-foreground">Concertame</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.tab}
              onClick={() => setActiveTab(item.tab)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                activeTab === item.tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {item.badge && (
                <span className="ml-auto w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1.5 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="font-heading font-bold text-base md:text-lg text-foreground truncate">{tabTitles[activeTab]}</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-destructive/10">
              <Shield className="w-3.5 h-3.5 text-destructive" />
              <span className="text-xs font-semibold text-destructive">ADMIN</span>
            </div>
          </div>
        </header>

        {/* Mobile dropdown */}
        {mobileMenuOpen && isMobile && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="md:hidden bg-card border-b border-border px-4 py-3 space-y-1 z-50">
            {sidebarItems.map(item => (
              <button key={item.tab} onClick={() => { setActiveTab(item.tab); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                }`}>
                <item.icon className="w-4 h-4" /> {item.label}
                {item.badge && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">{item.badge}</span>
                )}
              </button>
            ))}
            <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10">
              <LogOut className="w-4 h-4" /> Cerrar Sesión
            </button>
          </motion.div>
        )}

        <main className="flex-1 overflow-y-auto p-3 md:p-6 pb-20 md:pb-6">
          {renderContent()}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around py-2 z-50">
        {sidebarItems.map((item) => (
          <button
            key={item.tab}
            onClick={() => { setActiveTab(item.tab); setMobileMenuOpen(false); }}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors relative ${
              activeTab === item.tab ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
            {item.badge && (
              <span className="absolute -top-0.5 right-0 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[8px] font-bold flex items-center justify-center">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default AdminDashboard;
