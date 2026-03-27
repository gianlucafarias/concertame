import { motion } from "framer-motion";
import { Search, Calendar, MessageCircle, CreditCard, Shield, CheckCircle, ArrowRight, Star, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import MarketingLayout from "@/components/marketing/MarketingLayout";

const steps = [
  { icon: Search, title: "Describe tu necesidad", description: "Cuéntanos qué problema tienes. Nuestro asistente inteligente te guía con preguntas para encontrar al profesional ideal.", color: "text-primary" },
  { icon: Calendar, title: "Elige y agenda", description: "Compara profesionales verificados por precio, valoraciones y disponibilidad. Agenda directamente desde la plataforma.", color: "text-success" },
  { icon: MessageCircle, title: "Aprueba el presupuesto", description: "Recibe un presupuesto detallado por chat. Al aprobarlo, se comparten los datos de contacto y el profesional se prepara.", color: "text-warning" },
  { icon: CreditCard, title: "Paga de forma segura", description: "Pago integrado al completar el servicio. Facturación automática y garantía de satisfacción de 30 días.", color: "text-primary" },
];

const benefits = [
  { icon: Shield, title: "Profesionales verificados", description: "Verificamos identidad, certificaciones y antecedentes de cada profesional." },
  { icon: Star, title: "Valoraciones reales", description: "Solo clientes que contrataron pueden dejar reseñas. Sin valoraciones falsas." },
  { icon: Users, title: "Soporte dedicado", description: "Equipo de atención disponible para resolver cualquier inconveniente." },
  { icon: Clock, title: "Garantía de respuesta", description: "Los profesionales responden en menos de 2 horas o te buscamos otro." },
];

const HowItWorksPage = () => {
  const navigate = useNavigate();

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Proceso simple</span>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mt-3 mb-4">¿Cómo funciona Concertame?</h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
              En 4 sencillos pasos tendrás a un profesional verificado resolviendo tu problema.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="space-y-12 md:space-y-16">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`flex flex-col md:flex-row items-center gap-8 ${i % 2 === 1 ? "md:flex-row-reverse" : ""}`}
              >
                <div className="w-24 h-24 rounded-3xl bg-accent flex items-center justify-center shrink-0">
                  <step.icon className={`w-10 h-10 ${step.color}`} />
                </div>
                <div className="text-center md:text-left flex-1">
                  <div className="text-xs font-bold text-primary mb-2">PASO {i + 1}</div>
                  <h3 className="font-heading font-bold text-foreground text-xl md:text-2xl mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">¿Por qué elegir Concertame?</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {benefits.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 rounded-2xl bg-card border border-border"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-4">
                  <b.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground text-lg mb-2">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-3xl mx-auto px-4 md:px-6 text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">¿Listo para empezar?</h2>
          <p className="text-muted-foreground mb-8">Crear una cuenta es gratis y solo toma un minuto.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="rounded-xl px-8 gap-2 w-full sm:w-auto" onClick={() => navigate("/login")}>
              Crear cuenta gratis <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" className="rounded-xl px-8 w-full sm:w-auto" onClick={() => navigate("/search")}>
              Explorar profesionales
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default HowItWorksPage;
