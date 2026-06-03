import { notFound } from "next/navigation";

import { ClientDetail } from "@/components/client-detail";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ClientDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ClientDetailPage({
  params,
}: ClientDetailPageProps) {
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      devis: { orderBy: { date: "desc" } },
      factures: { orderBy: { date: "desc" } },
    },
  });

  if (!client) {
    notFound();
  }

  return <ClientDetail client={client} />;
}
