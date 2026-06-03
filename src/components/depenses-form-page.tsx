"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DEPENSE_CATEGORIES,
  DEPENSE_TAUX_TVA,
  calculerMontantTTC,
  isDepenseCategorie,
  isDepenseTauxTva,
  parseMontantSaisi,
  type DepenseCategorie,
  type DepenseTauxTva,
} from "@/lib/depenses";
import {
  enregistrerDepense,
  genererDepenseId,
  getDepenseById,
} from "@/lib/depenses-storage";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DepensesFormPageProps {
  mode: "create" | "edit";
  depenseId?: string;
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

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function DepensesFormPage({ mode, depenseId }: DepensesFormPageProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(depenseId);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [categorie, setCategorie] = useState<DepenseCategorie>("Matériaux");
  const [fournisseur, setFournisseur] = useState("");
  const [montantHT, setMontantHT] = useState("");
  const [tauxTva, setTauxTva] = useState<DepenseTauxTva>(20);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isEdit || !depenseId || !hydrated) return;

    const existing = getDepenseById(depenseId);
    if (!existing) {
      setNotFound(true);
      return;
    }

    setDate(existing.date);
    setDescription(existing.description);
    setCategorie(existing.categorie);
    setFournisseur(existing.fournisseur);
    setMontantHT(String(existing.montantHT));
    setTauxTva(existing.tauxTva);
  }, [isEdit, depenseId, hydrated]);

  const montantHTNum = parseMontantSaisi(montantHT);
  const montantTTC = calculerMontantTTC(montantHTNum, tauxTva);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const ht = parseMontantSaisi(montantHT);
    if (!date || !description.trim()) {
      setError("La date et la description sont obligatoires.");
      return;
    }
    if (ht <= 0) {
      setError("Le montant HT doit être un nombre strictement positif.");
      return;
    }
    if (!isDepenseCategorie(categorie)) {
      setError("Catégorie invalide.");
      return;
    }
    if (!isDepenseTauxTva(tauxTva)) {
      setError("Taux de TVA invalide.");
      return;
    }

    setIsSubmitting(true);

    const saved = enregistrerDepense({
      id: isEdit && depenseId ? depenseId : genererDepenseId(),
      date,
      description: description.trim(),
      categorie,
      fournisseur: fournisseur.trim(),
      montantHT: Math.round(ht * 100) / 100,
      tauxTva,
      montantTTC: calculerMontantTTC(ht, tauxTva),
    });

    setIsSubmitting(false);

    if (!saved) {
      setError(
        "Impossible d'enregistrer la dépense (stockage local indisponible).",
      );
      return;
    }

    router.replace("/depenses");
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dépense introuvable" />
        <Button asChild>
          <Link href="/depenses">Retour aux dépenses</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={isEdit ? "Modifier la dépense" : "Ajouter une dépense"}
        description={
          isEdit
            ? "Mettez à jour les informations de cette dépense."
            : "Enregistrez une nouvelle dépense professionnelle."
        }
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto max-w-2xl space-y-6 rounded-xl border border-border/80 bg-card p-6 shadow-card"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="date">Date *</FieldLabel>
            <Input
              id="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="categorie">Catégorie *</FieldLabel>
            <select
              id="categorie"
              required
              value={categorie}
              onChange={(e) =>
                setCategorie(e.target.value as DepenseCategorie)
              }
              className={selectClassName}
            >
              {DEPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="description">Description *</FieldLabel>
            <Input
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex. Achat de fournitures"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="fournisseur">Fournisseur</FieldLabel>
            <Input
              id="fournisseur"
              value={fournisseur}
              onChange={(e) => setFournisseur(e.target.value)}
              placeholder="Nom du fournisseur"
            />
          </div>
          <div>
            <FieldLabel htmlFor="montantHT">Montant HT *</FieldLabel>
            <Input
              id="montantHT"
              type="text"
              inputMode="decimal"
              required
              value={montantHT}
              onChange={(e) => setMontantHT(e.target.value)}
              placeholder="0,00"
            />
          </div>
          <div>
            <FieldLabel htmlFor="tauxTva">Taux TVA *</FieldLabel>
            <select
              id="tauxTva"
              required
              value={String(tauxTva)}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (isDepenseTauxTva(next)) {
                  setTauxTva(next);
                }
              }}
              className={selectClassName}
            >
              {DEPENSE_TAUX_TVA.map((taux) => (
                <option key={taux} value={String(taux)}>
                  {taux} %
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={cn(
            "rounded-lg border border-indigo-200/60 bg-indigo-50/50 px-4 py-3",
            "flex items-center justify-between",
          )}
        >
          <span className="text-sm font-medium text-indigo-900">
            Montant TTC (calculé)
          </span>
          <span className="text-lg font-bold tabular-nums text-indigo-700">
            {montantHTNum > 0
              ? formatCurrency(montantTTC)
              : "—"}
          </span>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <Button type="button" variant="outline" size="lg" asChild>
            <Link href="/depenses">Annuler</Link>
          </Button>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting
              ? "Enregistrement…"
              : isEdit
                ? "Enregistrer"
                : "Ajouter la dépense"}
          </Button>
        </div>
      </form>
    </div>
  );
}
