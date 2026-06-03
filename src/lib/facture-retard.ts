/** Début de journée (00:00:00) en heure locale. */
export function debutDeJour(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Une facture est en retard si l'échéance est dépassée
 * et le statut n'est pas « Payée » (ni « Annulée »).
 */
export function isFactureEnRetard(
  dateEcheance: Date,
  statut: string,
  reference = new Date(),
) {
  if (statut === "Payée" || statut === "Annulée") {
    return false;
  }
  return debutDeJour(dateEcheance) < debutDeJour(reference);
}

/** Libellé de statut affiché (priorité au retard calculé). */
export function getFactureStatutAffiche(statut: string, enRetard: boolean) {
  return enRetard ? "En retard" : statut;
}

/** Variante de badge pour l'affichage du statut. */
export function getFactureStatutVariant(
  statut: string,
  enRetard: boolean,
): "green" | "orange" | "red" | "blue" {
  if (enRetard) return "red";
  if (statut === "Payée") return "green";
  if (statut === "En attente") return "orange";
  if (statut === "En retard") return "red";
  if (statut === "Annulée") return "blue";
  return "orange";
}
