import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Megaphone, MapPin, Clock, DollarSign, Camera, Search,
  Star, ChevronRight, Edit3, Trash2, X, CheckCircle2,
  AlertTriangle, Users, UserCheck, ChevronDown, MessageCircle
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  useServiceRequestsStore,
  type ServiceRequest,
  type RequestStatus,
} from "@/stores/serviceRequestsStore";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrencyEUR } from "@/lib/utils";
import { normalizeCategoryLabel } from "@/lib/marketplace";

const statusConfig: Record<RequestStatus, { label: string; color: string; icon: React.ElementType }> = {
  activa: { label: "Activa", color: "bg-primary/10 text-primary border-primary/20", icon: Megaphone },
  con_postulantes: { label: "Con interesados", color: "bg-warning/10 text-warning border-warning/20", icon: Users },
  asignada: { label: "Asignada", color: "bg-success/10 text-success border-success/20", icon: UserCheck },
  completada: { label: "Completada", color: "bg-muted text-muted-foreground border-border", icon: CheckCircle2 },
  cancelada: { label: "Cancelada", color: "bg-destructive/10 text-destructive border-destructive/20", icon: X },
};

const urgencyLabels = { urgent: "Urgente", soon: "Próximos días", flexible: "Flexible" };

const statusTabs: { key: RequestStatus | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "activa", label: "Activas" },
  { key: "con_postulantes", label: "Con interesados" },
  { key: "asignada", label: "Asignadas" },
  { key: "completada", label: "Completadas" },
];

interface UserRequestsPageProps {
  onOpenDetail?: (id: string) => void;
}

