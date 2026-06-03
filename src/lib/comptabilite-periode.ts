export type PeriodePreset =
  | "tout"
  | "mois-cours"
  | "mois-precedent"
  | "trimestre-cours"
  | "annee-cours"
  | "annee-precedente"
  | "personnalisee";

export interface PeriodeSelection {
  preset: PeriodePreset;
  dateDebut?: string;
  dateFin?: string;
}

export interface PeriodeBounds {
  start: Date;
  end: Date;
}

export const PERIODE_PRESETS: {
  value: PeriodePreset;
  label: string;
}[] = [
  { value: "tout", label: "Tout / Depuis le début" },
  { value: "mois-cours", label: "Mois en cours" },
  { value: "mois-precedent", label: "Mois précédent" },
  { value: "trimestre-cours", label: "Trimestre en cours" },
  { value: "annee-cours", label: "Année en cours" },
  { value: "annee-precedente", label: "Année précédente" },
  { value: "personnalisee", label: "Période personnalisée" },
];

function startOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

function getMonthBounds(year: number, month: number): PeriodeBounds {
  return {
    start: startOfDay(new Date(year, month, 1)),
    end: endOfDay(new Date(year, month + 1, 0)),
  };
}

function getQuarterBounds(year: number, quarter: number): PeriodeBounds {
  const startMonth = (quarter - 1) * 3;
  return {
    start: startOfDay(new Date(year, startMonth, 1)),
    end: endOfDay(new Date(year, startMonth + 3, 0)),
  };
}

function getCurrentQuarter(month: number) {
  return Math.floor(month / 3) + 1;
}

/** Normalise une date (ISO complète ou YYYY-MM-DD) en début de journée locale. */
export function normalizeToLocalDay(date: Date | string): Date {
  if (typeof date === "string") {
    const dateOnly = date.includes("T") ? date.slice(0, 10) : date;
    const [year, month, day] = dateOnly.split("-").map(Number);
    if (year && month && day) {
      return startOfDay(new Date(year, month - 1, day));
    }
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? startOfDay(new Date()) : startOfDay(parsed);
  }

  return startOfDay(date);
}

export function getPeriodeBounds(
  selection: PeriodeSelection,
  referenceDate = new Date(),
): PeriodeBounds | null {
  if (selection.preset === "tout") {
    return null;
  }

  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();

  switch (selection.preset) {
    case "mois-cours":
      return getMonthBounds(year, month);
    case "mois-precedent": {
      const prev = new Date(year, month - 1, 1);
      return getMonthBounds(prev.getFullYear(), prev.getMonth());
    }
    case "trimestre-cours":
      return getQuarterBounds(year, getCurrentQuarter(month));
    case "annee-cours":
      return {
        start: startOfDay(new Date(year, 0, 1)),
        end: endOfDay(new Date(year, 11, 31)),
      };
    case "annee-precedente":
      return {
        start: startOfDay(new Date(year - 1, 0, 1)),
        end: endOfDay(new Date(year - 1, 11, 31)),
      };
    case "personnalisee": {
      const debut = selection.dateDebut
        ? normalizeToLocalDay(selection.dateDebut)
        : startOfDay(referenceDate);
      const fin = selection.dateFin
        ? endOfDay(normalizeToLocalDay(selection.dateFin))
        : endOfDay(referenceDate);

      if (debut.getTime() > fin.getTime()) {
        return { start: fin, end: debut };
      }

      return { start: debut, end: fin };
    }
    default:
      return getMonthBounds(year, month);
  }
}

export function isDateInPeriode(
  date: Date | string,
  bounds: PeriodeBounds | null,
): boolean {
  if (!bounds) {
    return true;
  }

  const value = normalizeToLocalDay(date);

  return (
    value.getTime() >= bounds.start.getTime() &&
    value.getTime() <= bounds.end.getTime()
  );
}

export function roundMontant(value: number) {
  return Math.round(value * 100) / 100;
}

/** Montant HT d'une facture à partir du TTC enregistré (TVA 20 %). */
export function factureMontantHT(montantTTC: number) {
  if (!Number.isFinite(montantTTC)) return 0;
  return roundMontant(montantTTC / 1.2);
}

/** TVA d'une facture à partir du TTC enregistré (TVA 20 %). */
export function factureMontantTVA(montantTTC: number) {
  if (!Number.isFinite(montantTTC)) return 0;
  return roundMontant(montantTTC - factureMontantHT(montantTTC));
}

export function formatFactureCount(count: number) {
  return `${count} facture${count > 1 ? "s" : ""} incluse${count > 1 ? "s" : ""}`;
}

export function formatFactureCountShort(count: number) {
  return `${count} facture${count > 1 ? "s" : ""}`;
}

export function formatDepenseCount(count: number) {
  return `${count} dépense${count > 1 ? "s" : ""}`;
}
