import { notFound } from "next/navigation";

import { FactureForm } from "@/components/facture-form";
import { parserDescriptionDevis } from "@/lib/devis-content";
import type { FactureStatut } from "@/lib/facture-statuts";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ModifierFacturePageProps {
  params: Promise<{ id: string }>;
}

export default async function ModifierFacturePage({
  params,
}: ModifierFacturePageProps) {
  const { id } = await params;

  const [facture, clients] = await Promise.all([
    prisma.facture.findUnique({
      where: { id },
      include: { client: true },
    }),
    prisma.client.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: "asc" },
    }),
  ]);

  if (!facture) {
    notFound();
  }

  const { lignes } = parserDescriptionDevis(
    facture.description,
    facture.montant,
  );

  return (
    <FactureForm
      mode="edit"
      factureId={facture.id}
      defaultNumero={facture.numero}
      clients={clients}
      initialValues={{
        nomClient: facture.client.nom,
        date: facture.date.toISOString().slice(0, 10),
        dateEcheance: facture.dateEcheance.toISOString().slice(0, 10),
        numero: facture.numero,
        statut: facture.statut as FactureStatut,
        lignes,
      }}
    />
  );
}
