export type CalendarEventType =
  | "facture-echeance"
  | "devis-expiration"
  | "depense-prevue"
  | "rappel";

export type CalendarViewMode = "year" | "month" | "week" | "day";

export interface CalendarEventResource {
  type: CalendarEventType;
  subtitle?: string;
  montant?: number;
  statut?: string;
  href?: string;
  description?: string;
  reminderId?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource: CalendarEventResource;
}

export interface CalendarFactureInput {
  id: string;
  numero: string;
  client: string;
  montant: number;
  statut: string;
  dateEcheance: string;
}

export interface CalendarDevisInput {
  id: string;
  numero: string;
  client: string;
  montant: number;
  statut: string;
  date: string;
}

export interface CalendarReminder {
  id: string;
  title: string;
  date: string;
  time?: string;
  description?: string;
  allDay: boolean;
}

export type CalendarFilters = Record<CalendarEventType, boolean>;

export const DEFAULT_CALENDAR_FILTERS: CalendarFilters = {
  "facture-echeance": true,
  "devis-expiration": true,
  "depense-prevue": true,
  rappel: true,
};

export const CALENDAR_EVENT_META: Record<
  CalendarEventType,
  { label: string; color: string; bg: string; border: string }
> = {
  "facture-echeance": {
    label: "Échéance facture",
    color: "#4338ca",
    bg: "#eef2ff",
    border: "#6366f1",
  },
  "devis-expiration": {
    label: "Expiration devis",
    color: "#c2410c",
    bg: "#fff7ed",
    border: "#f97316",
  },
  "depense-prevue": {
    label: "Dépense prévue",
    color: "#047857",
    bg: "#ecfdf5",
    border: "#10b981",
  },
  rappel: {
    label: "Rappel",
    color: "#be185d",
    bg: "#fdf2f8",
    border: "#ec4899",
  },
};

/** Validité standard d'un devis (jours) pour calculer la date d'expiration. */
export const DEVIS_VALIDITE_JOURS = 30;
