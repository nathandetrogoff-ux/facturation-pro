import { calculerTotalLigne } from "@/lib/devis";
import { parserDescriptionDevis } from "@/lib/devis-content";
import { formatPdfDate } from "@/lib/pdf/format-pdf";
import type { DocumentPdfData } from "@/lib/pdf/types";
import { prisma } from "@/lib/prisma";

function mapLignes(description: string | null, montant: number) {
  const { lignes, totaux } = parserDescriptionDevis(description, montant);

  return {
    lignes: lignes.map((ligne) => ({
      description: ligne.description.trim() || "—",
      quantite: ligne.quantite,
      prixUnitaire: ligne.prixUnitaire,
      total: calculerTotalLigne(ligne),
    })),
    totaux,
  };
}

export async function getDevisPdfData(
  id: string,
): Promise<DocumentPdfData | null> {
  const devis = await prisma.devis.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!devis) return null;

  const { lignes, totaux } = mapLignes(devis.description, devis.montant);

  return {
    type: "devis",
    titre: "DEVIS",
    numero: devis.numero,
    date: formatPdfDate(devis.date),
    statut: devis.statut,
    client: {
      nom: devis.client.nom,
      email: devis.client.email,
      adresse: devis.client.adresse,
      ville: devis.client.ville,
    },
    lignes,
    totaux,
  };
}

export async function getFacturePdfData(
  id: string,
): Promise<DocumentPdfData | null> {
  const facture = await prisma.facture.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!facture) return null;

  const { lignes, totaux } = mapLignes(facture.description, facture.montant);

  return {
    type: "facture",
    titre: "FACTURE",
    numero: facture.numero,
    date: formatPdfDate(facture.date),
    dateEcheance: formatPdfDate(facture.dateEcheance),
    statut: facture.statut,
    client: {
      nom: facture.client.nom,
      email: facture.client.email,
      adresse: facture.client.adresse,
      ville: facture.client.ville,
    },
    lignes,
    totaux,
  };
}
