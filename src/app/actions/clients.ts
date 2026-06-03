"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type ClientFormState = {
  error?: string;
};

function revalidateClientPaths(id?: string) {
  revalidatePath("/clients");
  revalidatePath("/");
  revalidatePath("/devis");
  revalidatePath("/factures");
  if (id) {
    revalidatePath(`/clients/${id}`);
    revalidatePath(`/clients/${id}/modifier`);
  }
}

function parseClientFormData(formData: FormData, mode: "create" | "edit" = "edit") {
  const nom = String(formData.get("nom") ?? "").trim();
  const emailInput = String(formData.get("email") ?? "").trim();
  const telephone = String(formData.get("telephone") ?? "").trim();
  const adresse = String(formData.get("adresse") ?? "").trim();
  const ville = String(formData.get("ville") ?? "").trim();
  const codePostal = String(formData.get("codePostal") ?? "").trim();

  if (!nom) {
    return { error: "Le nom est obligatoire." as const };
  }

  if (mode === "edit" && !emailInput) {
    return { error: "Le nom et l'e-mail sont obligatoires." as const };
  }

  if (emailInput && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput)) {
    return { error: "Adresse e-mail invalide." as const };
  }

  const email =
    emailInput ||
    `client-${Date.now()}-${Math.random().toString(36).slice(2, 9)}@sans-email.local`;

  return {
    data: {
      nom,
      email,
      telephone: telephone || null,
      adresse: adresse || null,
      ville: ville || null,
      codePostal: codePostal || null,
    },
  };
}

export async function createClient(
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const parsed = parseClientFormData(formData, "create");
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  try {
    await prisma.client.create({
      data: parsed.data,
    });
  } catch (error) {
    const emailPris =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002";

    if (emailPris) {
      return { error: "Cette adresse e-mail est déjà utilisée." };
    }

    return { error: "Impossible de créer le client." };
  }

  revalidateClientPaths();
  redirect("/clients");
}

export async function updateClient(
  clientId: string,
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const parsed = parseClientFormData(formData, "edit");
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const existing = await prisma.client.findUnique({ where: { id: clientId } });
  if (!existing) {
    return { error: "Ce client n'existe plus." };
  }

  try {
    await prisma.client.update({
      where: { id: clientId },
      data: parsed.data,
    });
  } catch (error) {
    const emailPris =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002";

    if (emailPris) {
      return { error: "Cette adresse e-mail est déjà utilisée." };
    }

    return { error: "Impossible de mettre à jour le client." };
  }

  revalidateClientPaths(clientId);
  redirect(`/clients/${clientId}`);
}

export async function deleteClient(clientId: string) {
  const existing = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      _count: { select: { devis: true, factures: true } },
    },
  });

  if (!existing) {
    redirect("/clients");
  }

  await prisma.client.delete({ where: { id: clientId } });

  revalidateClientPaths();
  redirect("/clients");
}
