import { Search, Shield, User, Wrench } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const demoNavItems = [
  { label: "Buscar", to: "/search", icon: Search, match: (pathname: string) => pathname === "/search" },
  { label: "Panel usuario", to: "/user", icon: User, match: (pathname: string) => pathname.startsWith("/user") },
  { label: "Panel profesional", to: "/professional", icon: Wrench, match: (pathname: string) => pathname.startsWith("/professional") },
  { label: "Panel admin", to: "/admin", icon: Shield, match: (pathname: string) => pathname.startsWith("/admin") },
];

interface DemoPanelNavProps {
  className?: string;
  compact?: boolean;
}

const DemoPanelNav = ({ className, compact = false }: DemoPanelNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {demoNavItems.map((item) => {
        const isActive = item.match(location.pathname);

        return (
          <Button
            key={item.to}
            variant={isActive ? "default" : "outline"}
            size={compact ? "sm" : "default"}
            onClick={() => navigate(item.to)}
            className={cn(
              "gap-2 rounded-xl whitespace-nowrap",
              compact ? "h-9 px-3 text-xs" : "h-10 px-4 text-sm",
              !isActive && "border-border/70 bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <item.icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
            {item.label}
          </Button>
        );
      })}
    </div>
  );
};

export default DemoPanelNav;
