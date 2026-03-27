import { useState } from "react";
import { Star, Send, ThumbsUp, Clock, MessageCircle, DollarSign, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

interface ReviewCriteria {
  id: string;
  label: string;
  icon: React.ElementType;
  rating: number;
}

interface ReviewCardProps {
  /** Who is being reviewed */
  targetName: string;
  targetInitials: string;
  /** "professional" = user reviews a pro, "client" = pro reviews a client */
  reviewType: "professional" | "client";
  serviceTitle: string;
  onSubmit: (review: { criteria: { id: string; rating: number }[]; comment: string; overall: number }) => void;
  /** If already submitted */
  submitted?: boolean;
  submittedData?: { criteria: { id: string; label: string; rating: number }[]; comment: string; overall: number };
}

const proCriteria = [
  { id: "quality", label: "Calidad del trabajo", icon: ThumbsUp },
  { id: "punctuality", label: "Puntualidad", icon: Clock },
  { id: "communication", label: "Comunicación", icon: MessageCircle },
  { id: "price", label: "Precio justo", icon: DollarSign },
];

const clientCriteria = [
  { id: "clarity", label: "Claridad del pedido", icon: MessageCircle },
  { id: "punctuality", label: "Puntualidad", icon: Clock },
  { id: "respect", label: "Trato y respeto", icon: ThumbsUp },
];

const StarRating = ({
  rating,
  onRate,
  size = "md",
  readonly = false,
}: {
  rating: number;
  onRate?: (r: number) => void;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
}) => {
  const [hover, setHover] = useState(0);
  const sizeClass = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => onRate?.(star)}
          className={`${readonly ? "cursor-default" : "cursor-pointer"} transition-transform ${!readonly && "hover:scale-110"}`}
        >
          <Star
            className={`${sizeClass} transition-colors ${
              star <= (hover || rating)
                ? "text-warning fill-warning"
                : "text-border"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const ReviewCard = ({
  targetName,
  targetInitials,
  reviewType,
  serviceTitle,
  onSubmit,
  submitted = false,
  submittedData,
}: ReviewCardProps) => {
  const criteriaTemplate = reviewType === "professional" ? proCriteria : clientCriteria;
  const [criteria, setCriteria] = useState<ReviewCriteria[]>(
    criteriaTemplate.map((c) => ({ ...c, rating: 0 }))
  );
  const [comment, setComment] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(submitted);

  const ratedCriteria = criteria.filter((c) => c.rating > 0);
  const overall = ratedCriteria.length > 0
    ? Math.round((ratedCriteria.reduce((sum, c) => sum + c.rating, 0) / ratedCriteria.length) * 10) / 10
    : 0;
  const hasMinRating = ratedCriteria.length >= 1;

  const handleSubmit = () => {
    if (!hasMinRating) return;
    onSubmit({
      criteria: criteria.map((c) => ({ id: c.id, rating: c.rating })),
      comment,
      overall,
    });
    setIsSubmitted(true);
  };

  // Submitted state
  if (isSubmitted || submitted) {
    const data = submittedData || { criteria: criteria.map((c) => ({ id: c.id, label: c.label, rating: c.rating })), comment, overall };
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="w-full max-w-sm md:max-w-md rounded-xl border border-success/30 bg-success/[0.03] overflow-hidden">
          <div className="p-4 text-center border-b border-border">
            <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-success">
              {reviewType === "professional" ? "RESEÑA ENVIADA" : "RESEÑA DEL PROFESIONAL"}
            </span>
            <p className="text-xs text-muted-foreground mt-1">{serviceTitle}</p>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-heading font-bold text-sm">{targetInitials}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{targetName}</p>
                <div className="flex items-center gap-2">
                  <StarRating rating={Math.round(data.overall)} readonly size="sm" />
                  <span className="text-sm font-heading font-bold text-foreground">{data.overall.toFixed(1)}</span>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {data.criteria.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{c.label}</span>
                  <StarRating rating={c.rating} readonly size="sm" />
                </div>
              ))}
            </div>
            {data.comment && (
              <p className="text-xs text-foreground mt-3 p-2.5 rounded-lg bg-accent/50 border border-border italic">
                "{data.comment}"
              </p>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Input state
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="w-full max-w-sm md:max-w-md rounded-xl border border-primary/30 bg-card overflow-hidden">
        {/* Header */}
        <div className="p-4 text-center border-b border-border bg-primary/[0.02]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            {reviewType === "professional" ? "CALIFICAR PROFESIONAL" : "CALIFICAR CLIENTE"}
          </span>
          <p className="text-xs text-muted-foreground mt-0.5">{serviceTitle}</p>
        </div>

        <div className="p-4 space-y-4">
          {/* Target */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-primary font-heading font-bold">{targetInitials}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{targetName}</p>
              <p className="text-xs text-muted-foreground">
                {reviewType === "professional" ? "Tu profesional" : "Tu cliente"}
              </p>
            </div>
            {overall > 0 && (
              <div className="ml-auto text-center">
                <p className="text-2xl font-heading font-bold text-foreground">{overall.toFixed(1)}</p>
                <p className="text-[10px] text-muted-foreground">Promedio</p>
              </div>
            )}
          </div>

          {/* Criteria ratings */}
          <div className="space-y-3">
            {criteria.map((c, idx) => {
              const Icon = criteriaTemplate[idx].icon;
              return (
                <div key={c.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{c.label}</span>
                  </div>
                  <StarRating
                    rating={c.rating}
                    onRate={(r) =>
                      setCriteria((prev) =>
                        prev.map((cr, i) => (i === idx ? { ...cr, rating: r } : cr))
                      )
                    }
                  />
                </div>
              );
            })}
          </div>

          {/* Comment */}
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              reviewType === "professional"
                ? "Cuéntanos tu experiencia con este profesional..."
                : "Comenta sobre tu experiencia con este cliente..."
            }
            className="w-full p-3 rounded-lg border border-input bg-background text-sm text-foreground resize-none h-20 focus:outline-none focus:ring-2 focus:ring-ring"
          />

          {/* Submit */}
          <Button
            variant="hero"
            className="w-full gap-2"
            disabled={!hasMinRating}
            onClick={handleSubmit}
          >
            <Send className="w-4 h-4" />
            Enviar reseña
          </Button>

          {!hasMinRating && (
            <p className="text-[10px] text-center text-muted-foreground">
              Calificá al menos un criterio para enviar
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export { ReviewCard, StarRating };
export type { ReviewCardProps };
