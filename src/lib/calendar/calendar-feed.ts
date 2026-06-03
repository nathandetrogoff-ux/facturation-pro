import "server-only";

import { buildAllCalendarEvents } from "@/lib/calendar/calendar-events";
import {
  generateSubscriptionIcs,
  subscriptionIcsCalendarName,
} from "@/lib/calendar/calendar-subscription-ics";
import type {
  CalendarDevisInput,
  CalendarFactureInput,
  CalendarReminder,
} from "@/lib/calendar/calendar-types";
import type { Depense } from "@/lib/depenses";

export async function loadCalendarFeedData() {
  const { prisma } = await import("@/lib/prisma");
  const { parseCalendarFilters } = await import(
    "@/lib/calendar/calendar-app-settings"
  );

  const settings = await prisma.appSettings.findUnique({
    where: { id: "default" },
  });

  const [factures, devis, reminders] = await Promise.all([
    prisma.facture.findMany({
      select: {
        id: true,
        numero: true,
        montant: true,
        statut: true,
        dateEcheance: true,
        client: { select: { nom: true } },
      },
    }),
    prisma.devis.findMany({
      select: {
        id: true,
        numero: true,
        montant: true,
        statut: true,
        date: true,
        client: { select: { nom: true } },
      },
    }),
    prisma.calendarReminder.findMany(),
  ]);

  let depenses: Depense[] = [];
  if (settings?.depensesSnapshotJson) {
    try {
      depenses = JSON.parse(settings.depensesSnapshotJson) as Depense[];
    } catch {
      depenses = [];
    }
  }

  const factureRows: CalendarFactureInput[] = factures.map((f) => ({
    id: f.id,
    numero: f.numero,
    client: f.client.nom,
    montant: f.montant,
    statut: f.statut,
    dateEcheance: f.dateEcheance.toISOString().slice(0, 10),
  }));

  const devisRows: CalendarDevisInput[] = devis.map((d) => ({
    id: d.id,
    numero: d.numero,
    client: d.client.nom,
    montant: d.montant,
    statut: d.statut,
    date: d.date.toISOString().slice(0, 10),
  }));

  const reminderRows: CalendarReminder[] = reminders.map((r) => ({
    id: r.id,
    title: r.title,
    date: r.date,
    time: r.time ?? undefined,
    description: r.description ?? undefined,
    allDay: r.allDay,
  }));

  const filters = parseCalendarFilters(settings?.calendarFiltersJson);

  return { factureRows, devisRows, depenses, reminderRows, filters };
}

export async function buildSubscriptionFeedIcs(baseUrl: string) {
  const data = await loadCalendarFeedData();
  const events = buildAllCalendarEvents({
    factures: data.factureRows,
    devis: data.devisRows,
    depenses: data.depenses,
    reminders: data.reminderRows,
    filters: data.filters,
  });

  const ics = generateSubscriptionIcs({
    events,
    baseUrl,
    calendarName: subscriptionIcsCalendarName(),
  });

  return { ics, eventCount: events.length };
}
