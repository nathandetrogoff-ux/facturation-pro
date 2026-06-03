/** Préfixe des numéros de facture pour une année (ex. FAC-2026-). */
export function prefixNumeroFacture(annee = new Date().getFullYear()) {
  return `FAC-${annee}-`;
}

/**
 * Retourne le prochain numéro disponible pour l'année en cours
 * à partir de tous les numéros déjà utilisés.
 */
export function genererNumeroFacture(numerosExistants: string[] = []) {
  const prefix = prefixNumeroFacture();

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

export function defaultDateEcheance(dateFacture: string) {
  const date = new Date(dateFacture);
  if (Number.isNaN(date.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 30);
    return fallback.toISOString().slice(0, 10);
  }
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
}
