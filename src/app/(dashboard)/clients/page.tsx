import Link from "next/link";
import { Plus } from "lucide-react";

import { ClientsTable } from "@/components/clients-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { nom: "asc" },
  });

  const rows = clients.map((client) => ({
    id: client.id,
    name: client.nom,
    email: client.email,
    city: client.ville ?? "—",
    phone: client.telephone ?? undefined,
    postalCode: client.codePostal ?? undefined,
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Clients"
        description={`${clients.length} client${clients.length > 1 ? "s" : ""} enregistré${clients.length > 1 ? "s" : ""}.`}
      >
        <Button size="lg" className="gap-2" asChild>
          <Link href="/clients/nouveau">
            <Plus className="size-4" />
            Nouveau client
          </Link>
        </Button>
      </PageHeader>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
          Aucun client. Lancez{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            npm run db:seed
          </code>{" "}
          pour ajouter des données de test.
        </div>
      ) : (
        <ClientsTable clients={rows} />
      )}
    </div>
  );
}
