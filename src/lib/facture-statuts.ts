export const FACTURE_STATUTS = [
  "En attente",
  "Payée",
  "En retard",
  "Annulée",
] as const;

export type FactureStatut = (typeof FACTURE_STATUTS)[number];

export function isFactureStatut(value: string): value is FactureStatut {
  return (FACTURE_STATUTS as readonly string[]).includes(value);
}