const UserRequestsPage = ({ onOpenDetail }: UserRequestsPageProps) => {
  const { requests, updateRequest, deleteRequest, cancelRequest, assignProfessional } = useServiceRequestsStore();
  const userRequests = requests.filter((r) => r.userId === "user-1");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "todas">("todas");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLocation, setEditLocation] = useState("");

  const filtered = userRequests.filter((r) => {
    const matchesStatus = statusFilter === "todas" || r.status === statusFilter;
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const startEdit = (req: ServiceRequest) => {
    setEditingId(req.id);
    setEditTitle(req.title);
    setEditDescription(req.description);
    setEditLocation(req.location);
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateRequest(editingId, { title: editTitle, description: editDescription, location: editLocation });
    setEditingId(null);
    toast.success("Solicitud actualizada");
  };

  const handleDelete = (id: string) => {
    deleteRequest(id);
    setDeleteConfirmId(null);
    toast.success("Solicitud eliminada");
  };

  const handleCancel = (id: string) => {
    cancelRequest(id);
    toast.info("Solicitud cancelada");
  };

  const handleAssign = (requestId: string, proId: string) => {
    assignProfessional(requestId, proId);
    toast.success("Profesional asignado");
  };

  const timeAgo = (date: Date) => {
    const mins = Math.floor((Date.now() - date.getTime()) / 60000);
    if (mins < 60) return `Hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${Math.floor(hours / 24)}d`;
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg md:text-xl text-foreground flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" />
            Mis Solicitudes
          </h2>
          <p className="text-sm text-muted-foreground">{userRequests.length} solicitudes publicadas</p>
        </div>
        <div className="flex gap-2">
          {userRequests.filter((r) => r.status === "con_postulantes").length > 0 && (
            <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">
              {userRequests.filter((r) => r.status === "con_postulantes").length} con interesados
            </Badge>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar solicitudes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 md:px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
              statusFilter === tab.key ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {statusFilter === tab.key && (
              <motion.div layoutId="user-requests-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
        <div className="ml-auto flex items-center text-sm text-muted-foreground pr-2 whitespace-nowrap">
          {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Request cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((request) => {
            const st = statusConfig[request.status];
            const isExpanded = expandedId === request.id;
            const isEditing = editingId === request.id;
            const StatusIcon = st.icon;

            return (
              <motion.div
                key={request.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
              >
                <Card className={`overflow-hidden transition-all ${request.status === "cancelada" ? "opacity-60" : ""}`}>
                  <CardContent className="p-4 md:p-5">
                    {isEditing ? (
                      /* Edit mode */
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                            <Edit3 className="w-4 h-4 text-primary" /> Editar solicitud
                          </h3>
                          <button onClick={() => setEditingId(null)} className="p-1 rounded-lg hover:bg-secondary text-muted-foreground">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Título" className="bg-secondary border-0" />
                        <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Descripción" className="bg-secondary border-0 min-h-[80px] resize-none" />
                        <Input value={editLocation} onChange={(e) => setEditLocation(e.target.value)} placeholder="Ubicación" className="bg-secondary border-0" />
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancelar</Button>
                          <Button size="sm" onClick={saveEdit}>Guardar</Button>
                        </div>
                      </motion.div>
                    ) : (
                      /* View mode */
                      <div className="flex items-start gap-3 md:gap-4">
                        <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <StatusIcon className="w-5 h-5 text-primary" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">{request.title}</h3>
                            <Badge className={`shrink-0 text-[10px] ${st.color}`}>{st.label}</Badge>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mb-2">
                            <Badge variant="outline" className="text-[10px]">{normalizeCategoryLabel(request.category) ?? request.category}</Badge>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{request.location}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(request.createdAt)}</span>
                          </div>

                          <p className={`text-sm text-muted-foreground ${isExpanded ? "" : "line-clamp-2"}`}>
                            {request.description}
                          </p>

                          {/* Interested professionals */}
                          {request.interestedProfessionals.length > 0 && (
                            <div className="mt-2 flex items-center gap-2">
                              <div className="flex -space-x-2">
                                {request.interestedProfessionals.slice(0, 3).map((pro) => (
                                  <div
                                    key={pro.id}
                                    className="w-7 h-7 rounded-full bg-primary/10 border-2 border-card flex items-center justify-center"
                                    title={pro.name}
                                  >
                                    <span className="text-[9px] font-bold text-primary">{pro.initials}</span>
                                  </div>
                                ))}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {request.interestedProfessionals.length} interesado{request.interestedProfessionals.length > 1 ? "s" : ""}
                              </span>
                            </div>
                          )}

                          {/* Assigned professional */}
                          {request.assignedProfessional && (
                            <div className="mt-2 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-success/5 border border-success/20">
                              <div className="w-7 h-7 rounded-full bg-success/10 flex items-center justify-center">
                                <span className="text-[9px] font-bold text-success">{request.assignedProfessional.initials}</span>
                              </div>
                              <span className="text-xs font-medium text-success">{request.assignedProfessional.name} — Asignado</span>
                            </div>
                          )}

                          {/* Expanded details */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-3 pt-3 border-t border-border space-y-3">
                                  <div className="flex items-center gap-4 flex-wrap text-xs">
                                    {request.budget && (
                                      <span className="flex items-center gap-1 text-foreground font-medium">
                                        <DollarSign className="w-3.5 h-3.5 text-primary" />
                                        {formatCurrencyEUR(request.budget.min)} — {formatCurrencyEUR(request.budget.max)}
                                      </span>
                                    )}
                                    <span className="flex items-center gap-1 text-foreground font-medium">
                                      <AlertTriangle className="w-3.5 h-3.5 text-primary" />
                                      {urgencyLabels[request.urgency]}
                                    </span>
                                    {request.availability && (
                                      <span className="flex items-center gap-1 text-foreground font-medium">
                                        <Clock className="w-3.5 h-3.5 text-primary" />
                                        {request.availability}
                                      </span>
                                    )}
                                    {request.photos.length > 0 && (
                                      <span className="flex items-center gap-1 text-foreground font-medium">
                                        <Camera className="w-3.5 h-3.5 text-primary" />
                                        {request.photos.length} foto{request.photos.length > 1 ? "s" : ""}
                                      </span>
                                    )}
                                  </div>

                                  {/* Interested professionals detail */}
                                  {request.interestedProfessionals.length > 0 && request.status !== "completada" && (
                                    <div className="space-y-2">
                                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profesionales interesados</p>
                                      {request.interestedProfessionals.map((pro) => (
                                        <div key={pro.id} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/50">
                                          <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                              <span className="text-[10px] font-bold text-primary">{pro.initials}</span>
                                            </div>
                                            <div>
                                              <p className="text-sm font-medium text-foreground">{pro.name}</p>
                                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Star className="w-3 h-3 text-warning fill-warning" />
                                                {pro.rating} · {pro.specialty}
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex gap-1.5">
                                            <Button size="sm" variant="outline" className="text-xs h-7 gap-1">
                                              <MessageCircle className="w-3 h-3" /> Chat
                                            </Button>
                                            {request.status !== "asignada" && (
                                              <Button size="sm" className="text-xs h-7" onClick={() => handleAssign(request.id, pro.id)}>
                                                Asignar
                                              </Button>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Actions */}
                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            {onOpenDetail && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 text-xs"
                                onClick={() => onOpenDetail(request.id)}
                              >
                                Ver detalle <ChevronRight className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 text-xs"
                              onClick={() => setExpandedId(isExpanded ? null : request.id)}
                            >
                              {isExpanded ? "Menos" : "Expandir"}
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                            </Button>
                            {(request.status === "activa" || request.status === "con_postulantes") && (
                              <>
                                <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => startEdit(request)}>
                                  <Edit3 className="w-3.5 h-3.5" /> Editar
                                </Button>
                                <Button size="sm" variant="outline" className="gap-1.5 text-xs text-destructive hover:bg-destructive/10" onClick={() => handleCancel(request.id)}>
                                  Cancelar
                                </Button>
                              </>
                            )}
                            {request.status === "cancelada" && (
                              <Button size="sm" variant="outline" className="gap-1.5 text-xs text-destructive hover:bg-destructive/10" onClick={() => setDeleteConfirmId(request.id)}>
                                <Trash2 className="w-3.5 h-3.5" /> Eliminar
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={Megaphone}
          title="No hay solicitudes"
          description="Publicá una solicitud para que los profesionales te contacten con sus presupuestos."
          actionLabel="Buscar profesionales"
          onAction={() => window.location.href = "/search"}
        />
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar solicitud?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La solicitud será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserRequestsPage;
