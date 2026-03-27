import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

const EmptyState = ({ icon: Icon, title, description, actionLabel, onAction, secondaryLabel, onSecondary }: EmptyStateProps) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center text-center py-16 px-6"
  >
    <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4">
      <Icon className="w-8 h-8 text-muted-foreground/50" />
    </div>
    <h3 className="font-heading font-semibold text-foreground text-base mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-xs">{description}</p>
    {(actionLabel || secondaryLabel) && (
      <div className="flex gap-2 mt-5">
        {actionLabel && onAction && (
          <Button onClick={onAction} className="gap-1.5">{actionLabel}</Button>
        )}
        {secondaryLabel && onSecondary && (
          <Button variant="outline" onClick={onSecondary}>{secondaryLabel}</Button>
        )}
      </div>
    )}
  </motion.div>
);

export default EmptyState;
