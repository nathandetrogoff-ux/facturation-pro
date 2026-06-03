"use client";

import {
  CALENDAR_EVENT_META,
  type CalendarEventType,
  type CalendarFilters,
} from "@/lib/calendar/calendar-types";
import { cn } from "@/lib/utils";

const FILTER_TYPES = Object.keys(CALENDAR_EVENT_META) as CalendarEventType[];

interface CalendarFiltersProps {
  filters: CalendarFilters;
  onChange: (filters: CalendarFilters) => void;
}

export function CalendarFiltersPanel({
  filters,
  onChange,
}: CalendarFiltersProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Filtres
      </p>
      <ul className="space-y-2">
        {FILTER_TYPES.map((type) => {
          const meta = CALENDAR_EVENT_META[type];
          return (
            <li key={type}>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-indigo-600"
                  checked={filters[type]}
                  onChange={(e) =>
                    onChange({ ...filters, [type]: e.target.checked })
                  }
                />
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.border }}
                />
                <span className="text-foreground">{meta.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
