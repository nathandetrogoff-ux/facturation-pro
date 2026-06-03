import { genererNumeroFacture, prefixNumeroFacture } from "@/lib/facture";
import { prisma } from "@/lib/prisma";

export async function listerNumerosFactureAnnee(annee = new Date().getFullYear()) {
  const prefix = prefixNumeroFacture(annee);
  const rows = await prisma.facture.findMany({
    where: { numero: { startsWith: prefix } },
    select: { numero: true },
  });
  return rows.map((row) => row.numero);
}

export async function prochainNumeroFactureDisponible() {
  const numeros = await listerNumerosFactureAnnee();
  return genererNumeroFacture(numeros);
}

export async function resoudreNumeroFactureUnique(
  numeroPropose: string,
  exclureFactureId?: string,
) {
  const numeros = await listerNumerosFactureAnnee();
  const trimmed = numeroPropose.trim();

  let numerosOccupes = numeros;
  if (exclureFactureId) {
    const actuel = await prisma.facture.findUnique({
      where: { id: exclureFactureId },
      select: { numero: true },
    });
    if (actuel) {
      numerosOccupes = numeros.filter((n) => n !== actuel.numero);
    }
  }

  if (trimmed && !numerosOccupes.includes(trimmed)) {
    return trimmed;
  }

  return genererNumeroFacture(numerosOccupes);
}
