import { NextResponse } from "next/server";

import { getOrCreateAppSettings } from "@/lib/calendar/calendar-app-settings";
import type { CalendarFilters, CalendarReminder } from "@/lib/calendar/calendar-types";
import type { Depense } from "@/lib/depenses";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface SyncBody {
  reminders?: CalendarReminder[];
  depenses?: Depense[];
  filters?: CalendarFilters;
}

export async function POST(request: Request) {
  let body: SyncBody;
  try {
    body = (await request.json()) as SyncBody;
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  try {
    await getOrCreateAppSettings();

    if (Array.isArray(body.reminders)) {
      await prisma.calendarReminder.deleteMany();
      if (body.reminders.length > 0) {
        await prisma.calendarReminder.createMany({
          data: body.reminders.map((r) => ({
            id: r.id,
            title: r.title,
            date: r.date,
            time: r.time ?? null,
            description: r.description ?? null,
            allDay: r.allDay ?? true,
          })),
        });
      }
    }

    const updateData: {
      depensesSnapshotJson?: string;
      calendarFiltersJson?: string;
    } = {};

    if (Array.isArray(body.depenses)) {
      updateData.depensesSnapshotJson = JSON.stringify(body.depenses);
    }

    if (body.filters) {
      updateData.calendarFiltersJson = JSON.stringify(body.filters);
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.appSettings.update({
        where: { id: "default" },
        data: updateData,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[calendar-sync]", error);
    return NextResponse.json(
      { error: "Échec de la synchronisation calendrier." },
      { status: 500 },
    );
  }
}
