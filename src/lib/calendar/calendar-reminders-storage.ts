import type { CalendarReminder } from "@/lib/calendar/calendar-types";

export const CALENDAR_REMINDERS_STORAGE_KEY = "facturapro-calendar-reminders";
export const CALENDAR_REMINDERS_UPDATED_EVENT =
  "facturapro-calendar-reminders-updated";

function isBrowser() {
  return typeof window !== "undefined";
}

function notifyUpdated() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(CALENDAR_REMINDERS_UPDATED_EVENT));
}

export function parseRemindersFromRaw(raw: string | null): CalendarReminder[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CalendarReminder =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CalendarReminder).id === "string" &&
        typeof (item as CalendarReminder).title === "string" &&
        typeof (item as CalendarReminder).date === "string",
    );
  } catch {
    return [];
  }
}

export function readCalendarReminders(): CalendarReminder[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CALENDAR_REMINDERS_STORAGE_KEY);
    return parseRemindersFromRaw(raw);
  } catch {
    return [];
  }
}

export function saveCalendarReminders(reminders: CalendarReminder[]): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(
      CALENDAR_REMINDERS_STORAGE_KEY,
      JSON.stringify(reminders),
    );
    notifyUpdated();
    return true;
  } catch {
    return false;
  }
}

export function upsertCalendarReminder(reminder: CalendarReminder) {
  const list = readCalendarReminders();
  const index = list.findIndex((item) => item.id === reminder.id);
  if (index >= 0) {
    list[index] = reminder;
  } else {
    list.push(reminder);
  }
  saveCalendarReminders(list);
}

export function deleteCalendarReminder(id: string) {
  saveCalendarReminders(readCalendarReminders().filter((item) => item.id !== id));
}
