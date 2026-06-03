import "server-only";

import { randomUUID } from "crypto";

import {
  DEFAULT_CALENDAR_FILTERS,
  type CalendarFilters,
} from "@/lib/calendar/calendar-types";
import { prisma } from "@/lib/prisma";

export function parseCalendarFilters(json: string | null | undefined): CalendarFilters {
  if (!json) return { ...DEFAULT_CALENDAR_FILTERS };
  try {
    const parsed = JSON.parse(json) as Partial<CalendarFilters>;
    return {
      ...DEFAULT_CALENDAR_FILTERS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_CALENDAR_FILTERS };
  }
}

export async function getOrCreateAppSettings() {
  const existing = await prisma.appSettings.findUnique({
    where: { id: "default" },
  });

  if (existing) {
    return existing;
  }

  return prisma.appSettings.create({
    data: {
      id: "default",
      calendarToken: randomUUID(),
      calendarFiltersJson: JSON.stringify(DEFAULT_CALENDAR_FILTERS),
    },
  });
}

export async function getAppSettingsByCalendarToken(token: string) {
  const normalized = token.replace(/\.ics$/i, "");
  return prisma.appSettings.findFirst({
    where: { calendarToken: normalized, calendarFeedEnabled: true },
  });
}

export async function regenerateCalendarToken() {
  const settings = await getOrCreateAppSettings();
  return prisma.appSettings.update({
    where: { id: settings.id },
    data: { calendarToken: randomUUID() },
  });
}

export async function updateCalendarFilters(filters: CalendarFilters) {
  const settings = await getOrCreateAppSettings();
  return prisma.appSettings.update({
    where: { id: settings.id },
    data: { calendarFiltersJson: JSON.stringify(filters) },
  });
}

export async function logCalendarFeedAccess(options: {
  tokenId: string;
  userAgent?: string | null;
  ip?: string | null;
}) {
  await prisma.calendarFeedAccessLog.create({
    data: {
      tokenId: options.tokenId,
      userAgent: options.userAgent?.slice(0, 512) ?? null,
      ip: options.ip?.slice(0, 64) ?? null,
    },
  });

  const settings = await getOrCreateAppSettings();
  const ua = options.userAgent ?? "";

  await prisma.appSettings.update({
    where: { id: settings.id },
    data: {
      calendarLastSyncAt: new Date(),
      calendarLastSyncUserAgent: ua.slice(0, 512) || null,
    },
  });
}

export function getPublicAppBaseUrl() {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function buildCalendarFeedUrl(token: string, baseUrl?: string) {
  const base = (baseUrl ?? getPublicAppBaseUrl()).replace(/\/$/, "");
  return `${base}/api/calendar/${token}.ics`;
}

export function buildWebcalFeedUrl(httpsFeedUrl: string) {
  return httpsFeedUrl.replace(/^https:/i, "webcal:");
}
