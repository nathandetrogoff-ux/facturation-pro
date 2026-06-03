import { addDays, endOfDay, startOfDay } from "date-fns";

import type { Depense } from "@/lib/depenses";
import {
  DEVIS_VALIDITE_JOURS,
  type CalendarDevisInput,
  type CalendarEvent,
  type CalendarFactureInput,
  type CalendarFilters,
  type CalendarReminder,
} from "@/lib/calendar/calendar-types";

function parseDateOnly(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toAllDayRange(date: Date): { start: Date; end: Date } {
  return { start: startOfDay(date), end: endOfDay(date) };
}

function reminderToRange(reminder: CalendarReminder) {
  const base = parseDateOnly(reminder.date);
  if (reminder.allDay || !reminder.time) {
    return toAllDayRange(base);
  }
  const [hours, minutes] = reminder.time.split(":").map(Number);
  const start = new Date(base);
  start.setHours(hours || 0, minutes || 0, 0, 0);
  const end = new Date(start);
  end.setHours(start.getHours() + 1);
  return { start, end };
}

export function buildFactureEcheanceEvents(
  factures: CalendarFactureInput[],
): CalendarEvent[] {
  return factures
    .filter((f) => f.statut !== "Payée" && f.statut !== "Annulée")
    .map((facture) => {
      const date = parseDateOnly(facture.dateEcheance);
      const { start, end } = toAllDayRange(date);
      return {
        id: `facture-${facture.id}`,
        title: `Échéance ${facture.numero}`,
        start,
        end,
        allDay: true,
        resource: {
          type: "facture-echeance" as const,
          subtitle: facture.client,
          montant: facture.montant,
          statut: facture.statut,
          href: `/factures/${facture.id}`,
        },
      };
    });
}

export function getDevisExpirationDate(devisDate: string) {
  const base = parseDateOnly(devisDate);
  return addDays(base, DEVIS_VALIDITE_JOURS);
}

export function buildDevisExpirationEvents(
  devis: CalendarDevisInput[],
): CalendarEvent[] {
  return devis
    .filter((d) => d.statut === "En attente" || d.statut === "Envoyé")
    .map((item) => {
      const expiration = getDevisExpirationDate(item.date);
      const { start, end } = toAllDayRange(expiration);
      return {
        id: `devis-${item.id}`,
        title: `Expire ${item.numero}`,
        start,
        end,
        allDay: true,
        resource: {
          type: "devis-expiration" as const,
          subtitle: item.client,
          montant: item.montant,
          statut: item.statut,
          href: `/devis/${item.id}`,
        },
      };
    });
}

export function buildDepensePrevueEvents(depenses: Depense[]): CalendarEvent[] {
  const today = startOfDay(new Date());
  return depenses
    .filter((depense) => startOfDay(parseDateOnly(depense.date)) >= today)
    .map((depense) => {
      const date = parseDateOnly(depense.date);
      const { start, end } = toAllDayRange(date);
      return {
        id: `depense-${depense.id}`,
        title: depense.description || "Dépense prévue",
        start,
        end,
        allDay: true,
        resource: {
          type: "depense-prevue" as const,
          subtitle: depense.fournisseur,
          montant: depense.montantTTC,
          href: `/depenses/${depense.id}/modifier`,
          description: depense.categorie,
        },
      };
    });
}

export function buildReminderEvents(
  reminders: CalendarReminder[],
): CalendarEvent[] {
  return reminders.map((reminder) => {
    const { start, end } = reminderToRange(reminder);
    return {
      id: `rappel-${reminder.id}`,
      title: reminder.title,
      start,
      end,
      allDay: reminder.allDay,
      resource: {
        type: "rappel" as const,
        description: reminder.description,
        reminderId: reminder.id,
      },
    };
  });
}

export function buildAllCalendarEvents(options: {
  factures: CalendarFactureInput[];
  devis: CalendarDevisInput[];
  depenses: Depense[];
  reminders: CalendarReminder[];
  filters?: CalendarFilters;
}): CalendarEvent[] {
  const filters = options.filters;
  const events: CalendarEvent[] = [];

  if (!filters || filters["facture-echeance"]) {
    events.push(...buildFactureEcheanceEvents(options.factures));
  }
  if (!filters || filters["devis-expiration"]) {
    events.push(...buildDevisExpirationEvents(options.devis));
  }
  if (!filters || filters["depense-prevue"]) {
    events.push(...buildDepensePrevueEvents(options.depenses));
  }
  if (!filters || filters.rappel) {
    events.push(...buildReminderEvents(options.reminders));
  }

  return events.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function getDatesWithEvents(events: CalendarEvent[]) {
  const set = new Set<string>();
  for (const event of events) {
    set.add(startOfDay(event.start).toISOString().slice(0, 10));
  }
  return set;
}
