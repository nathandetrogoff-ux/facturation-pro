import type { Depense } from "@/lib/depenses";
import { DEPENSE_CATEGORIES, getMoisFromDate } from "@/lib/depenses";
import {
  factureMontantHT,
  isDateInPeriode,
  roundMontant,
  type PeriodeBounds,
} from "@/lib/comptabilite-periode";
import {
  isFactureEmise,
  type ComptabiliteFactureRow,
} from "@/lib/comptabilite-factures";

export const MOIS_LABELS_COURTS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Juin",
  "Juil",
  "Aoû",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
] as const;

export const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#14b8a6",
  "#3b82f6",
] as const;

function monthKey(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

/** CA HT par mois pour une année (factures émises, non annulées). */
export function buildCaParMois(
  factures: ComptabiliteFactureRow[],
  year = new Date().getFullYear(),
) {
  return MOIS_LABELS_COURTS.map((label, monthIndex) => {
    const prefix = monthKey(year, monthIndex);
    const caHT = factures
      .filter(
        (facture) =>
          isFactureEmise(facture.statut) &&
          getMoisFromDate(facture.date) === prefix,
      )
      .reduce((sum, facture) => sum + factureMontantHT(facture.montant), 0);

    return {
      mois: label,
      caHT: roundMontant(caHT),
    };
  });
}

/** Bénéfice mensuel (CA HT factures − dépenses HT) sur une année. */
export function buildBeneficeParMois(
  factures: ComptabiliteFactureRow[],
  depenses: Depense[],
  year = new Date().getFullYear(),
) {
  return MOIS_LABELS_COURTS.map((label, monthIndex) => {
    const prefix = monthKey(year, monthIndex);

    const caHT = factures
      .filter(
        (facture) =>
          isFactureEmise(facture.statut) &&
          getMoisFromDate(facture.date) === prefix,
      )
      .reduce((sum, facture) => sum + factureMontantHT(facture.montant), 0);

    const depensesHT = depenses
      .filter((depense) => getMoisFromDate(depense.date) === prefix)
      .reduce((sum, depense) => sum + depense.montantHT, 0);

    return {
      mois: label,
      benefice: roundMontant(caHT - depensesHT),
    };
  });
}

/** Répartition des dépenses TTC par catégorie sur la période filtrée. */
export function buildDepensesParCategorie(
  depenses: Depense[],
  bounds: PeriodeBounds | null,
) {
  const depensesPeriode = depenses.filter((depense) =>
    isDateInPeriode(depense.date, bounds),
  );

  const totals = new Map<string, number>();
  for (const depense of depensesPeriode) {
    totals.set(
      depense.categorie,
      roundMontant((totals.get(depense.categorie) ?? 0) + depense.montantTTC),
    );
  }

  return DEPENSE_CATEGORIES.map((categorie, index) => ({
    name: categorie,
    value: totals.get(categorie) ?? 0,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  })).filter((entry) => entry.value > 0);
}
