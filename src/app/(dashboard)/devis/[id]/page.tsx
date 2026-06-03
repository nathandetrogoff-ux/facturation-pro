import { notFound } from "next/navigation";

import { DevisDetail } from "@/components/devis-detail";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface DevisDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function DevisDetailPage({ params }: DevisDetailPageProps) {
  const { id } = await params;

  const devis = await prisma.devis.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!devis) {
    notFound();
  }

  return <DevisDetail devis={devis} />;
}
