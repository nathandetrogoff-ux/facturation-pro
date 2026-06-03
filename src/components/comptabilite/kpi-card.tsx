"use client";

import type { LucideIcon } from "lucide-react";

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
  rose: {
    wrap: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "from-rose-500/20 to-red-500/10",
  },
} as const;

export type KpiCardIconColor = keyof typeof iconStyles;

export type KpiCardValueTone = "default" | "positive" | "negative";

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  iconColor?: KpiCardIconColor;
  valueTone?: KpiCardValueTone;
  hint?: string;
  /** Sous-titre (ex. nombre de factures incluses) */
  detail?: string;
  /** Mise en avant visuelle (carte clé) */
  emphasized?: boolean;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  iconColor = "indigo",
  valueTone = "default",
  hint,
  detail,
  emphasized = false,
}: KpiCardProps) {
  const styles = iconStyles[iconColor];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-card p-6 shadow-card transition-all duration-300",
        emphasized
          ? "border-indigo-300/90 bg-indigo-50/40 ring-2 ring-indigo-200/70 shadow-card-hover"
          : "border-border/80 hover:-translate-y-0.5 hover:border-indigo-200/60 hover:shadow-card-hover",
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
          <p className="text-[13px] font-medium text-muted-foreground">
            {label}
          </p>
          <p
            className={cn(
              "mt-2 text-3xl font-semibold tracking-tight tabular-nums",
              valueTone === "positive" && "text-emerald-600",
              valueTone === "negative" && "text-red-500",
              valueTone === "default" && "text-foreground",
            )}
          >
            {value}
          </p>
          {detail ? (
            <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
          ) : null}
          {hint ? (
            <p className="mt-1 text-[13px] text-muted-foreground">{hint}</p>
          ) : null}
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
