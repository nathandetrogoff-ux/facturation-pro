import { notFound, redirect } from "next/navigation";

import { DevisForm } from "@/components/devis-form";
import { parserDescriptionDevis } from "@/lib/devis-content";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ModifierDevisPageProps {
  params: Promise<{ id: string }>;
}

export default async function ModifierDevisPage({
  params,
}: ModifierDevisPageProps) {
  const { id } = await params;

  const [devis, clients] = await Promise.all([
    prisma.devis.findUnique({
      where: { id },
      include: { client: true },
    }),
    prisma.client.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: "asc" },
    }),
  ]);

  if (!devis) {
    notFound();
  }

  if (devis.statut === "Facturé") {
    redirect(`/devis/${id}`);
  }

  const { lignes } = parserDescriptionDevis(devis.description, devis.montant);

  return (
    <DevisForm
      mode="edit"
      devisId={devis.id}
      defaultNumero={devis.numero}
      clients={clients}
      initialValues={{
        nomClient: devis.client.nom,
        date: devis.date.toISOString().slice(0, 10),
        numero: devis.numero,
        lignes,
      }}
    />
  );
}
