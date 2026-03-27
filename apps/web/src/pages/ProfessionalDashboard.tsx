import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Settings, LogOut, ClipboardList, Calendar, User,
  Search, HeadphonesIcon, Briefcase, CreditCard, MessageCircle, Menu
} from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import JobsPage from "@/components/professional/JobsPage";
import EarningsPage from "@/components/professional/EarningsPage";
import SchedulePage from "@/components/professional/SchedulePage";
import ProfilePage from "@/components/professional/ProfilePage";
import ProfessionalChatPage from "@/components/professional/ProfessionalChatPage";
import SettingsPage from "@/components/professional/SettingsPage";
import NotificationPanel from "@/components/NotificationPanel";
import SupportPage from "@/components/SupportPage";
import FloatingHelpButton from "@/components/FloatingHelpButton";
import ServiceRequestsPage from "@/components/professional/ServiceRequestsPage";
import ProfessionalDemandDashboard from "@/components/professional/ProfessionalDemandDashboard";

type Tab = "dashboard" | "jobs" | "requests" | "chat" | "earnings" | "schedule" | "profile" | "settings" | "support";

const sidebarItems: { icon: React.ElementType; label: string; tab: Tab }[] = [
  { icon: Search, label: "Buscar", tab: "dashboard" },
  { icon: Briefcase, label: "Trabajos", tab: "jobs" },
  { icon: ClipboardList, label: "Solicitudes", tab: "requests" },
  { icon: MessageCircle, label: "Chat", tab: "chat" },
  { icon: CreditCard, label: "Ingresos", tab: "earnings" },
  { icon: Calendar, label: "Agenda", tab: "schedule" },
  { icon: User, label: "Perfil", tab: "profile" },
  { icon: HeadphonesIcon, label: "Soporte", tab: "support" },
  { icon: Settings, label: "Configuración", tab: "settings" },
];

const mobileNavItems: { icon: React.ElementType; label: string; tab: Tab }[] = [
  { icon: Search, label: "Buscar", tab: "dashboard" },
  { icon: Briefcase, label: "Trabajos", tab: "jobs" },
  { icon: MessageCircle, label: "Chat", tab: "chat" },
  { icon: CreditCard, label: "Pagos", tab: "earnings" },
  { icon: User, label: "Perfil", tab: "profile" },
];

const tabTitles: Record<Tab, string> = {
  dashboard: "Buscar solicitudes",
  jobs: "Trabajos",
  requests: "Solicitudes de Clientes",
  chat: "Chat con Clientes",
  earnings: "Pagos y Ganancias",
  schedule: "Agenda",
  profile: "Mi Perfil",
  settings: "Configuración",
  support: "Soporte",
};

const ProfessionalDashboard = () => {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const isMobile = useIsMobile();

  const renderDashboardContent = () => (
    <ProfessionalDemandDashboard onOpenRequests={() => setActiveTab("requests")} />
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard": return renderDashboardContent();
      case "jobs": return <JobsPage />;
      case "requests": return <ServiceRequestsPage />;
      case "chat": return <ProfessionalChatPage />;
      case "earnings": return <EarningsPage />;
      case "schedule": return <SchedulePage />;
      case "profile": return <ProfilePage />;
      case "settings": return <SettingsPage />;
      case "support": return <SupportPage role="professional" />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:h-screen md:flex-row md:overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex h-screen w-64 shrink-0 flex-col border-r border-border bg-card">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-heading font-bold text-lg">TP</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-heading font-bold text-sm text-foreground truncate">Portal técnico</h2>
              <p className="text-xs text-muted-foreground">ID: #88291-TX</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs font-medium text-muted-foreground">ESTADO</span>
            <button onClick={() => setIsOnline(!isOnline)} className={`relative w-10 h-5 rounded-full transition-colors ${isOnline ? "bg-success" : "bg-muted"}`}>
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-card shadow-sm transition-transform ${isOnline ? "left-5" : "left-0.5"}`} />
            </button>
            <span className={`text-xs font-semibold ${isOnline ? "text-success" : "text-muted-foreground"}`}>{isOnline ? "Disponible" : "No disponible"}</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.tab}
              onClick={() => setActiveTab(item.tab)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {item.tab === "chat" && (
                <span className="ml-auto w-5 h-5 rounded-full bg-destructive text-primary-foreground text-[10px] font-bold flex items-center justify-center">1</span>
              )}
              {item.tab === "requests" && (
                <span className="ml-auto w-5 h-5 rounded-full bg-warning text-warning-foreground text-[10px] font-bold flex items-center justify-center">4</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1.5 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="font-heading font-bold text-base md:text-lg text-foreground truncate">{tabTitles[activeTab]}</h1>
          </div>
          <button
            className="relative p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
            onClick={() => setNotificationsOpen(true)}
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
          </button>
        </header>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-card border-b border-border px-4 py-3 space-y-1 z-50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">ESTADO</span>
                <button onClick={() => setIsOnline(!isOnline)} className={`relative w-10 h-5 rounded-full transition-colors ${isOnline ? "bg-success" : "bg-muted"}`}>
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-card shadow-sm transition-transform ${isOnline ? "left-5" : "left-0.5"}`} />
                </button>
                <span className={`text-xs font-semibold ${isOnline ? "text-success" : "text-muted-foreground"}`}>{isOnline ? "Disponible" : "No disponible"}</span>
              </div>
            </div>
            {sidebarItems.filter(i => !mobileNavItems.find(m => m.tab === i.tab)).map((item) => (
              <button
                key={item.tab}
                onClick={() => { setActiveTab(item.tab); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
            <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
              <LogOut className="w-4 h-4" /> Cerrar sesión
            </button>
          </motion.div>
        )}

        <main className={activeTab === "dashboard" ? "flex-1 min-h-0 overflow-hidden" : "flex-1 overflow-y-auto p-3 md:p-6 pb-20 md:pb-6"}>
          {renderContent()}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around py-2 z-50">
        {mobileNavItems.map((item) => (
          <button
            key={item.tab}
            onClick={() => { setActiveTab(item.tab); setMobileMenuOpen(false); }}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors relative ${
              activeTab === item.tab ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
            {item.tab === "chat" && (
              <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-destructive text-primary-foreground text-[8px] font-bold flex items-center justify-center">1</span>
            )}
          </button>
        ))}
      </nav>

      {activeTab !== "support" && activeTab !== "chat" && (
        <FloatingHelpButton onClick={() => setActiveTab("support")} />
      )}

      <NotificationPanel
        role="professional"
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onNavigate={(tab) => setActiveTab(tab as Tab)}
      />
    </div>
  );
};

export default ProfessionalDashboard;
