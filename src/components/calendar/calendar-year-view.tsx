"use client";

import {
  eachMonthOfInterval,
  endOfYear,
  format,
  isSameDay,
  startOfDay,
  startOfYear,
} from "date-fns";
import { fr } from "date-fns/locale";

import type { CalendarEvent } from "@/lib/calendar/calendar-types";
import { CALENDAR_EVENT_META } from "@/lib/calendar/calendar-types";
import { cn } from "@/lib/utils";

interface CalendarYearViewProps {
  date: Date;
  events: CalendarEvent[];
  onSelectDay: (day: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export function CalendarYearView({
  date,
  events,
  onSelectDay,
  onSelectEvent,
}: CalendarYearViewProps) {
  const yearStart = startOfYear(date);
  const months = eachMonthOfInterval({
    start: yearStart,
    end: endOfYear(date),
  });

  const eventsByDay = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const key = startOfDay(event.start).toISOString().slice(0, 10);
    const list = eventsByDay.get(key) ?? [];
    list.push(event);
    eventsByDay.set(key, list);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {months.map((month) => {
        const monthLabel = format(month, "MMMM", { locale: fr });
        const daysInMonth = new Date(
          month.getFullYear(),
          month.getMonth() + 1,
          0,
        ).getDate();

        return (
          <div
            key={month.toISOString()}
            className="rounded-xl border border-border/80 bg-card p-3 shadow-card"
          >
            <p className="mb-2 text-sm font-semibold capitalize text-foreground">
              {monthLabel}
            </p>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = new Date(
                  month.getFullYear(),
                  month.getMonth(),
                  i + 1,
                );
                const key = startOfDay(day).toISOString().slice(0, 10);
                const dayEvents = eventsByDay.get(key) ?? [];
                const isToday = isSameDay(day, new Date());

                return (
                  <button
                    key={key}
                    type="button"
                    title={
                      dayEvents.length > 0
                        ? `${dayEvents.length} événement(s)`
                        : format(day, "d MMMM", { locale: fr })
                    }
                    onClick={() => {
                      if (dayEvents.length === 1) {
                        onSelectEvent(dayEvents[0]);
                      } else {
                        onSelectDay(day);
                      }
                    }}
                    className={cn(
                      "flex size-7 items-center justify-center rounded-md text-[11px] transition-colors",
                      dayEvents.length > 0
                        ? "font-semibold text-white"
                        : "text-muted-foreground hover:bg-muted",
                      isToday && "ring-2 ring-indigo-400 ring-offset-1",
                    )}
                    style={
                      dayEvents.length > 0
                        ? {
                            backgroundColor:
                              CALENDAR_EVENT_META[dayEvents[0].resource.type]
                                .border,
                          }
                        : undefined
                    }
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
