import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { isFactureEnRetard } from "@/lib/facture-retard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, { params }: RouteParams) {
  const { id } = await params;

  const facture = await prisma.facture.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!facture) {
    return NextResponse.json(
      { error: "Facture introuvable." },
      { status: 404 },
    );
  }

  if (!isFactureEnRetard(facture.dateEcheance, facture.statut)) {
    return NextResponse.json(
      { error: "Cette facture n'est pas en retard." },
      { status: 400 },
    );
  }

  if (!facture.client.email?.trim()) {
    return NextResponse.json(
      { error: "Le client n'a pas d'adresse e-mail." },
      { status: 400 },
    );
  }

  try {
    const { envoyerRelancePourFacture } = await import(
      "@/lib/relance/relance-facture-runner"
    );
    await envoyerRelancePourFacture(facture);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Impossible d'envoyer l'e-mail de relance.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  revalidatePath("/factures");
  revalidatePath(`/factures/${id}`);
  revalidatePath("/");
  revalidatePath("/comptabilite");

  const updated = await prisma.facture.findUnique({
    where: { id },
    select: { derniereRelance: true },
  });

  return NextResponse.json({
    success: true,
    derniereRelance: updated?.derniereRelance?.toISOString() ?? null,
  });
}
