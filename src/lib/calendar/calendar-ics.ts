import { format } from "date-fns";

import type { CalendarEvent } from "@/lib/calendar/calendar-types";

function formatIcsDate(date: Date, allDay: boolean) {
  if (allDay) {
    return format(date, "yyyyMMdd");
  }
  return `${format(date, "yyyyMMdd")}T${format(date, "HHmmss")}`;
}

function escapeIcsText(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,");
}

export function exportEventsToIcs(events: CalendarEvent[], filename = "facturapro-calendrier.ics") {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FacturaPro//Calendrier//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const event of events) {
    const allDay = event.allDay ?? false;
    const dtStart = formatIcsDate(event.start, allDay);
    const dtEnd = formatIcsDate(event.end, allDay);
    const uid = `${event.id}@facturapro`;

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${format(new Date(), "yyyyMMdd'T'HHmmss")}`);
    lines.push(`DTSTART${allDay ? ";VALUE=DATE" : ""}:${dtStart}`);
    lines.push(`DTEND${allDay ? ";VALUE=DATE" : ""}:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
    if (event.resource.subtitle) {
      lines.push(`LOCATION:${escapeIcsText(event.resource.subtitle)}`);
    }
    if (event.resource.description || event.resource.href) {
      const desc = [event.resource.description, event.resource.href]
        .filter(Boolean)
        .join(" — ");
      lines.push(`DESCRIPTION:${escapeIcsText(desc)}`);
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
