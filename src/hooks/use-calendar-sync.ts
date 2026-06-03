"use client";

import { useCallback, useEffect, useRef } from "react";

import type { CalendarFilters, CalendarReminder } from "@/lib/calendar/calendar-types";
import type { Depense } from "@/lib/depenses";

export function useCalendarSync(options: {
  reminders: CalendarReminder[];
  depenses: Depense[];
  filters: CalendarFilters;
  enabled?: boolean;
}) {
  const { reminders, depenses, filters, enabled = true } = options;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sync = useCallback(async () => {
    if (!enabled) return;
    try {
      await fetch("/api/calendar/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminders, depenses, filters }),
      });
    } catch (error) {
      console.warn("[calendar-sync] Échec synchronisation serveur:", error);
    }
  }, [reminders, depenses, filters, enabled]);

  useEffect(() => {
    if (!enabled) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void sync();
    }, 800);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [sync, enabled]);

  return { syncNow: sync };
}
