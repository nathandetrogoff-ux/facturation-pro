/**
 * Même source que le tableau de bord : factures Prisma (montant = TTC, TVA 20 %).
 * @see src/app/(dashboard)/page.tsx — prisma.facture.findMany
 */

export interface ComptabiliteFactureRow {
  id: string;
  /** Date au format YYYY-MM-DD (date de facturation) */
  date: string;
  dateEcheance: string;
  numero: string;
  client: string;
  /** Montant TTC enregistré en base */
  montant: number;
  statut: string;
  /** ISO ou null */
  derniereRelance: string | null;
}

export function isFactureAnnulee(statut: string) {
  return statut === "Annulée";
}

/** Factures émises : toutes sauf annulées (CA facturé). */
export function isFactureEmise(statut: string) {
  return !isFactureAnnulee(statut);
}

/** Aligné sur le tableau de bord : uniquement les factures payées (trésorerie). */
export function isFactureEncaissee(statut: string) {
  return statut === "Payée";
}
