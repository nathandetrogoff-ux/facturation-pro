import { cn } from "@/lib/utils";

const statusStyles = {
  blue: {
    dot: "bg-blue-500",
    badge: "bg-blue-50 text-blue-700 ring-blue-500/20",
  },
  green: {
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-500/20",
  },
  orange: {
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-amber-500/20",
  },
  red: {
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700 ring-red-500/20",
  },
} as const;

interface StatusBadgeProps {
  label: string;
  variant: keyof typeof statusStyles;
}

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  const styles = statusStyles[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        styles.badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", styles.dot)} />
      {label}
    </span>
  );
}
