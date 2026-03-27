import MarketingLayout from "@/components/marketing/MarketingLayout";

const sections = [
  { title: "1. Aceptación de los Términos", content: "Al acceder y utilizar la plataforma Concertame, usted acepta cumplir y estar sujeto a estos Términos y Condiciones. Si no está de acuerdo con alguno de estos términos, le rogamos que no utilice nuestros servicios." },
  { title: "2. Descripción del Servicio", content: "Concertame es una plataforma tecnológica que conecta usuarios que requieren servicios del hogar con profesionales verificados. Concertame actúa únicamente como intermediario y no es responsable de la ejecución directa de los servicios." },
  { title: "3. Registro y Cuentas", content: "Para utilizar ciertos servicios de la plataforma, deberá crear una cuenta proporcionando información veraz y actualizada. Usted es responsable de mantener la confidencialidad de sus credenciales de acceso." },
  { title: "4. Uso de la Plataforma", content: "Los usuarios se comprometen a utilizar la plataforma de manera lícita y responsable. Está prohibido publicar contenido falso, ofensivo o que infrinja derechos de terceros." },
  { title: "5. Pagos y Facturación", content: "Los pagos se procesan de forma segura a través de la plataforma. Las tarifas son establecidas por los profesionales. Concertame cobra una comisión por cada transacción completada exitosamente." },
  { title: "6. Cancelaciones y Reembolsos", content: "Las cancelaciones realizadas con más de 24 horas de anticipación son gratuitas. Entre 2 y 24 horas, se aplica un cargo del 25%. Con menos de 2 horas, el cargo es del 50%. Los reembolsos se procesan en 3-5 días hábiles." },
  { title: "7. Responsabilidad", content: "Concertame no será responsable por daños directos o indirectos derivados de los servicios prestados por los profesionales. Nuestra plataforma ofrece un sistema de reclamos y mediación para resolver conflictos." },
  { title: "8. Privacidad", content: "La recopilación y tratamiento de datos personales se rige por nuestra Política de Privacidad, que forma parte integral de estos términos." },
  { title: "9. Modificaciones", content: "Concertame se reserva el derecho de modificar estos términos en cualquier momento. Las modificaciones serán notificadas a los usuarios registrados y entrarán en vigor a los 30 días de su publicación." },
  { title: "10. Contacto", content: "Para cualquier consulta sobre estos términos, puede contactarnos a través del formulario de soporte en la plataforma o enviando un correo a soporte@concertame.com." },
];

const TermsPage = () => (
  <MarketingLayout>
    <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-background">
      <div className="max-w-3xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Términos y Condiciones</h1>
          <p className="text-sm text-muted-foreground mt-3">Última actualización: 8 de marzo de 2026</p>
        </div>
        <div className="space-y-8">
          {sections.map((s) => (
            <div key={s.title}>
              <h2 className="font-heading font-semibold text-foreground text-lg mb-3">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </MarketingLayout>
);

export default TermsPage;
