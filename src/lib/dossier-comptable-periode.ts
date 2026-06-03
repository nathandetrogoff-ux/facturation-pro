import {
  normalizeToLocalDay,
  type PeriodeBounds,
} from "@/lib/comptabilite-periode";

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

export function getBoundsFromDateRange(
  dateDebut: string,
  dateFin: string,
): PeriodeBounds | null {
  if (!dateDebut || !dateFin) return null;

  let start = startOfDay(normalizeToLocalDay(dateDebut));
  let end = endOfDay(normalizeToLocalDay(dateFin));

  if (start.getTime() > end.getTime()) {
    const swapStart = start;
    start = startOfDay(normalizeToLocalDay(dateFin));
    end = endOfDay(normalizeToLocalDay(dateDebut));
    void swapStart;
  }

  return { start, end };
}

export function formatPeriodeRangeLabel(dateDebut: string, dateFin: string) {
  const debut = normalizeToLocalDay(dateDebut).toLocaleDateString("fr-FR");
  const fin = normalizeToLocalDay(dateFin).toLocaleDateString("fr-FR");
  return `${debut} – ${fin}`;
}

export function getPeriodeSlug(dateDebut: string, dateFin: string) {
  return `${dateDebut}_${dateFin}`;
}

export function defaultDateRange() {
  const today = new Date();
  const debut = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    dateDebut: debut.toISOString().slice(0, 10),
    dateFin: today.toISOString().slice(0, 10),
  };
}
