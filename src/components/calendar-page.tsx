"use client";

import { PageHeader } from "@/components/page-header";
import { AppCalendar } from "@/components/calendar/app-calendar";
import type {
  CalendarDevisInput,
  CalendarFactureInput,
} from "@/lib/calendar/calendar-types";

interface CalendarPageProps {
  factures: CalendarFactureInput[];
  devis: CalendarDevisInput[];
}

export function CalendarPage({ factures, devis }: CalendarPageProps) {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Calendrier"
        description="Échéances, expirations de devis, dépenses prévues et rappels."
      />
      <AppCalendar factures={factures} devis={devis} />
    </div>
  );
}
