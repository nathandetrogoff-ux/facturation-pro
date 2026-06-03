import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";

const iconStyles = {
  indigo: {
    wrap: "bg-indigo-50 text-indigo-600 ring-indigo-100",
    glow: "from-indigo-500/20 to-violet-500/10",
  },
  emerald: {
    wrap: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "from-emerald-500/20 to-teal-500/10",
  },
  amber: {
    wrap: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "from-amber-500/20 to-orange-500/10",
  },
  violet: {
    wrap: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "from-violet-500/20 to-purple-500/10",
  },
} as const;

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  iconColor?: keyof typeof iconStyles;
  trend?: "up" | "down" | "neutral";
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "indigo",
  trend = "neutral",
}: StatCardProps) {
  const styles = iconStyles[iconColor];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/80 bg-card p-6 shadow-card transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-indigo-200/60 hover:shadow-card-hover",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity group-hover:opacity-100",
          styles.glow,
        )}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {description && (
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-[13px] font-medium",
                trend === "up" && "text-emerald-600",
                trend === "down" && "text-red-500",
                trend === "neutral" && "text-muted-foreground",
              )}
            >
              {trend === "up" && <TrendingUp className="size-3.5" />}
              {trend === "down" && <TrendingDown className="size-3.5" />}
              {description}
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-105",
            styles.wrap,
          )}
        >
          <Icon className="size-5" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
