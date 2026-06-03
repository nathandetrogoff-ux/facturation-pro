import { cn } from "@/lib/utils";

interface DashboardPanelProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function DashboardPanel({
  title,
  children,
  className,
}: DashboardPanelProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 bg-card p-6 shadow-card",
        className,
      )}
    >
      <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
      {children}
    </div>
  );
}
