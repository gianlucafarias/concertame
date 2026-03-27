import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell, LogOut, Home, ClipboardList, MessageCircle, CreditCard, User,
  Search, Menu, HelpCircle, Heart, CalendarCheck, AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import NotificationPanel from "@/components/NotificationPanel";
import SupportPage from "@/components/SupportPage";
import FloatingHelpButton from "@/components/FloatingHelpButton";
import UserServicesPage from "@/components/user/UserServicesPage";
import UserChatPage, { type UserChatContactSeed } from "@/components/user/UserChatPage";
import UserPaymentsPage from "@/components/user/UserPaymentsPage";
import UserProfilePage from "@/components/user/UserProfilePage";
import FavoritesPage from "@/components/user/FavoritesPage";
import UserRequestsPage from "@/components/user/UserRequestsPage";
import RequestDetailPage from "@/components/user/RequestDetailPage";
import ServiceDetailPage from "@/components/user/ServiceDetailPage";
import BookingsPage from "@/components/user/BookingsPage";
import DisputesPage from "@/components/user/DisputesPage";
import { useServiceRequestsStore } from "@/stores/serviceRequestsStore";
import { Megaphone } from "lucide-react";
import { formatCurrencyEUR } from "@/lib/utils";

type Tab = "home" | "services" | "service-detail" | "requests" | "request-detail" | "bookings" | "disputes" | "favorites" | "chat" | "payments" | "profile" | "support";

const sidebarItems: { icon: React.ElementType; label: string; tab: Tab }[] = [
  { icon: Home, label: "Inicio", tab: "home" },
  { icon: CalendarCheck, label: "Mis Reservas", tab: "bookings" },
  { icon: ClipboardList, label: "Mis Servicios", tab: "services" },
  { icon: Megaphone, label: "Mis Solicitudes", tab: "requests" },
  { icon: AlertTriangle, label: "Reclamos", tab: "disputes" },
  { icon: Heart, label: "Favoritos", tab: "favorites" },
  { icon: MessageCircle, label: "Mensajes", tab: "chat" },
  { icon: CreditCard, label: "Pagos", tab: "payments" },
  { icon: User, label: "Mi Perfil", tab: "profile" },
  { icon: HelpCircle, label: "Soporte", tab: "support" },
];

const mobileNavItems: { icon: React.ElementType; label: string; tab: Tab }[] = [
  { icon: Home, label: "Inicio", tab: "home" },
  { icon: ClipboardList, label: "Servicios", tab: "services" },
  { icon: MessageCircle, label: "Mensajes", tab: "chat" },
  { icon: CreditCard, label: "Pagos", tab: "payments" },
  { icon: User, label: "Perfil", tab: "profile" },
];

const tabTitles: Record<Tab, string> = {
  home: "Inicio",
  bookings: "Mis Reservas",
  services: "Historial de Servicios",
  "service-detail": "Detalle del Servicio",
  requests: "Mis Solicitudes",
  "request-detail": "Detalle de Solicitud",
  disputes: "Mis Reclamos",
  favorites: "Favoritos e Historial",
  chat: "Mensajes",
  payments: "Pagos y Presupuestos",
  profile: "Mi Perfil",
  support: "Soporte",
};

const quickStats = [
  { label: "Servicios Activos", value: "2", color: "text-primary" },
  { label: "Próxima Cita", value: "Hoy 14:30", color: "text-success" },
  { label: "Mensajes sin leer", value: "2", color: "text-warning" },
  { label: "Pagos pendientes", value: "1", color: "text-destructive" },
];

interface UserDashboardLocationState {
  chatContact?: UserChatContactSeed;
  tab?: Tab;
}

const UserDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as UserDashboardLocationState | null) ?? null;
  const [activeTab, setActiveTab] = useState<Tab>(routeState?.tab ?? "home");
  const [chatContact, setChatContact] = useState<UserChatContactSeed | null>(routeState?.chatContact ?? null);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { notifications: reqNotifications } = useServiceRequestsStore();
  const unreadReqCount = reqNotifications.filter((n) => !n.read).length;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (routeState?.tab) {
      setActiveTab(routeState.tab);
    }
    if (routeState?.chatContact) {
      setChatContact(routeState.chatContact);
    }
  }, [routeState?.chatContact, routeState?.tab]);

  const renderHome = () => (
    <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">¡Hola, Alejandro! 👋</h2>
            <p className="text-muted-foreground text-sm mt-1">Aquí tienes un resumen de tu actividad</p>
          </div>
          <button
            onClick={() => navigate("/search")}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary-dark transition-colors shadow-elegant w-full sm:w-auto"
          >
            <Search className="w-4 h-4" />
            Buscar Profesionales
          </button>
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {quickStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-3 md:p-4 rounded-xl bg-card border border-border card-hover cursor-pointer"
            onClick={() => {
              if (stat.label.includes("Servicio")) setActiveTab("services");
              else if (stat.label.includes("Mensaje")) setActiveTab("chat");
              else if (stat.label.includes("Pago")) setActiveTab("payments");
            }}
          >
            <p className={`text-xl md:text-2xl font-heading font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent activity */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Recent services */}
          <div className="p-4 md:p-5 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">Servicios Recientes</h3>
              <button onClick={() => setActiveTab("services")} className="text-xs text-primary hover:underline">Ver todos</button>
            </div>
            <div className="space-y-3">
              {[
                { name: "Juan Pérez", service: "Fontanería", status: "completado", amount: 85 },
                { name: "Carlos Méndez", service: "Climatización", status: "en_curso", amount: 170 },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xs">
                      {s.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.service}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{formatCurrencyEUR(s.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent messages */}
          <div className="p-4 md:p-5 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">Mensajes Recientes</h3>
              <button onClick={() => setActiveTab("chat")} className="text-xs text-primary hover:underline">Ver todos</button>
            </div>
            <div className="space-y-3">
              {[
                { name: "Marc V.", msg: "Perfecto, entonces quedamos a las 14:00.", time: "13:20", unread: false },
                { name: "Marta Sánchez", msg: "Le envío el presupuesto.", time: "Lun", unread: true },
              ].map((m, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xs">
                      {m.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    {m.unread && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.msg}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{m.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "home": return renderHome();
      case "bookings": return <BookingsPage />;
      case "services": return <UserServicesPage onOpenDetail={(svc) => { setSelectedService(svc); setActiveTab("service-detail"); }} />;
      case "service-detail": return selectedService ? <ServiceDetailPage service={selectedService} onBack={() => setActiveTab("services")} onChat={() => setActiveTab("chat")} onReview={() => {}} /> : null;
      case "requests": return <UserRequestsPage onOpenDetail={(id) => { setSelectedRequestId(id); setActiveTab("request-detail"); }} />;
      case "request-detail": return selectedRequestId ? <RequestDetailPage requestId={selectedRequestId} onBack={() => setActiveTab("requests")} onChat={() => setActiveTab("chat")} /> : null;
      case "disputes": return <DisputesPage />;
      case "favorites": return <FavoritesPage />;
      case "chat": return <UserChatPage initialContact={chatContact} />;
      case "payments": return <UserPaymentsPage />;
      case "profile": return <UserProfilePage />;
      case "support": return <SupportPage role="user" />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-card border-r border-border flex-col shrink-0">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-heading font-bold text-lg">AR</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-heading font-bold text-sm text-foreground truncate">Alejandro Ruiz</h2>
              <p className="text-xs text-muted-foreground">Cliente</p>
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
              {item.tab === "chat" && (
                <span className="ml-auto w-5 h-5 rounded-full bg-destructive text-primary-foreground text-[10px] font-bold flex items-center justify-center">2</span>
              )}
              {item.tab === "requests" && unreadReqCount > 0 && (
                <span className="ml-auto w-5 h-5 rounded-full bg-warning text-warning-foreground text-[10px] font-bold flex items-center justify-center">{unreadReqCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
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
                {item.tab === "requests" && unreadReqCount > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-warning text-warning-foreground text-[10px] font-bold flex items-center justify-center">{unreadReqCount}</span>
                )}
              </button>
            ))}
            <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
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
              <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-destructive text-primary-foreground text-[8px] font-bold flex items-center justify-center">2</span>
            )}
          </button>
        ))}
      </nav>

      {activeTab !== "support" && activeTab !== "chat" && (
        <FloatingHelpButton onClick={() => setActiveTab("support")} />
      )}

      <NotificationPanel
        role="user"
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onNavigate={(tab) => setActiveTab(tab as Tab)}
      />
    </div>
  );
};

export default UserDashboard;
