import { format } from "date-fns";
import { fr } from "date-fns/locale";
import ical, {
  ICalAlarmType,
  ICalCalendarMethod,
  type ICalEventData,
} from "ical-generator";

import { formatCurrency } from "@/lib/format";
import type { CalendarEvent, CalendarEventType } from "@/lib/calendar/calendar-types";

export const CALENDAR_FEED_TIMEZONE = "Europe/Paris";

const CATEGORY_MAP: Record<CalendarEventType, string> = {
  "facture-echeance": "FACTURE",
  "devis-expiration": "DEVIS",
  "depense-prevue": "DEPENSE",
  rappel: "RAPPEL",
};

/** UID stable pour que les clients mettent à jour les événements existants. */
export function calendarEventStableUid(event: CalendarEvent) {
  return `${event.id}@facturapro.app`;
}

function buildSummary(event: CalendarEvent) {
  switch (event.resource.type) {
    case "facture-echeance":
      return `Échéance facture #${event.title.replace(/^Échéance\s+/i, "")} - ${event.resource.subtitle ?? ""}`.trim();
    case "devis-expiration":
      return `Expiration devis - ${event.title.replace(/^Expire\s+/i, "")}`;
    case "depense-prevue":
      return `Dépense prévue - ${event.title}`;
    case "rappel":
      return event.title;
    default:
      return event.title;
  }
}

function buildDescription(event: CalendarEvent, baseUrl: string) {
  const lines: string[] = [];
  if (event.resource.subtitle) {
    lines.push(`Client / fournisseur : ${event.resource.subtitle}`);
  }
  if (event.resource.montant != null) {
    lines.push(`Montant : ${formatCurrency(event.resource.montant)}`);
  }
  if (event.resource.statut) {
    lines.push(`Statut : ${event.resource.statut}`);
  }
  if (event.resource.description) {
    lines.push(event.resource.description);
  }
  if (event.resource.href) {
    lines.push(`Lien : ${baseUrl}${event.resource.href}`);
  }
  lines.push("—");
  lines.push("FacturaPro — flux d'abonnement calendrier");
  return lines.join("\n");
}

function buildAlarms(event: CalendarEvent): ICalEventData["alarms"] {
  if (event.allDay) {
    return [
      {
        type: ICalAlarmType.display,
        description: `Rappel J-1 — ${event.title}`,
        trigger: -86400,
      },
      {
        type: ICalAlarmType.display,
        description: `Rappel 9h — ${event.title}`,
        trigger: 9 * 3600,
      },
    ];
  }

  return [
    {
      type: ICalAlarmType.display,
      description: `Rappel J-1 — ${event.title}`,
      trigger: -86400,
    },
  ];
}

function toIcalEvent(event: CalendarEvent, baseUrl: string): ICalEventData {
  const timezone = CALENDAR_FEED_TIMEZONE;

  return {
    id: calendarEventStableUid(event),
    start: event.start,
    end: event.end,
    allDay: event.allDay,
    timezone,
    summary: buildSummary(event),
    description: buildDescription(event, baseUrl),
    categories: [{ name: CATEGORY_MAP[event.resource.type] }],
    url: event.resource.href ? `${baseUrl}${event.resource.href}` : undefined,
    alarms: buildAlarms(event),
  };
}

export function generateSubscriptionIcs(options: {
  events: CalendarEvent[];
  baseUrl: string;
  calendarName?: string;
}) {
  const calendar = ical({
    name: options.calendarName ?? "FacturaPro",
    prodId: { company: "FacturaPro", product: "Calendar Feed" },
    method: ICalCalendarMethod.PUBLISH,
    timezone: CALENDAR_FEED_TIMEZONE,
    ttl: 3600,
  });

  for (const event of options.events) {
    calendar.createEvent(toIcalEvent(event, options.baseUrl));
  }

  calendar.x([
    { key: "X-WR-CALNAME", value: options.calendarName ?? "FacturaPro" },
    { key: "X-WR-TIMEZONE", value: CALENDAR_FEED_TIMEZONE },
    { key: "X-PUBLISHED-TTL", value: "PT1H" },
  ]);

  return calendar.toString();
}

export function subscriptionIcsCalendarName() {
  return `FacturaPro (${format(new Date(), "dd/MM/yyyy HH:mm", { locale: fr })})`;
}
