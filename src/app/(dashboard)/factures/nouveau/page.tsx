import { FactureForm } from "@/components/facture-form";
import { prochainNumeroFactureDisponible } from "@/lib/facture-numero";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NouvelleFacturePage() {
  const [clients, defaultNumero] = await Promise.all([
    prisma.client.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: "asc" },
    }),
    prochainNumeroFactureDisponible(),
  ]);

  return <FactureForm defaultNumero={defaultNumero} clients={clients} />;
}
