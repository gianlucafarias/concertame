import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
}

const BrandLogo = ({ className, imageClassName, textClassName }: BrandLogoProps) => (
  <div className={cn("flex items-center gap-2", className)}>
    <img
      src="/concertame.png"
      alt="Concertame"
      className={cn("h-8 w-8 object-contain", imageClassName)}
    />
    <span className={cn("font-heading font-bold text-xl tracking-tight", textClassName)}>CONCERTAME</span>
  </div>
);

export default BrandLogo;
