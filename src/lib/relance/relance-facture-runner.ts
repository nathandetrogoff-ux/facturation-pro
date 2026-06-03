import "server-only";

import { envoyerRelanceFacture } from "@/lib/email/relance-facture";
import { prisma } from "@/lib/prisma";

import {
  listerFacturesEnRetardPourRelance,
  peutEnvoyerRelanceAutomatique,
  type FactureAvecClient,
  type RelancesAutomatiquesResult,
} from "./relance-facture-service";

export type { RelancesAutomatiquesResult };

export async function envoyerRelancePourFacture(facture: FactureAvecClient) {
  if (!facture.client.email?.trim()) {
    throw new Error("Le client n'a pas d'adresse e-mail.");
  }

  await envoyerRelanceFacture({
    clientNom: facture.client.nom,
    clientEmail: facture.client.email,
    numeroFacture: facture.numero,
    montant: facture.montant,
    dateEcheance: facture.dateEcheance,
  });

  await prisma.facture.update({
    where: { id: facture.id },
    data: { derniereRelance: new Date() },
  });
}

export async function executerRelancesAutomatiques(): Promise<RelancesAutomatiquesResult> {
  const factures = await listerFacturesEnRetardPourRelance();
  const result: RelancesAutomatiquesResult = {
    totalEnRetard: factures.length,
    envoyees: 0,
    ignoreesCooldown: 0,
    ignoreesSansEmail: 0,
    erreurs: [],
  };

  for (const facture of factures) {
    if (!facture.client.email?.trim()) {
      result.ignoreesSansEmail += 1;
      continue;
    }

    if (!peutEnvoyerRelanceAutomatique(facture.derniereRelance)) {
      result.ignoreesCooldown += 1;
      continue;
    }

    try {
      await envoyerRelancePourFacture(facture);
      result.envoyees += 1;
    } catch (error) {
      result.erreurs.push({
        factureId: facture.id,
        numero: facture.numero,
        message:
          error instanceof Error ? error.message : "Erreur d'envoi inconnue.",
      });
    }
  }

  return result;
}
