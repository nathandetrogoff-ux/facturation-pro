import { notFound } from "next/navigation";

import { ClientForm } from "@/components/client-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ModifierClientPageProps {
  params: Promise<{ id: string }>;
}

export default async function ModifierClientPage({
  params,
}: ModifierClientPageProps) {
  const { id } = await params;

  const client = await prisma.client.findUnique({ where: { id } });

  if (!client) {
    notFound();
  }

  return (
    <ClientForm
      mode="edit"
      clientId={client.id}
      initialValues={{
        nom: client.nom,
        email: client.email,
        telephone: client.telephone ?? "",
        adresse: client.adresse ?? "",
        ville: client.ville ?? "",
        codePostal: client.codePostal ?? "",
      }}
    />
  );
}
