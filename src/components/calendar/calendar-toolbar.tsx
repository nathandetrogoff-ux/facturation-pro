"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import type { CalendarViewMode } from "@/lib/calendar/calendar-types";
import { cn } from "@/lib/utils";

const VIEW_OPTIONS: { value: CalendarViewMode; label: string }[] = [
  { value: "year", label: "Année" },
  { value: "month", label: "Mois" },
  { value: "week", label: "Semaine" },
  { value: "day", label: "Jour" },
];

interface CalendarToolbarProps {
  date: Date;
  view: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  onNavigate: (action: "PREV" | "NEXT" | "TODAY") => void;
}

export function CalendarToolbar({
  date,
  view,
  onViewChange,
  onNavigate,
}: CalendarToolbarProps) {
  const title =
    view === "year"
      ? format(date, "yyyy", { locale: fr })
      : view === "month"
        ? format(date, "MMMM yyyy", { locale: fr })
        : view === "week"
          ? `Semaine du ${format(date, "d MMMM yyyy", { locale: fr })}`
          : format(date, "EEEE d MMMM yyyy", { locale: fr });

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onNavigate("PREV")}
          aria-label="Période précédente"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button type="button" variant="outline" onClick={() => onNavigate("TODAY")}>
          Aujourd&apos;hui
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onNavigate("NEXT")}
          aria-label="Période suivante"
        >
          <ChevronRight className="size-4" />
        </Button>
        <h2 className="ml-1 text-lg font-semibold capitalize text-foreground">
          {title}
        </h2>
      </div>

      <div className="inline-flex rounded-lg border border-border bg-muted/40 p-1">
        {VIEW_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onViewChange(option.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
              view === option.value
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
