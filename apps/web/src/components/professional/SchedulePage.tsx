import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock, MapPin, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const hours = Array.from({ length: 12 }, (_, i) => {
  const h = i + 7;
  return `${h.toString().padStart(2, "0")}:00`;
});

const daysOfWeek = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

interface Appointment {
  id: string;
  title: string;
  client: string;
  location: string;
  dayIdx: number;
  startHour: number;
  duration: number;
  color: "primary" | "success" | "warning";
}

const getWeekDates = (offset: number) => {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - now.getDay() + 1 + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
};

const appointments: Appointment[] = [
  { id: "1", title: "Mantenimiento de climatización", client: "Carlos M.", location: "Eixample", dayIdx: 0, startHour: 9, duration: 2, color: "primary" },
  { id: "2", title: "Inspección eléctrica", client: "Ana G.", location: "Sants", dayIdx: 0, startHour: 14, duration: 1.5, color: "warning" },
  { id: "3", title: "Reparación de fontanería", client: "Roberto L.", location: "Gràcia", dayIdx: 1, startHour: 9, duration: 1.5, color: "primary" },
  { id: "4", title: "Instalación de aire acondicionado", client: "María T.", location: "Sant Martí", dayIdx: 2, startHour: 10, duration: 2, color: "success" },
  { id: "5", title: "Reparación de calefacción", client: "Luis R.", location: "Les Corts", dayIdx: 3, startHour: 11, duration: 2, color: "primary" },
  { id: "6", title: "Actualización de cuadro eléctrico", client: "Patricia S.", location: "Poblenou", dayIdx: 4, startHour: 8, duration: 3, color: "warning" },
];

const SchedulePage = () => {
  const [weekOffset, setWeekOffset] = useState(0);
  const weekDates = getWeekDates(weekOffset);
  const today = new Date();

  const [selectedSlot, setSelectedSlot] = useState<{ day: number; hour: number } | null>(null);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Week nav */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 md:gap-3">
          <Button size="icon" variant="outline" className="w-8 h-8" onClick={() => setWeekOffset((o) => o - 1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">
            {weekDates[0].toLocaleDateString("es-ES", { month: "short", day: "numeric" })} -{" "}
            {weekDates[6].toLocaleDateString("es-ES", { month: "short", day: "numeric" })}
          </h3>
          <Button size="icon" variant="outline" className="w-8 h-8" onClick={() => setWeekOffset((o) => o + 1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setWeekOffset(0)}>Hoy</Button>
        </div>
        <Button size="sm" className="gap-1.5 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Bloquear horario
        </Button>
      </div>

      {/* Calendar grid */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <div className="min-w-[640px] md:min-w-[800px]">
              {/* Day headers */}
              <div className="grid grid-cols-[50px_repeat(7,1fr)] md:grid-cols-[60px_repeat(7,1fr)] border-b border-border">
                <div className="p-2" />
                {weekDates.map((date, i) => {
                  const isToday = date.toDateString() === today.toDateString();
                  return (
                    <div
                      key={i}
                      className={`p-2 md:p-3 text-center border-l border-border ${isToday ? "bg-primary/5" : ""}`}
                    >
                      <p className="text-[10px] md:text-xs text-muted-foreground font-medium">{daysOfWeek[i]}</p>
                      <p className={`text-base md:text-lg font-heading font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                        {date.getDate()}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Time grid */}
              {hours.map((hour, hIdx) => {
                const hourNum = hIdx + 7;
                return (
                  <div key={hour} className="grid grid-cols-[50px_repeat(7,1fr)] md:grid-cols-[60px_repeat(7,1fr)] border-b border-border last:border-0">
                    <div className="p-1 md:p-2 text-[10px] md:text-xs text-muted-foreground font-mono text-right pr-2 md:pr-3 pt-1">
                      {hour}
                    </div>
                    {Array.from({ length: 7 }, (_, dayIdx) => {
                      const isToday = weekDates[dayIdx].toDateString() === today.toDateString();
                      const apt = appointments.find(
                        (a) => a.dayIdx === dayIdx && a.startHour === hourNum
                      );
                      const isOccupied = appointments.some(
                        (a) => a.dayIdx === dayIdx && hourNum >= a.startHour && hourNum < a.startHour + a.duration
                      );

                      return (
                        <div
                          key={dayIdx}
                          className={`relative h-12 md:h-14 border-l border-border transition-colors cursor-pointer ${
                            isToday ? "bg-primary/[0.02]" : ""
                          } ${!isOccupied ? "hover:bg-accent/30" : ""}`}
                          onClick={() => !isOccupied && setSelectedSlot({ day: dayIdx, hour: hourNum })}
                        >
                          {apt && (
                            <div
                              className={`absolute inset-x-0.5 md:inset-x-1 top-0.5 rounded-md md:rounded-lg p-1 md:p-2 z-10 text-[10px] md:text-xs overflow-hidden border ${
                                apt.color === "primary"
                                  ? "bg-primary/10 border-primary/20 text-primary"
                                  : apt.color === "success"
                                  ? "bg-success/10 border-success/20 text-success"
                                  : "bg-warning/10 border-warning/20 text-warning"
                              }`}
                              style={{ height: `${apt.duration * (window.innerWidth < 768 ? 48 : 56) - 4}px` }}
                            >
                              <p className="font-semibold truncate">{apt.title}</p>
                              <p className="opacity-70 truncate hidden md:block">{apt.client} · {apt.location}</p>
                            </div>
                          )}
                          {selectedSlot?.day === dayIdx && selectedSlot?.hour === hourNum && (
                            <div className="absolute inset-1 rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 flex items-center justify-center">
                              <Plus className="w-4 h-4 text-primary" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Upcoming list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {appointments.slice(0, 3).map((apt) => (
          <Card key={apt.id} className="card-hover">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={
                  apt.color === "primary"
                    ? "bg-primary/10 text-primary border-primary/20"
                    : apt.color === "success"
                    ? "bg-success/10 text-success border-success/20"
                    : "bg-warning/10 text-warning border-warning/20"
                }>
                  {daysOfWeek[apt.dayIdx]} {apt.startHour}:00
                </Badge>
              </div>
              <h4 className="font-heading font-semibold text-sm text-foreground">{apt.title}</h4>
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1"><User className="w-3 h-3" />{apt.client}</p>
                <p className="flex items-center gap-1"><MapPin className="w-3 h-3" />{apt.location}</p>
                <p className="flex items-center gap-1"><Clock className="w-3 h-3" />{apt.duration}h</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SchedulePage;
