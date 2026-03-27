import { motion } from "framer-motion";
import { DollarSign, Calendar, Shield, TrendingUp, Users, Star, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import MarketingLayout from "@/components/marketing/MarketingLayout";

const perks = [
  { icon: Users, title: "Clientes cerca tuyo", description: "Recibí solicitudes de clientes en tu zona. Sin necesidad de publicidad." },
  { icon: DollarSign, title: "Cobrá lo que vale tu trabajo", description: "Vos ponés tu tarifa. Sin comisiones ocultas, cobros transparentes." },
  { icon: Calendar, title: "Manejá tu agenda", description: "Aceptá trabajos según tu disponibilidad. Control total de tu horario." },
  { icon: TrendingUp, title: "Crecé tu negocio", description: "Construí tu reputación con reseñas verificadas y perfil profesional." },
];

const stats = [
  { value: "2,400+", label: "Profesionales activos" },
  { value: "15,000+", label: "Servicios completados" },
  { value: "4.8/5", label: "Satisfacción promedio" },
  { value: "< 2h", label: "Tiempo de respuesta" },
];

const ForProfessionalsPage = () => {
  const navigate = useNavigate();

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Para profesionales</span>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mt-3 mb-4">
              Hacé crecer tu negocio con <span className="text-gradient">Concertame</span>
            </h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto mb-8">
              Unite a la red de profesionales verificados más grande. Recibí clientes, manejá tu agenda y cobrá de forma segura.
            </p>
            <Button size="lg" className="rounded-xl px-8 gap-2" onClick={() => navigate("/professional/onboarding")}>
              Registrarme como profesional <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-card border-y border-border">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <p className="text-2xl md:text-3xl font-heading font-bold text-primary">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">¿Por qué unirte?</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {perks.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 rounded-2xl bg-card border border-border"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-4">
                  <p.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground text-lg mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How to join */}
      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Empezá en 3 pasos</h2>
          </div>
          <div className="space-y-6">
            {[
              { step: 1, title: "Creá tu perfil", desc: "Completá tu información profesional, certificaciones y zona de cobertura." },
              { step: 2, title: "Verificá tu identidad", desc: "Subí tus documentos. Verificamos en menos de 24 horas." },
              { step: 3, title: "Empezá a recibir clientes", desc: "Tu perfil aparece en las búsquedas. Aceptá solicitudes y crecé." },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-4 p-5 rounded-2xl bg-background border border-border">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="text-primary-foreground font-heading font-bold">{s.step}</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-foreground">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-3xl mx-auto px-4 md:px-6 text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">¿Listo para unirte?</h2>
          <p className="text-muted-foreground mb-8">El registro es gratuito. Empezá a recibir clientes hoy.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="rounded-xl px-8 gap-2 w-full sm:w-auto" onClick={() => navigate("/professional/onboarding")}>
              Registrarme ahora <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Sin costo de registro</span>
            <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Sin compromisos</span>
            <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Cobrá directo</span>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default ForProfessionalsPage;
