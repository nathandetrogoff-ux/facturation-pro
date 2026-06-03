import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calendarEventStableUid,
  generateSubscriptionIcs,
} from "@/lib/calendar/calendar-subscription-ics";
import type { CalendarEvent } from "@/lib/calendar/calendar-types";

const sampleEvent: CalendarEvent = {
  id: "facture-echeance-abc",
  title: "Échéance FAC-2024-001",
  start: new Date("2025-06-15T00:00:00"),
  end: new Date("2025-06-16T00:00:00"),
  allDay: true,
  resource: {
    type: "facture-echeance",
    entityId: "abc",
    subtitle: "Dupont SARL",
    montant: 1200,
    statut: "En attente",
    href: "/factures/abc",
  },
};

describe("calendar-subscription-ics", () => {
  it("génère un UID stable", () => {
    assert.equal(
      calendarEventStableUid(sampleEvent),
      "facture-echeance-abc@facturapro.app",
    );
  });

  it("produit un flux VEVENT avec catégorie FACTURE", () => {
    const ics = generateSubscriptionIcs({
      events: [sampleEvent],
      baseUrl: "http://localhost:3000",
    });
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /BEGIN:VEVENT/);
    assert.match(ics, /CATEGORIES:FACTURE/);
    assert.match(ics, /facture-echeance-abc@facturapro\.app/);
    assert.match(ics, /BEGIN:VALARM/);
  });
});
