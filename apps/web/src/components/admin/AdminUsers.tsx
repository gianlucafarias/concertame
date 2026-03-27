import { useState } from "react";
import {
  Search, MoreVertical, Shield, ShieldOff, Eye, Mail, Phone,
  User, Briefcase, Filter, ChevronDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

type UserRole = "client" | "professional";
type UserStatus = "active" | "suspended" | "pending";
type FilterRole = "all" | UserRole;
type FilterStatus = "all" | UserStatus;

interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  services: number;
  rating: number;
}

const mockUsers: AppUser[] = [
  { id: "u1", name: "Alejandro Ruiz", email: "alejandro@email.com", phone: "+34 612 345 678", role: "client", status: "active", joined: "15 Ene 2026", services: 8, rating: 4.8 },
  { id: "u2", name: "Ana García", email: "ana@email.com", phone: "+34 623 456 789", role: "client", status: "active", joined: "22 Feb 2026", services: 3, rating: 4.5 },
  { id: "u3", name: "Marcus Villareal", email: "marcus@email.com", phone: "+34 634 567 890", role: "professional", status: "active", joined: "10 Dic 2025", services: 45, rating: 4.9 },
  { id: "u4", name: "Marta Sánchez", email: "marta@email.com", phone: "+34 645 678 901", role: "professional", status: "active", joined: "05 Ene 2026", services: 32, rating: 4.7 },
  { id: "u5", name: "Juan Pérez", email: "juan@email.com", phone: "+34 656 789 012", role: "professional", status: "suspended", joined: "18 Nov 2025", services: 12, rating: 3.2 },
  { id: "u6", name: "Roberto López", email: "roberto@email.com", phone: "+34 667 890 123", role: "client", status: "active", joined: "01 Mar 2026", services: 1, rating: 0 },
  { id: "u7", name: "Carlos Méndez", email: "carlos@email.com", phone: "+34 678 901 234", role: "professional", status: "pending", joined: "07 Mar 2026", services: 0, rating: 0 },
  { id: "u8", name: "Laura Fernández", email: "laura@email.com", phone: "+34 689 012 345", role: "client", status: "suspended", joined: "20 Feb 2026", services: 5, rating: 2.1 },
];

const statusConfig: Record<UserStatus, { label: string; color: string; bg: string }> = {
  active: { label: "Activo", color: "text-success", bg: "bg-success/10" },
  suspended: { label: "Suspendido", color: "text-destructive", bg: "bg-destructive/10" },
  pending: { label: "Pendiente", color: "text-warning", bg: "bg-warning/10" },
};

const AdminUsers = () => {
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<FilterRole>("all");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const matchStatus = statusFilter === "all" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const toggleSuspend = (id: string) => {
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: u.status === "suspended" ? "active" as UserStatus : "suspended" as UserStatus } : u
    ));
  };

  return (
    <div className="space-y-4">
      {/* Header & search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar por nombre o email..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-10 rounded-xl" />
        </div>
        <div className="flex gap-2">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value as FilterRole)}
            className="px-3 py-2 rounded-xl border border-border bg-card text-sm text-foreground"
          >
            <option value="all">Todos los roles</option>
            <option value="client">Clientes</option>
            <option value="professional">Profesionales</option>
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as FilterStatus)}
            className="px-3 py-2 rounded-xl border border-border bg-card text-sm text-foreground"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="suspended">Suspendidos</option>
            <option value="pending">Pendientes</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-foreground">{users.length}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-success">{users.filter(u => u.status === "active").length}</p>
          <p className="text-[10px] text-muted-foreground">Activos</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-destructive">{users.filter(u => u.status === "suspended").length}</p>
          <p className="text-[10px] text-muted-foreground">Suspendidos</p>
        </div>
        <div className="p-3 rounded-xl bg-card border border-border text-center">
          <p className="text-lg font-bold text-warning">{users.filter(u => u.status === "pending").length}</p>
          <p className="text-[10px] text-muted-foreground">Pendientes</p>
        </div>
      </div>

      {/* User list */}
      <div className="space-y-2">
        {filtered.map((user) => {
          const st = statusConfig[user.status];
          return (
            <motion.div key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="p-4 rounded-xl bg-card border border-border hover:shadow-elegant transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                  {user.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground">{user.name}</p>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      {user.role === "client" ? "Cliente" : "Profesional"}
                    </Badge>
                    <Badge className={`${st.bg} ${st.color} border-0 text-[10px] px-1.5 py-0`}>{st.label}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{user.email}</span>
                    <span className="hidden sm:flex items-center gap-1"><Phone className="w-3 h-3" />{user.phone}</span>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-4 text-center">
                  <div>
                    <p className="text-sm font-bold text-foreground">{user.services}</p>
                    <p className="text-[10px] text-muted-foreground">Servicios</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{user.rating > 0 ? `⭐ ${user.rating}` : "—"}</p>
                    <p className="text-[10px] text-muted-foreground">Rating</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{user.joined}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSelectedUser(selectedUser?.id === user.id ? null : user)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className={`h-8 w-8 ${user.status === "suspended" ? "text-success hover:text-success" : "text-destructive hover:text-destructive"}`}
                    onClick={() => toggleSuspend(user.id)}
                  >
                    {user.status === "suspended" ? <Shield className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Expanded detail */}
              {selectedUser?.id === user.id && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="mt-3 pt-3 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs"
                >
                  <div><span className="text-muted-foreground">Email:</span><p className="font-medium text-foreground">{user.email}</p></div>
                  <div><span className="text-muted-foreground">Teléfono:</span><p className="font-medium text-foreground">{user.phone}</p></div>
                  <div><span className="text-muted-foreground">Registrado:</span><p className="font-medium text-foreground">{user.joined}</p></div>
                  <div><span className="text-muted-foreground">Servicios:</span><p className="font-medium text-foreground">{user.services} completados</p></div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="p-8 text-center rounded-xl border border-border bg-card">
            <User className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No se encontraron usuarios</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
