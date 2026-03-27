import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Star, Calendar, Zap, Wrench, Wind, ChevronRight, CheckCircle, MessageCircle, CreditCard } from "lucide-react";
import LiveActivityHero from "@/components/LiveActivityHero";
import BrandLogo from "@/components/BrandLogo";
import DemoPanelNav from "@/components/DemoPanelNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import SearchWizard from "@/components/SearchWizard";

const categories = [
  { name: "Fontanería", icon: Wrench, count: 124 },
  { name: "Electricidad", icon: Zap, count: 98 },
  { name: "Climatización", icon: Wind, count: 67 },
];

const steps = [
  {
    icon: Search,
    title: "Describe tu necesidad",
    description: "Cuéntanos qué problema tienes y responde unas preguntas rápidas para encontrar al experto ideal.",
  },
  {
    icon: Calendar,
    title: "Elige profesional y agenda",
    description: "Compara profesionales verificados por precio, valoraciones y disponibilidad. Agenda directamente.",
  },
  {
    icon: MessageCircle,
    title: "Aprueba el presupuesto",
    description: "Recibe un presupuesto detallado por chat. Al aprobarlo se comparten los datos de contacto.",
  },
  {
    icon: CreditCard,
    title: "Paga de forma segura",
    description: "Pago integrado al completar el servicio. Facturación automática y garantía de satisfacción.",
  },
];

