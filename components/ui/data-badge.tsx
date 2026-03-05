import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, Clock } from "lucide-react";

export type DataConfidence = "gercek" | "tahmini" | "gecikme";

interface DataBadgeProps {
  confidence: DataConfidence;
  source?: string;
  className?: string;
}

const CONFIG: Record<DataConfidence, {
  label: string;
  icon: typeof CheckCircle2;
  classes: string;
}> = {
  gercek: {
    label: "Gerçek Veri",
    icon: CheckCircle2,
    classes: "bg-tg-emerald/10 text-tg-emerald border-tg-emerald/20",
  },
  tahmini: {
    label: "Tahmini",
    icon: AlertTriangle,
    classes: "bg-tg-amber/10 text-tg-amber border-tg-amber/20",
  },
  gecikme: {
    label: "Gecikmeli Veri",
    icon: Clock,
    classes: "bg-tg-mist/10 text-tg-mist border-tg-mist/20",
  },
};

export function DataBadge({ confidence, source, className }: DataBadgeProps) {
  const config = CONFIG[confidence];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
        config.classes,
        className
      )}
    >
      <Icon className="size-3" />
      {source ? `${config.label} (${source})` : config.label}
    </span>
  );
}
