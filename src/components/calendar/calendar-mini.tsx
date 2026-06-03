"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CalendarMiniProps {
  focusDate: Date;
  selectedDate: Date;
  datesWithEvents: Set<string>;
  onSelectDate: (date: Date) => void;
  onMonthChange: (date: Date) => void;
}

export function CalendarMini({
  focusDate,
  selectedDate,
  datesWithEvents,
  onSelectDate,
  onMonthChange,
}: CalendarMiniProps) {
  const monthStart = startOfMonth(focusDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const today = new Date();

  return (
    <div className="rounded-xl border border-border/80 bg-card p-3 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => onMonthChange(addMonths(focusDate, -1))}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="text-sm font-semibold capitalize">
          {format(focusDate, "MMMM yyyy", { locale: fr })}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => onMonthChange(addMonths(focusDate, 1))}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted-foreground">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span key={`${d}-${i}`} className="py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day) => {
          const key = day.toISOString().slice(0, 10);
          const hasEvents = datesWithEvents.has(key);
          const inMonth = isSameMonth(day, focusDate);
          const selected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, today);

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(day)}
              className={cn(
                "relative flex h-8 flex-col items-center justify-center rounded-md text-xs transition-colors",
                !inMonth && "text-muted-foreground/50",
                inMonth && "text-foreground hover:bg-muted",
                selected && "bg-indigo-600 text-white hover:bg-indigo-600",
                isToday && !selected && "ring-1 ring-indigo-400",
              )}
            >
              {format(day, "d")}
              {hasEvents ? (
                <span
                  className={cn(
                    "absolute bottom-0.5 size-1 rounded-full",
                    selected ? "bg-white" : "bg-indigo-500",
                  )}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