const featuredPros = [
  { name: "Sergio Ferrer", specialty: "Fontanería", rating: 4.9, reviews: 128, avatar: "SF", rate: 65, area: "Eixample" },
  { name: "Laura Costa", specialty: "Electricidad", rating: 4.8, reviews: 93, avatar: "LC", rate: 72, area: "Gràcia" },
  { name: "Nuria Soler", specialty: "Climatización", rating: 4.7, reviews: 64, avatar: "NS", rate: 79, area: "Sant Martí" },
];

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showWizard, setShowWizard] = useState(false);
  const [wizardCategory, setWizardCategory] = useState<string | undefined>();
  const navigate = useNavigate();

  const handleSearch = () => {
    setWizardCategory(undefined);
    setShowWizard(true);
  };

  const handleCategoryClick = (categoryName: string) => {
    setWizardCategory(categoryName);
    setShowWizard(true);
  };

  const handleExploreProfessionals = () => {
    navigate("/search");
  };

  const handleFeaturedProfessionalClick = (category: string) => {
    navigate("/search", { state: { category } });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <BrandLogo textClassName="text-foreground" />
          <nav className="hidden md:flex items-center gap-6">
            <a href="#como-funciona" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Cómo funciona</a>
            <a href="#categorias" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Servicios</a>
            <a href="#profesionales" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Profesionales</a>
          </nav>
          <DemoPanelNav className="hidden xl:flex" compact />
          <Button variant="outline" size="sm" onClick={() => navigate("/search")} className="xl:hidden rounded-xl">
            Ir a la demo
          </Button>
        </div>
      </header>

      {/* Hero with map background */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden pt-16">
        <LiveActivityHero />

        {/* Search box */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 text-center max-w-2xl w-full px-4 md:px-6"
          style={{ zIndex: 10 }}
        >
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            Encuentra al profesional <br className="hidden sm:block" />
            <span className="text-gradient">perfecto cerca de ti</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg mb-8 max-w-lg mx-auto">
            Conectamos usuarios con técnicos verificados. Busca, agenda y paga de forma segura.
          </p>

          {/* Search bar */}
          <div className="glass-card rounded-2xl p-2 flex flex-col sm:flex-row items-center gap-2 max-w-xl mx-auto">
            <div className="flex-1 flex items-center gap-2 pl-4 w-full">
              <Search className="w-5 h-5 text-muted-foreground shrink-0" />
              <Input
                placeholder="¿Qué servicio necesitas?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="border-0 bg-transparent shadow-none focus-visible:ring-0 text-base"
              />
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3 border-l border-border">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground whitespace-nowrap">Mi ubicación</span>
            </div>
            <Button size="lg" className="rounded-xl px-6 shrink-0 w-full sm:w-auto" onClick={handleSearch}>
              Buscar
            </Button>
          </div>

          {/* Quick categories */}
          <div className="flex items-center justify-center gap-2 md:gap-3 mt-6 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => handleCategoryClick(cat.name)}
                className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-full bg-card/80 backdrop-blur-sm border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all"
              >
                <cat.icon className="w-4 h-4" />
                {cat.name}
              </button>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-16 md:py-24 bg-card">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-16"
          >
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Proceso simple</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mt-2">¿Cómo funciona?</h2>
            <p className="text-muted-foreground mt-3 max-w-md mx-auto">En 4 sencillos pasos tendrás a un profesional verificado en tu puerta.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="w-14 md:w-16 h-14 md:h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <step.icon className="w-6 md:w-7 h-6 md:h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <div className="text-xs font-bold text-primary mb-2">PASO {i + 1}</div>
                <h3 className="font-heading font-semibold text-foreground text-base md:text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categorias" className="py-16 md:py-24 bg-background">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-16"
          >
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Servicios</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mt-2">Categorías populares</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                onClick={() => handleCategoryClick(cat.name)}
                className="p-4 md:p-6 rounded-2xl bg-card border border-border card-hover cursor-pointer group"
              >
                <div className="w-10 md:w-12 h-10 md:h-12 rounded-xl bg-accent flex items-center justify-center mb-3 md:mb-4 group-hover:bg-primary transition-colors">
                  <cat.icon className="w-5 md:w-6 h-5 md:h-6 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">{cat.name}</h3>
                <p className="text-xs md:text-sm text-muted-foreground">{cat.count} profesionales</p>
                <ChevronRight className="w-4 h-4 text-muted-foreground mt-2 md:mt-3 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured professionals */}
      <section id="profesionales" className="py-16 md:py-24 bg-card">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-16"
          >
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Top valorados</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mt-2">Profesionales destacados</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {featuredPros.map((pro, i) => (
              <motion.div
                key={pro.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-5 md:p-6 rounded-2xl bg-background border border-border card-hover cursor-pointer"
                onClick={() => handleFeaturedProfessionalClick(pro.specialty)}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 md:w-14 h-12 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold">
                    {pro.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading font-semibold text-foreground text-sm md:text-base">{pro.name}</h3>
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground">{pro.specialty}</p>
                    <p className="text-[11px] text-muted-foreground">{pro.area}, Barcelona</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 md:gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-warning fill-warning" />
                      {pro.rating}
                    </span>
                    <span className="text-xs">({pro.reviews} reseñas)</span>
                  </div>
                  <span className="font-heading font-bold text-primary text-lg">{pro.rate}€</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-3xl mx-auto px-4 md:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
              ¿Listo para encontrar tu profesional?
            </h2>
            <p className="text-muted-foreground text-base md:text-lg mb-8">
              Únete a miles de usuarios que ya confían en ConcertaMe para resolver sus necesidades del hogar.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="rounded-xl px-8 w-full sm:w-auto" onClick={() => navigate("/login")}>
                Crear cuenta gratis
              </Button>
              <Button variant="outline" size="lg" className="rounded-xl px-8 w-full sm:w-auto" onClick={handleExploreProfessionals}>
                Explorar profesionales
              </Button>
            </div>
            <div className="mt-4">
              <Button variant="link" className="text-primary" onClick={() => navigate("/professional/onboarding")}>
                ¿Eres profesional? Regístrate aquí →
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 mt-8 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Gratis para usuarios</span>
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Profesionales verificados</span>
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Pagos seguros</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground">ConcertaMe</span>
            </div>
            <nav className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              <a href="/como-funciona" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Cómo funciona</a>
              <a href="/para-profesionales" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Para profesionales</a>
              <a href="/faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
              <a href="/terminos" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Términos</a>
            </nav>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6">© 2026 ConcertaMe. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* Search Wizard Modal */}
      <AnimatePresence>
        {showWizard && (
          <SearchWizard
            initialCategory={wizardCategory}
            initialQuery={searchQuery}
            onClose={() => setShowWizard(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomePage;
