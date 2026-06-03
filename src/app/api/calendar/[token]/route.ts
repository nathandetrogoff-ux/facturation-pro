import { NextResponse } from "next/server";

import {
  getAppSettingsByCalendarToken,
  getPublicAppBaseUrl,
  logCalendarFeedAccess,
} from "@/lib/calendar/calendar-app-settings";
import { buildSubscriptionFeedIcs } from "@/lib/calendar/calendar-feed";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ token: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { token: rawToken } = await params;
  const token = rawToken.replace(/\.ics$/i, "");

  const settings = await getAppSettingsByCalendarToken(token);
  if (!settings) {
    return new NextResponse("Flux calendrier introuvable ou désactivé.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  try {
    const baseUrl = getPublicAppBaseUrl();
    const { ics, eventCount } = await buildSubscriptionFeedIcs(baseUrl);

    const userAgent = request.headers.get("user-agent");
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() ?? null;

    await logCalendarFeedAccess({
      tokenId: settings.id,
      userAgent,
      ip,
    });

    console.info(
      `[calendar-feed] ${eventCount} événement(s) — token=${token.slice(0, 8)}… UA=${userAgent ?? "?"}`,
    );

    return new NextResponse(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="facturapro-${token.slice(0, 8)}.ics"`,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=1800",
      },
    });
  } catch (error) {
    console.error("[calendar-feed] Erreur génération ICS:", error);
    return new NextResponse("Erreur lors de la génération du calendrier.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
