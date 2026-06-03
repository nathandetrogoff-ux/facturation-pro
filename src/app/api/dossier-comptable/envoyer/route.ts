import { NextResponse } from "next/server";

import { envoyerDossierComptable } from "@/lib/email/dossier-comptable";
import { buildDossierZipBuffer } from "@/lib/dossier-comptable-server";
import type { DossierDocumentId } from "@/lib/dossier-comptable-documents";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import type { Depense } from "@/lib/depenses";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const VALID_IDS: DossierDocumentId[] = [
  "factures-csv",
  "depenses-csv",
  "livre-recettes-pdf",
  "recap-tva-pdf",
  "fec-txt",
];

interface EnvoyerBody {
  dateDebut?: string;
  dateFin?: string;
  comptableNom?: string;
  comptableEmail?: string;
  documentIds?: string[];
  depenses?: Depense[];
  userInfo?: { nom?: string; siret?: string };
}

export async function POST(request: Request) {
  let body: EnvoyerBody;
  try {
    body = (await request.json()) as EnvoyerBody;
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const dateDebut = body.dateDebut?.trim();
  const dateFin = body.dateFin?.trim();
  const comptableEmail = body.comptableEmail?.trim();
  const comptableNom = body.comptableNom?.trim() || "Expert-comptable";

  if (!dateDebut || !dateFin) {
    return NextResponse.json(
      { error: "Les dates de période sont obligatoires." },
      { status: 400 },
    );
  }

  if (!comptableEmail) {
    return NextResponse.json(
      { error: "L'e-mail du comptable est obligatoire." },
      { status: 400 },
    );
  }

  const documentIds = (body.documentIds ?? []).filter((id): id is DossierDocumentId =>
    VALID_IDS.includes(id as DossierDocumentId),
  );

  if (documentIds.length === 0) {
    return NextResponse.json(
      { error: "Sélectionnez au moins un document." },
      { status: 400 },
    );
  }

  const facturesRaw = await prisma.facture.findMany({
    select: {
      id: true,
      numero: true,
      date: true,
      dateEcheance: true,
      montant: true,
      statut: true,
      derniereRelance: true,
      client: { select: { nom: true } },
    },
    orderBy: { date: "desc" },
  });

  const factures: ComptabiliteFactureRow[] = facturesRaw.map((facture) => ({
    id: facture.id,
    date: facture.date.toISOString().slice(0, 10),
    dateEcheance: facture.dateEcheance.toISOString().slice(0, 10),
    numero: facture.numero,
    client: facture.client.nom,
    montant: facture.montant,
    statut: facture.statut,
    derniereRelance: facture.derniereRelance?.toISOString() ?? null,
  }));

  const depenses = Array.isArray(body.depenses) ? body.depenses : [];

  try {
    const { zipBuffer, zipFilename, periodeLabel } = await buildDossierZipBuffer({
      factures,
      depenses,
      dateDebut,
      dateFin,
      documentIds,
      userInfo: {
        nom: body.userInfo?.nom?.trim() || "FacturaPro",
        siret: body.userInfo?.siret?.trim(),
      },
    });

    await envoyerDossierComptable({
      to: comptableEmail,
      comptableNom,
      periodeLabel,
      zipFilename,
      zipBuffer,
    });

    return NextResponse.json({
      success: true,
      email: comptableEmail,
      periodeLabel,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Échec de l'envoi du dossier.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
