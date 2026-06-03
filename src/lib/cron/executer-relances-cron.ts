"use server";

import type { RelancesAutomatiquesResult } from "@/lib/relance/relance-facture-service";

/** Exécute le job de relances (import dynamique pour isoler nodemailer). */
export async function executerRelancesCronJob(): Promise<RelancesAutomatiquesResult> {
  const { executerRelancesAutomatiques } = await import(
    "@/lib/relance/relance-facture-runner"
  );
  return executerRelancesAutomatiques();
}
