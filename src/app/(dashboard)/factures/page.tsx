import Link from "next/link";
import { Plus } from "lucide-react";

import { FacturesTable, type Facture } from "@/components/factures-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { isFactureEnRetard } from "@/lib/facture-retard";
import { formatCurrency, formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FacturesPage() {
  const factures = await prisma.facture.findMany({
    include: { client: true },
    orderBy: { date: "desc" },
  });

  const rows: Facture[] = factures.map((item) => {
    const enRetard = isFactureEnRetard(item.dateEcheance, item.statut);
    return {
      id: item.id,
      numero: item.numero,
      client: item.client.nom,
      date: formatDate(item.date),
      echeance: formatDate(item.dateEcheance),
      montant: formatCurrency(item.montant),
      statut: item.statut as Facture["statut"],
      enRetard,
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Factures"
        description={`${factures.length} facture${factures.length > 1 ? "s" : ""} au total.`}
      >
        <Button size="lg" className="gap-2" asChild>
          <Link href="/factures/nouveau">
            <Plus className="size-4" />
            Nouvelle facture
          </Link>
        </Button>
      </PageHeader>

      <FacturesTable factures={rows} />
    </div>
  );
}
