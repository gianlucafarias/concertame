import { useNavigate, Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import DemoPanelNav from "@/components/DemoPanelNav";

const footerLinks = [
  { label: "Cómo funciona", href: "/como-funciona" },
  { label: "Para profesionales", href: "/para-profesionales" },
  { label: "Preguntas frecuentes", href: "/faq" },
  { label: "Términos y condiciones", href: "/terminos" },
];

const MarketingLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo textClassName="text-foreground" />
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {footerLinks.slice(0, 3).map((l) => (
              <Link key={l.href} to={l.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          <DemoPanelNav className="hidden xl:flex" compact />
          <Button variant="outline" size="sm" onClick={() => navigate("/search")} className="xl:hidden rounded-xl">
            Ir a la demo
          </Button>
        </div>
      </header>

      {children}

      {/* Footer */}
      <footer className="py-10 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <Link to="/" className="flex items-center gap-2">
              <BrandLogo />
            </Link>
            <nav className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              {footerLinks.map((l) => (
                <Link key={l.href} to={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6">© 2026 Concertame. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default MarketingLayout;
