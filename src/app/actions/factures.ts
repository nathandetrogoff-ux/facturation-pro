"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { Prisma } from "@prisma/client";

import type { LigneDevis } from "@/lib/devis";
import { calculerTotaux } from "@/lib/devis";
import { serialiserDescriptionDevis } from "@/lib/devis-content";
import {
  prochainNumeroFactureDisponible,
  resoudreNumeroFactureUnique,
} from "@/lib/facture-numero";
import { isFactureStatut } from "@/lib/facture-statuts";
import { prisma } from "@/lib/prisma";

export type FactureFormState = {
  error?: string;
};

function revalidateFacturePaths(id?: string) {
  revalidatePath("/factures");
  revalidatePath("/");
  revalidatePath("/comptabilite");
  if (id) {
    revalidatePath(`/factures/${id}`);
    revalidatePath(`/factures/${id}/modifier`);
  }
}

async function findOrCreateClient(nomClient: string) {
  let client = await prisma.client.findFirst({
    where: { nom: { equals: nomClient } },
  });

  if (!client) {
    const slug = nomClient
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    client = await prisma.client.create({
      data: {
        nom: nomClient,
        email: `${slug || "client"}@facturapro.local`,
      },
    });
  }

  return client;
}

function parseFactureFormData(formData: FormData) {
  const nomClient = String(formData.get("nomClient") ?? "").trim();
  const numero = String(formData.get("numero") ?? "").trim();
  const dateStr = String(formData.get("date") ?? "");
  const dateEcheanceStr = String(formData.get("dateEcheance") ?? "");
  const statut = String(formData.get("statut") ?? "").trim();
  const lignesJson = String(formData.get("lignes") ?? "[]");

  if (!nomClient || !numero || !dateStr || !dateEcheanceStr || !statut) {
    return { error: "Veuillez remplir tous les champs obligatoires." as const };
  }

  if (!isFactureStatut(statut)) {
    return { error: "Le statut sélectionné est invalide." as const };
  }

  let lignes: LigneDevis[];
  try {
    lignes = JSON.parse(lignesJson) as LigneDevis[];
  } catch {
    return { error: "Les lignes de la facture sont invalides." as const };
  }

  if (lignes.length === 0 || lignes.every((l) => !l.description.trim())) {
    return {
      error: "Ajoutez au moins une ligne avec une description." as const,
    };
  }

  const date = new Date(dateStr);
  const dateEcheance = new Date(dateEcheanceStr);
  if (Number.isNaN(date.getTime()) || Number.isNaN(dateEcheance.getTime())) {
    return { error: "Les dates saisies sont invalides." as const };
  }

  const { totalTTC } = calculerTotaux(lignes);

  return {
    nomClient,
    numero,
    date,
    dateEcheance,
    statut,
    lignes,
    montant: totalTTC,
    description: serialiserDescriptionDevis(lignes),
  };
}

export async function createFacture(
  _prevState: FactureFormState,
  formData: FormData,
): Promise<FactureFormState> {
  const parsed = parseFactureFormData(formData);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  try {
    const client = await findOrCreateClient(parsed.nomClient);
    let numeroFinal = await resoudreNumeroFactureUnique(parsed.numero);

    for (let tentative = 0; tentative < 3; tentative++) {
      try {
        await prisma.facture.create({
          data: {
            numero: numeroFinal,
            clientId: client.id,
            date: parsed.date,
            dateEcheance: parsed.dateEcheance,
            montant: parsed.montant,
            statut: parsed.statut,
            description: parsed.description,
          },
        });
        break;
      } catch (error) {
        const conflitNumero =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002";

        if (!conflitNumero || tentative === 2) {
          throw error;
        }

        numeroFinal = await prochainNumeroFactureDisponible();
      }
    }

    revalidateFacturePaths();
  } catch {
    return {
      error:
        "Impossible de sauvegarder la facture. Vérifiez que le numéro est unique.",
    };
  }

  redirect("/factures");
}

export async function updateFacture(
  factureId: string,
  _prevState: FactureFormState,
  formData: FormData,
): Promise<FactureFormState> {
  const parsed = parseFactureFormData(formData);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const existing = await prisma.facture.findUnique({ where: { id: factureId } });
  if (!existing) {
    return { error: "Cette facture n'existe plus." };
  }

  try {
    const client = await findOrCreateClient(parsed.nomClient);
    const numeroFinal = await resoudreNumeroFactureUnique(
      parsed.numero,
      factureId,
    );

    await prisma.facture.update({
      where: { id: factureId },
      data: {
        numero: numeroFinal,
        clientId: client.id,
        date: parsed.date,
        dateEcheance: parsed.dateEcheance,
        montant: parsed.montant,
        statut: parsed.statut,
        description: parsed.description,
      },
    });

    revalidateFacturePaths(factureId);
  } catch {
    return {
      error:
        "Impossible de mettre à jour la facture. Vérifiez que le numéro est unique.",
    };
  }

  redirect(`/factures/${factureId}`);
}

export async function updateFactureStatut(factureId: string, statut: string) {
  if (!isFactureStatut(statut)) {
    return { error: "Statut invalide." };
  }

  const existing = await prisma.facture.findUnique({ where: { id: factureId } });
  if (!existing) {
    return { error: "Cette facture n'existe plus." };
  }

  await prisma.facture.update({
    where: { id: factureId },
    data: { statut },
  });

  revalidateFacturePaths(factureId);
  return { success: true };
}

export async function duplicateFacture(factureId: string) {
  const source = await prisma.facture.findUnique({
    where: { id: factureId },
  });

  if (!source) {
    redirect("/factures");
  }

  const numero = await prochainNumeroFactureDisponible();
  const echeance = new Date();
  echeance.setDate(echeance.getDate() + 30);

  const copy = await prisma.facture.create({
    data: {
      numero,
      clientId: source.clientId,
      date: new Date(),
      dateEcheance: echeance,
      montant: source.montant,
      statut: "En attente",
      description: source.description,
    },
  });

  revalidateFacturePaths();
  redirect(`/factures/${copy.id}/modifier`);
}

export async function deleteFacture(factureId: string) {
  const existing = await prisma.facture.findUnique({ where: { id: factureId } });
  if (!existing) {
    redirect("/factures");
  }

  await prisma.facture.delete({ where: { id: factureId } });
  revalidateFacturePaths();
  redirect("/factures");
}
