import { NextResponse } from "next/server";

import {
  buildCalendarFeedUrl,
  getOrCreateAppSettings,
  getPublicAppBaseUrl,
  parseCalendarFilters,
  regenerateCalendarToken,
  updateCalendarFilters,
} from "@/lib/calendar/calendar-app-settings";
import type { CalendarFilters } from "@/lib/calendar/calendar-types";

export const dynamic = "force-dynamic";

function subscriptionPayload(
  settings: Awaited<ReturnType<typeof getOrCreateAppSettings>>,
  baseUrl: string,
) {
  const feedUrl = buildCalendarFeedUrl(settings.calendarToken, baseUrl);
  return {
    token: settings.calendarToken,
    feedUrl,
    webcalUrl: feedUrl.replace(/^https:/i, "webcal:"),
    filters: parseCalendarFilters(settings.calendarFiltersJson),
    feedEnabled: settings.calendarFeedEnabled,
    lastSyncAt: settings.calendarLastSyncAt?.toISOString() ?? null,
    lastSyncUserAgent: settings.calendarLastSyncUserAgent ?? null,
  };
}

export async function GET() {
  try {
    const settings = await getOrCreateAppSettings();
    const baseUrl = getPublicAppBaseUrl();
    return NextResponse.json(subscriptionPayload(settings, baseUrl));
  } catch (error) {
    console.error("[calendar-subscription GET]", error);
    return NextResponse.json(
      { error: "Abonnement calendrier indisponible." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: { action?: string; filters?: CalendarFilters };
  try {
    body = (await request.json()) as { action?: string; filters?: CalendarFilters };
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  const baseUrl = getPublicAppBaseUrl();

  if (body.action === "regenerate") {
    try {
      const settings = await regenerateCalendarToken();
      return NextResponse.json(subscriptionPayload(settings, baseUrl));
    } catch (error) {
      console.error("[calendar-subscription regenerate]", error);
      return NextResponse.json(
        { error: "Échec de la régénération du token." },
        { status: 500 },
      );
    }
  }

  if (body.action === "update-filters" && body.filters) {
    try {
      const settings = await updateCalendarFilters(body.filters);
      return NextResponse.json(subscriptionPayload(settings, baseUrl));
    } catch (error) {
      console.error("[calendar-subscription update-filters]", error);
      return NextResponse.json(
        { error: "Échec mise à jour des filtres." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}
