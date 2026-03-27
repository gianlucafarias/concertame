import { motion } from "framer-motion";
import { HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useNavigate } from "react-router-dom";
import MarketingLayout from "@/components/marketing/MarketingLayout";

const faqs = [
  {
    category: "General",
    items: [
      { q: "¿Qué es Concertame?", a: "Concertame es una plataforma que conecta usuarios con profesionales de servicios del hogar verificados. Podés buscar, comparar, agendar y pagar de forma segura." },
      { q: "¿Concertame tiene costo para los usuarios?", a: "No, crear una cuenta y buscar profesionales es completamente gratis. Solo pagás por el servicio que contratés." },
      { q: "¿En qué ciudades están disponibles?", a: "Actualmente operamos en Buenos Aires y alrededores. Estamos expandiéndonos a otras ciudades de Argentina." },
    ],
  },
  {
    category: "Servicios",
    items: [
      { q: "¿Cómo sé que un profesional es confiable?", a: "Todos los profesionales pasan por un proceso de verificación que incluye identidad, certificaciones profesionales y antecedentes. Además, las reseñas son de clientes reales." },
      { q: "¿Puedo cancelar un servicio?", a: "Sí, podés cancelar hasta 2 horas antes sin cargo. Entre 2-24h se aplica un cargo del 25%. Más de 24h antes es gratuito." },
      { q: "¿Qué pasa si no estoy conforme con el servicio?", a: "Podés abrir un reclamo desde tu panel de usuario. Nuestro equipo de soporte revisará el caso en 24-48 horas y te ofrecerá una resolución justa." },
      { q: "¿Cómo se determinan los precios?", a: "Cada profesional establece su propia tarifa por hora. Antes de confirmar, recibís un presupuesto detallado que podés aceptar o negociar." },
    ],
  },
  {
    category: "Pagos",
    items: [
      { q: "¿Qué métodos de pago aceptan?", a: "Aceptamos tarjetas de crédito/débito, transferencia bancaria y MercadoPago. Todos los pagos son procesados de forma segura." },
      { q: "¿Cuándo se cobra el servicio?", a: "El pago se procesa una vez que el servicio es completado y confirmado por ambas partes." },
      { q: "¿Cómo funciona el reembolso?", a: "Los reembolsos se procesan en 3-5 días hábiles a tu método de pago original." },
    ],
  },
  {
    category: "Para profesionales",
    items: [
      { q: "¿Cómo me registro como profesional?", a: "Completá el formulario de registro, subí tus documentos y esperá la verificación (menos de 24h). Es gratuito y sin compromisos." },
      { q: "¿Concertame cobra comisión?", a: "Cobramos una comisión transparente por cada servicio completado. No hay cargos fijos ni costos ocultos." },
      { q: "¿Puedo elegir qué trabajos acepto?", a: "Sí, tenés control total. Podés aceptar o rechazar solicitudes según tu disponibilidad y preferencia." },
    ],
  },
];

const FAQPage = () => {
  const navigate = useNavigate();

  return (
    <MarketingLayout>
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-background">
        <div className="max-w-3xl mx-auto px-4 md:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">FAQ</span>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mt-3 mb-4">Preguntas frecuentes</h1>
            <p className="text-muted-foreground">Todo lo que necesitás saber sobre Concertame.</p>
          </motion.div>

          <div className="space-y-8">
            {faqs.map((section) => (
              <div key={section.category}>
                <h2 className="font-heading font-bold text-foreground text-lg mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-primary" />
                  {section.category}
                </h2>
                <Accordion type="single" collapsible className="space-y-2">
                  {section.items.map((faq, i) => (
                    <AccordionItem key={i} value={`${section.category}-${i}`} className="border border-border rounded-xl px-4 data-[state=open]:bg-secondary/30">
                      <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline py-4">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground pb-4">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mt-16 p-8 rounded-2xl bg-card border border-border">
            <h3 className="font-heading font-bold text-foreground text-xl mb-2">¿No encontraste lo que buscabas?</h3>
            <p className="text-sm text-muted-foreground mb-6">Nuestro equipo de soporte está disponible para ayudarte.</p>
            <Button className="rounded-xl gap-2" onClick={() => navigate("/login")}>
              Contactar soporte <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default FAQPage;
