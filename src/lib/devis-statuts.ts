export const DEVIS_STATUTS = [
  "En attente",
  "Envoyé",
  "Accepté",
  "Refusé",
  "Facturé",
] as const;

/** Statuts sélectionnables manuellement (hors conversion en facture). */
export const DEVIS_STATUTS_MODIFIABLES = [
  "En attente",
  "Envoyé",
  "Accepté",
  "Refusé",
] as const;

export type DevisStatut = (typeof DEVIS_STATUTS)[number];

export function isDevisStatut(value: string): value is DevisStatut {
  return (DEVIS_STATUTS as readonly string[]).includes(value);
}

export function isDevisModifiable(statut: string) {
  return statut !== "Facturé";
}
