"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { Prisma } from "@prisma/client";

import type { LigneDevis } from "@/lib/devis";
import { calculerTotaux } from "@/lib/devis";
import { serialiserDescriptionDevis } from "@/lib/devis-content";
import {
  prochainNumeroDevisDisponible,
  resoudreNumeroDevisUnique,
} from "@/lib/devis-numero";
import { defaultDateEcheance } from "@/lib/facture";
import { prochainNumeroFactureDisponible } from "@/lib/facture-numero";
import {
  isDevisModifiable,
  isDevisStatut,
} from "@/lib/devis-statuts";
import { prisma } from "@/lib/prisma";

export type DevisFormState = {
  error?: string;
};

function revalidateDevisPaths(id?: string) {
  revalidatePath("/devis");
  revalidatePath("/");
  if (id) {
    revalidatePath(`/devis/${id}`);
    revalidatePath(`/devis/${id}/modifier`);
  }
}

function revalidateFacturePaths(id?: string) {
  revalidatePath("/factures");
  revalidatePath("/");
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

function parseLignesFormData(formData: FormData) {
  const nomClient = String(formData.get("nomClient") ?? "").trim();
  const numero = String(formData.get("numero") ?? "").trim();
  const dateStr = String(formData.get("date") ?? "");
  const lignesJson = String(formData.get("lignes") ?? "[]");

  if (!nomClient || !numero || !dateStr) {
    return { error: "Veuillez remplir tous les champs obligatoires." as const };
  }

  let lignes: LigneDevis[];
  try {
    lignes = JSON.parse(lignesJson) as LigneDevis[];
  } catch {
    return { error: "Les lignes du devis sont invalides." as const };
  }

  if (lignes.length === 0 || lignes.every((l) => !l.description.trim())) {
    return {
      error: "Ajoutez au moins une ligne avec une description." as const,
    };
  }

  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return { error: "La date saisie est invalide." as const };
  }

  const { totalTTC } = calculerTotaux(lignes);

  return {
    nomClient,
    numero,
    date,
    lignes,
    montant: totalTTC,
    description: serialiserDescriptionDevis(lignes),
  };
}

export async function createDevis(
  _prevState: DevisFormState,
  formData: FormData,
): Promise<DevisFormState> {
  const parsed = parseLignesFormData(formData);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  try {
    const client = await findOrCreateClient(parsed.nomClient);
    let numeroFinal = await resoudreNumeroDevisUnique(parsed.numero);

    for (let tentative = 0; tentative < 3; tentative++) {
      try {
        await prisma.devis.create({
          data: {
            numero: numeroFinal,
            clientId: client.id,
            date: parsed.date,
            montant: parsed.montant,
            statut: "En attente",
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

        numeroFinal = await prochainNumeroDevisDisponible();
      }
    }

    revalidateDevisPaths();
  } catch {
    return {
      error:
        "Impossible de sauvegarder le devis. Vérifiez que le numéro est unique.",
    };
  }

  redirect("/devis");
}

export async function updateDevis(
  devisId: string,
  _prevState: DevisFormState,
  formData: FormData,
): Promise<DevisFormState> {
  const parsed = parseLignesFormData(formData);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const existing = await prisma.devis.findUnique({ where: { id: devisId } });
  if (!existing) {
    return { error: "Ce devis n'existe plus." };
  }

  if (!isDevisModifiable(existing.statut)) {
    return {
      error: "Ce devis est facturé et ne peut plus être modifié.",
    };
  }

  try {
    const client = await findOrCreateClient(parsed.nomClient);
    const numeroFinal = await resoudreNumeroDevisUnique(
      parsed.numero,
      devisId,
    );

    await prisma.devis.update({
      where: { id: devisId },
      data: {
        numero: numeroFinal,
        clientId: client.id,
        date: parsed.date,
        montant: parsed.montant,
        description: parsed.description,
      },
    });

    revalidateDevisPaths(devisId);
  } catch {
    return {
      error:
        "Impossible de mettre à jour le devis. Vérifiez que le numéro est unique.",
    };
  }

  redirect(`/devis/${devisId}`);
}

export async function updateDevisStatut(devisId: string, statut: string) {
  if (!isDevisStatut(statut)) {
    return { error: "Statut invalide." };
  }

  const existing = await prisma.devis.findUnique({ where: { id: devisId } });
  if (!existing) {
    return { error: "Ce devis n'existe plus." };
  }

  if (!isDevisModifiable(existing.statut)) {
    return { error: "Ce devis est facturé : le statut ne peut plus être modifié." };
  }

  if (statut === "Facturé") {
    return { error: "Utilisez la conversion en facture pour ce statut." };
  }

  await prisma.devis.update({
    where: { id: devisId },
    data: { statut },
  });

  revalidateDevisPaths(devisId);
  return { success: true };
}

export async function convertirDevisEnFacture(devisId: string) {
  const devis = await prisma.devis.findUnique({ where: { id: devisId } });

  if (!devis) {
    redirect("/devis");
  }

  if (devis.statut !== "Accepté") {
    redirect(`/devis/${devisId}`);
  }

  let numeroFinal = await prochainNumeroFactureDisponible();
  const dateFacture = new Date();
  const dateEcheance = new Date(
    defaultDateEcheance(dateFacture.toISOString().slice(0, 10)),
  );

  let factureId: string | undefined;

  for (let tentative = 0; tentative < 3; tentative++) {
    try {
      const facture = await prisma.$transaction(async (tx) => {
        const created = await tx.facture.create({
          data: {
            numero: numeroFinal,
            clientId: devis.clientId,
            date: dateFacture,
            dateEcheance,
            montant: devis.montant,
            statut: "En attente",
            description: devis.description,
          },
        });

        await tx.devis.update({
          where: { id: devisId },
          data: { statut: "Facturé" },
        });

        return created;
      });

      factureId = facture.id;
      break;
    } catch (error) {
      const conflitNumero =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (!conflitNumero || tentative === 2) {
        redirect(`/devis/${devisId}`);
      }

      numeroFinal = await prochainNumeroFactureDisponible();
    }
  }

  if (!factureId) {
    redirect(`/devis/${devisId}`);
  }

  revalidateDevisPaths(devisId);
  revalidateFacturePaths(factureId);
  redirect(`/factures/${factureId}`);
}

export async function duplicateDevis(devisId: string) {
  const source = await prisma.devis.findUnique({
    where: { id: devisId },
    include: { client: true },
  });

  if (!source) {
    redirect("/devis");
  }

  if (!isDevisModifiable(source.statut)) {
    redirect(`/devis/${devisId}`);
  }

  const numero = await prochainNumeroDevisDisponible();

  const copy = await prisma.devis.create({
    data: {
      numero,
      clientId: source.clientId,
      date: new Date(),
      montant: source.montant,
      statut: "En attente",
      description: source.description,
    },
  });

  revalidateDevisPaths();
  redirect(`/devis/${copy.id}/modifier`);
}

export async function deleteDevis(devisId: string) {
  const existing = await prisma.devis.findUnique({ where: { id: devisId } });
  if (!existing) {
    redirect("/devis");
  }

  if (!isDevisModifiable(existing.statut)) {
    redirect(`/devis/${devisId}`);
  }

  await prisma.devis.delete({ where: { id: devisId } });
  revalidateDevisPaths();
  redirect("/devis");
}
