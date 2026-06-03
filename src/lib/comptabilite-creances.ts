import { debutDeJour } from "@/lib/facture-retard";
import { isDateInPeriode, type PeriodeBounds } from "@/lib/comptabilite-periode";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import { DELAI_MINIMUM_ENTRE_RELANCES_JOURS } from "@/lib/relance/relance-facture-service";

export type CreanceStatutAffiche = "En attente" | "En retard" | "Urgence";

export type CreanceStatutVariant = "orange" | "amber" | "red";

export function isFactureEnAttentePaiement(statut: string) {
  return statut === "En attente";
}

function parseDateOnly(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Jours écoulés depuis la date de facturation (début de journée locale). */
export function joursDepuisFacturation(
  dateFacture: string,
  reference = new Date(),
) {
  const facture = debutDeJour(parseDateOnly(dateFacture));
  const ref = debutDeJour(reference);
  const diffMs = ref.getTime() - facture.getTime();
  return Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
}

/** Jours depuis l'échéance dépassée (0 si pas encore échue). */
export function joursDepuisEcheanceDepassee(
  dateEcheance: string,
  reference = new Date(),
) {
  const echeance = debutDeJour(parseDateOnly(dateEcheance));
  const ref = debutDeJour(reference);
  if (echeance >= ref) return 0;
  const diffMs = ref.getTime() - echeance.getTime();
  return Math.floor(diffMs / (24 * 60 * 60 * 1000));
}

export function isEcheanceRetardPlus30Jours(
  dateEcheance: string,
  reference = new Date(),
) {
  return joursDepuisEcheanceDepassee(dateEcheance, reference) > 30;
}

export function getCreanceStatutAffiche(
  joursDepuisFacture: number,
): CreanceStatutAffiche {
  if (joursDepuisFacture > 30) return "Urgence";
  if (joursDepuisFacture >= 15) return "En retard";
  return "En attente";
}

export function getCreanceStatutVariant(
  joursDepuisFacture: number,
): CreanceStatutVariant {
  if (joursDepuisFacture > 30) return "red";
  if (joursDepuisFacture >= 15) return "amber";
  return "orange";
}

export function peutFaireRelance(
  derniereRelance: string | null,
  reference = new Date(),
) {
  if (!derniereRelance) return true;
  const derniere = new Date(derniereRelance);
  if (Number.isNaN(derniere.getTime())) return true;
  const delaiMs = DELAI_MINIMUM_ENTRE_RELANCES_JOURS * 24 * 60 * 60 * 1000;
  return reference.getTime() - derniere.getTime() >= delaiMs;
}

export type CreanceFactureRow = ComptabiliteFactureRow & {
  joursDepuisFacturation: number;
  statutAffiche: CreanceStatutAffiche;
  statutVariant: CreanceStatutVariant;
  enRetardEcheance: boolean;
  relanceAFaire: boolean;
};

export function filterFacturesImpayeesPeriode(
  factures: ComptabiliteFactureRow[],
  bounds: PeriodeBounds | null,
) {
  return factures.filter(
    (facture) =>
      isFactureEnAttentePaiement(facture.statut) &&
      isDateInPeriode(facture.date, bounds),
  );
}

export function enrichirCreanceFacture(
  facture: ComptabiliteFactureRow,
  reference = new Date(),
): CreanceFactureRow {
  const jours = joursDepuisFacturation(facture.date, reference);
  const enRetardEcheance =
    joursDepuisEcheanceDepassee(facture.dateEcheance, reference) > 0;

  return {
    ...facture,
    joursDepuisFacturation: jours,
    statutAffiche: getCreanceStatutAffiche(jours),
    statutVariant: getCreanceStatutVariant(jours),
    enRetardEcheance,
    relanceAFaire:
      enRetardEcheance && peutFaireRelance(facture.derniereRelance, reference),
  };
}

export function computeCreancesKpis(
  facturesImpayees: ComptabiliteFactureRow[],
  reference = new Date(),
) {
  const rows = facturesImpayees.map((f) => enrichirCreanceFacture(f, reference));

  const totalCreances = rows.reduce((sum, row) => sum + row.montant, 0);
  const nombreImpayees = rows.length;

  const enRetardPlus30 = rows.filter((row) =>
    isEcheanceRetardPlus30Jours(row.dateEcheance, reference),
  );

  const montantEnRetard = enRetardPlus30.reduce(
    (sum, row) => sum + row.montant,
    0,
  );

  const relancesAFaire = rows.filter((row) => row.relanceAFaire).length;

  return {
    totalCreances,
    nombreImpayees,
    montantEnRetard,
    nombreEnRetardPlus30: enRetardPlus30.length,
    relancesAFaire,
    rows: rows.sort((a, b) => b.joursDepuisFacturation - a.joursDepuisFacturation),
  };
}
