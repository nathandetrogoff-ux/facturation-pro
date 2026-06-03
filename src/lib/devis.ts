export interface LigneDevis {
  id: string;
  description: string;
  quantite: number;
  prixUnitaire: number;
}

export function calculerTotalLigne(ligne: Pick<LigneDevis, "quantite" | "prixUnitaire">) {
  return ligne.quantite * ligne.prixUnitaire;
}

export function calculerTotaux(lignes: LigneDevis[]) {
  const sousTotal = lignes.reduce(
    (sum, ligne) => sum + calculerTotalLigne(ligne),
    0,
  );
  const tva = sousTotal * 0.2;
  const totalTTC = sousTotal + tva;

  return { sousTotal, tva, totalTTC };
}

/** Préfixe des numéros de devis pour une année (ex. DEV-2026-). */
export function prefixNumeroDevis(annee = new Date().getFullYear()) {
  return `DEV-${annee}-`;
}

/**
 * Retourne le prochain numéro disponible pour l'année en cours
 * à partir de tous les numéros déjà utilisés (pas seulement le dernier créé).
 */
export function genererNumeroDevis(numerosExistants: string[] = []) {
  const prefix = prefixNumeroDevis();

  let maxSequence = 0;
  for (const numero of numerosExistants) {
    if (!numero.startsWith(prefix)) continue;
    const sequence = parseInt(numero.slice(prefix.length), 10);
    if (!Number.isNaN(sequence) && sequence > maxSequence) {
      maxSequence = sequence;
    }
  }

  const next = maxSequence + 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}

function genererId() {
  return `ligne-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function creerLigneVide(): LigneDevis {
  return {
    id: genererId(),
    description: "",
    quantite: 1,
    prixUnitaire: 0,
  };
}
