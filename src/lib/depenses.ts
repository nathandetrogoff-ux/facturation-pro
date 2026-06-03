export const DEPENSE_CATEGORIES = [
  "Matériaux",
  "Outillage",
  "Carburant",
  "Sous-traitance",
  "Charges fixes",
  "Autre",
] as const;

export const DEPENSE_TAUX_TVA = [0, 10, 20] as const;

export type DepenseCategorie = (typeof DEPENSE_CATEGORIES)[number];
export type DepenseTauxTva = (typeof DEPENSE_TAUX_TVA)[number];

export interface Depense {
  id: string;
  date: string;
  description: string;
  categorie: DepenseCategorie;
  fournisseur: string;
  montantHT: number;
  tauxTva: DepenseTauxTva;
  montantTTC: number;
}

export function calculerMontantTTC(montantHT: number, tauxTva: DepenseTauxTva) {
  const ht = Number.isFinite(montantHT) ? montantHT : 0;
  return Math.round(ht * (1 + tauxTva / 100) * 100) / 100;
}

export function calculerMontantTVA(montantHT: number, tauxTva: DepenseTauxTva) {
  const ttc = calculerMontantTTC(montantHT, tauxTva);
  const ht = Number.isFinite(montantHT) ? montantHT : 0;
  return Math.round((ttc - ht) * 100) / 100;
}

export function isDepenseCategorie(value: string): value is DepenseCategorie {
  return (DEPENSE_CATEGORIES as readonly string[]).includes(value);
}

export function isDepenseTauxTva(value: number): value is DepenseTauxTva {
  return (DEPENSE_TAUX_TVA as readonly number[]).includes(value);
}

export function getMoisFromDate(dateStr: string) {
  return dateStr.slice(0, 7);
}

/** Parse un montant saisi (virgule ou point décimal). */
export function parseMontantSaisi(value: string): number {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return 0;
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
