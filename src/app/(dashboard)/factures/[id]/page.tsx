import { notFound } from "next/navigation";

import { FactureDetail } from "@/components/facture-detail";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface FactureDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function FactureDetailPage({
  params,
}: FactureDetailPageProps) {
  const { id } = await params;

  const facture = await prisma.facture.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!facture) {
    notFound();
  }

  return <FactureDetail facture={facture} />;
}
