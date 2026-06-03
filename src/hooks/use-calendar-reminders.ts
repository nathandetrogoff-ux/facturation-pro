"use client";

import { useCallback, useSyncExternalStore } from "react";

import type { CalendarReminder } from "@/lib/calendar/calendar-types";
import {
  CALENDAR_REMINDERS_UPDATED_EVENT,
  readCalendarReminders,
} from "@/lib/calendar/calendar-reminders-storage";

const EMPTY: CalendarReminder[] = [];

let cachedRaw: string | null | undefined;
let cachedSnapshot: CalendarReminder[] = EMPTY;

function invalidateCache() {
  cachedRaw = undefined;
}

function readRaw(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem("facturapro-calendar-reminders") ?? "";
  } catch {
    return "";
  }
}

function getSnapshot(): CalendarReminder[] {
  const raw = readRaw();
  if (cachedRaw !== undefined && raw === cachedRaw) {
    return cachedSnapshot;
  }
  cachedRaw = raw;
  cachedSnapshot = readCalendarReminders();
  return cachedSnapshot;
}

function subscribe(onStoreChange: () => void) {
  const handler = () => {
    invalidateCache();
    onStoreChange();
  };
  window.addEventListener(CALENDAR_REMINDERS_UPDATED_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CALENDAR_REMINDERS_UPDATED_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useCalendarReminders() {
  const reminders = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY,
  );

  const refresh = useCallback(() => {
    invalidateCache();
    window.dispatchEvent(new Event(CALENDAR_REMINDERS_UPDATED_EVENT));
  }, []);

  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return { reminders, refresh, isHydrated };
}
