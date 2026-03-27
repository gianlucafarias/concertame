import { useState } from "react";
import {
  Camera, Star, MapPin, Edit3, Save, CreditCard, Bell, Shield, Lock,
  Mail, Phone, ChevronRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { formatCurrencyEUR } from "@/lib/utils";

const UserProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("Alejandro Ruiz");
  const [email, setEmail] = useState("alejandro@email.com");
  const [phone, setPhone] = useState("+34 612 345 678");
  const [address, setAddress] = useState("Calle Mayor 12, 28013 Madrid, España");

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Main profile */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6">
                  <div className="relative shrink-0">
                    <div className="w-16 md:w-20 h-16 md:h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl md:text-2xl">
                      AR
                    </div>
                    <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-elegant">
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex-1 w-full">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="font-heading font-bold text-lg md:text-xl text-foreground">{name}</h3>
                        <p className="text-sm text-muted-foreground">Miembro desde Enero 2023</p>
                      </div>
                      <Button size="sm" variant={isEditing ? "default" : "outline"} className="gap-1.5 self-start" onClick={() => setIsEditing(!isEditing)}>
                        {isEditing ? <><Save className="w-4 h-4" />Guardar</> : <><Edit3 className="w-4 h-4" />Editar</>}
                      </Button>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="w-4 h-4 shrink-0" /><span className="truncate">{email}</span></span>
                      <span className="flex items-center gap-1"><Phone className="w-4 h-4 shrink-0" />{phone}</span>
                    </div>
                  </div>
                </div>

                {/* Editable fields */}
                <div className="mt-6 space-y-4">
                  {[
                    { label: "Nombre completo", value: name, setter: setName },
                    { label: "Email", value: email, setter: setEmail },
                    { label: "Teléfono", value: phone, setter: setPhone },
                    { label: "Dirección", value: address, setter: setAddress },
                  ].map((field) => (
                    <div key={field.label}>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{field.label}</label>
                      {isEditing ? (
                        <input
                          value={field.value}
                          onChange={(e) => field.setter(e.target.value)}
                          className="w-full mt-1 p-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      ) : (
                        <p className="text-sm text-foreground mt-1">{field.value}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Settings sections */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Configuración</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {[
                  { icon: Bell, label: "Notificaciones", desc: "Push, email, SMS" },
                  { icon: Lock, label: "Seguridad", desc: "Contraseña, 2FA" },
                  { icon: CreditCard, label: "Métodos de pago", desc: "Visa ****4242" },
                  { icon: MapPin, label: "Direcciones guardadas", desc: "2 direcciones" },
                ].map((item) => (
                  <button key={item.label} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </button>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right: Stats */}
        <div className="space-y-4 md:space-y-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Resumen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Servicios completados", value: "12" },
                  { label: "Total gastado", value: formatCurrencyEUR(1850) },
                  { label: "Profesionales favoritos", value: "4" },
                  { label: "Reseñas dejadas", value: "8" },
                ].map((stat) => (
                  <div key={stat.label} className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className="text-sm font-semibold text-foreground">{stat.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-5 text-center">
                <Shield className="w-8 h-8 mx-auto mb-2 text-primary-foreground/80" />
                <h4 className="font-heading font-bold text-sm">Cuenta Verificada</h4>
                <p className="text-xs text-primary-foreground/70 mt-1">Email y teléfono verificados</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage;
