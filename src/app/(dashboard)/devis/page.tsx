import Link from "next/link";
import { Plus } from "lucide-react";

import { DevisTable, type Devis } from "@/components/devis-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DevisPage() {
  const devis = await prisma.devis.findMany({
    include: { client: true },
    orderBy: { date: "desc" },
  });

  const rows: Devis[] = devis.map((item) => ({
    id: item.id,
    numero: item.numero,
    client: item.client.nom,
    date: formatDate(item.date),
    montant: formatCurrency(item.montant),
    statut: item.statut as Devis["statut"],
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Devis"
        description={`${devis.length} devis au total.`}
      >
        <Button size="lg" className="gap-2" asChild>
          <Link href="/devis/nouveau">
            <Plus className="size-4" />
            Nouveau devis
          </Link>
        </Button>
      </PageHeader>

      <DevisTable devis={rows} />
    </div>
  );
}
