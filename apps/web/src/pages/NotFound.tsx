import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.info("Ruta no encontrada:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-lg rounded-[28px] border border-border bg-card px-6 py-10 text-center shadow-[0_32px_80px_-48px_hsl(var(--foreground)/0.35)]">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">404</p>
        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground md:text-4xl">
          Esta ruta ya no está disponible.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground md:text-base">
          Puede que el enlace anterior haya cambiado. Volvé al inicio o abrí la nueva experiencia de búsqueda.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/search"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ir a buscar profesionales
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
