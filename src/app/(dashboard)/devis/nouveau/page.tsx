import { DevisForm } from "@/components/devis-form";
import { prochainNumeroDevisDisponible } from "@/lib/devis-numero";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NouveauDevisPage() {
  const [clients, defaultNumero] = await Promise.all([
    prisma.client.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: "asc" },
    }),
    prochainNumeroDevisDisponible(),
  ]);

  return (
    <DevisForm defaultNumero={defaultNumero} clients={clients} />
  );
}
