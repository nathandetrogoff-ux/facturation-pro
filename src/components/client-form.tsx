"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  createClient,
  updateClient,
  type ClientFormState,
} from "@/app/actions/clients";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface ClientFormInitialValues {
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  codePostal: string;
}

const EMPTY_VALUES: ClientFormInitialValues = {
  nom: "",
  email: "",
  telephone: "",
  adresse: "",
  ville: "",
  codePostal: "",
};

interface ClientFormProps {
  mode: "create" | "edit";
  clientId?: string;
  initialValues?: ClientFormInitialValues;
}

function FieldLabel({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-medium text-foreground"
    >
      {children}
    </label>
  );
}

const inputClassName =
  "flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function ClientForm({
  mode,
  clientId,
  initialValues = EMPTY_VALUES,
}: ClientFormProps) {
  const isCreate = mode === "create";
  const formAction = isCreate
    ? createClient
    : updateClient.bind(null, clientId!);
  const [state, boundAction, isPending] = useActionState<
    ClientFormState,
    FormData
  >(formAction, {});

  return (
    <div className="space-y-8">
      <PageHeader
        title={isCreate ? "Nouveau client" : "Modifier le client"}
        description={
          isCreate
            ? "Ajoutez un nouveau client à votre carnet d'adresses."
            : initialValues.nom
        }
      />

      <form
        action={boundAction}
        className="mx-auto max-w-2xl space-y-6 rounded-xl border border-border/80 bg-card p-6 shadow-card"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="nom">Nom / Raison sociale *</FieldLabel>
            <Input
              id="nom"
              name="nom"
              required
              defaultValue={initialValues.nom}
              placeholder="Ex. Dupont SARL"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="email">
              E-mail{isCreate ? "" : " *"}
            </FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              required={!isCreate}
              defaultValue={initialValues.email}
              placeholder="contact@exemple.fr"
            />
          </div>
          <div>
            <FieldLabel htmlFor="telephone">Téléphone</FieldLabel>
            <Input
              id="telephone"
              name="telephone"
              defaultValue={initialValues.telephone}
              placeholder="06 12 34 56 78"
            />
          </div>
          <div>
            <FieldLabel htmlFor="codePostal">Code postal</FieldLabel>
            <Input
              id="codePostal"
              name="codePostal"
              defaultValue={initialValues.codePostal}
              placeholder="75001"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="adresse">Adresse</FieldLabel>
            <textarea
              id="adresse"
              name="adresse"
              rows={2}
              defaultValue={initialValues.adresse}
              placeholder="12 rue de la Paix"
              className={cn(inputClassName, "min-h-[80px] resize-y")}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="ville">Ville</FieldLabel>
            <Input
              id="ville"
              name="ville"
              defaultValue={initialValues.ville}
              placeholder="Paris"
            />
          </div>
        </div>

        {state?.error ? (
          <p className="text-sm text-destructive">{state.error}</p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <Button type="button" variant="outline" size="lg" asChild>
            <Link href={isCreate ? "/clients" : `/clients/${clientId}`}>
              Annuler
            </Link>
          </Button>
          <Button type="submit" size="lg" disabled={isPending}>
            {isPending
              ? "Enregistrement..."
              : isCreate
                ? "Créer le client"
                : "Enregistrer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
