import { debutDeJour } from "@/lib/facture-retard";
import { prisma } from "@/lib/prisma";

export const DELAI_MINIMUM_ENTRE_RELANCES_JOURS = 7;

export type RelancesAutomatiquesResult = {
  totalEnRetard: number;
  envoyees: number;
  ignoreesCooldown: number;
  ignoreesSansEmail: number;
  erreurs: { factureId: string; numero: string; message: string }[];
};

/** Relance automatique : true si l'envoi est autorisé (cooldown 7 jours). */
export function peutEnvoyerRelanceAutomatique(
  derniereRelance: Date | null,
  reference = new Date(),
) {
  if (!derniereRelance) return true;

  const delaiMs = DELAI_MINIMUM_ENTRE_RELANCES_JOURS * 24 * 60 * 60 * 1000;
  return reference.getTime() - derniereRelance.getTime() >= delaiMs;
}

export type FactureAvecClient = Awaited<
  ReturnType<typeof listerFacturesEnRetardPourRelance>
>[number];

export async function listerFacturesEnRetardPourRelance() {
  const aujourdhui = debutDeJour(new Date());

  return prisma.facture.findMany({
    where: {
      statut: { notIn: ["Payée", "Annulée"] },
      dateEcheance: { lt: aujourdhui },
    },
    include: { client: true },
    orderBy: { dateEcheance: "asc" },
  });
}
