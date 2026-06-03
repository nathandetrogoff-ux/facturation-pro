import { genererNumeroDevis, prefixNumeroDevis } from "@/lib/devis";
import { prisma } from "@/lib/prisma";

export async function listerNumerosDevisAnnee(annee = new Date().getFullYear()) {
  const prefix = prefixNumeroDevis(annee);
  const rows = await prisma.devis.findMany({
    where: { numero: { startsWith: prefix } },
    select: { numero: true },
  });
  return rows.map((row) => row.numero);
}

export async function prochainNumeroDevisDisponible() {
  const numeros = await listerNumerosDevisAnnee();
  return genererNumeroDevis(numeros);
}

/**
 * Conserve le numéro proposé s'il est encore libre,
 * sinon calcule le suivant à partir de tous les devis existants.
 */
export async function resoudreNumeroDevisUnique(
  numeroPropose: string,
  exclureDevisId?: string,
) {
  const numeros = await listerNumerosDevisAnnee();
  const trimmed = numeroPropose.trim();

  let numerosOccupes = numeros;
  if (exclureDevisId) {
    const actuel = await prisma.devis.findUnique({
      where: { id: exclureDevisId },
      select: { numero: true },
    });
    if (actuel) {
      numerosOccupes = numeros.filter((n) => n !== actuel.numero);
    }
  }

  if (trimmed && !numerosOccupes.includes(trimmed)) {
    return trimmed;
  }

  return genererNumeroDevis(numerosOccupes);
}
