import { DossierComptablePage } from "@/components/dossier-comptable-page";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DossierComptableRoutePage() {
  const factures = await prisma.facture.findMany({
    select: {
      id: true,
      numero: true,
      date: true,
      dateEcheance: true,
      montant: true,
      statut: true,
      derniereRelance: true,
      client: { select: { nom: true } },
    },
    orderBy: { date: "desc" },
  });

  const rows = factures.map((facture) => ({
    id: facture.id,
    date: facture.date.toISOString().slice(0, 10),
    dateEcheance: facture.dateEcheance.toISOString().slice(0, 10),
    numero: facture.numero,
    client: facture.client.nom,
    montant: facture.montant,
    statut: facture.statut,
    derniereRelance: facture.derniereRelance?.toISOString() ?? null,
  }));

  return <DossierComptablePage factures={rows} />;
}
