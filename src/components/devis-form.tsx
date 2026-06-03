"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";

import {
  createDevis,
  updateDevis,
  type DevisFormState,
} from "@/app/actions/devis";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  calculerTotalLigne,
  calculerTotaux,
  creerLigneVide,
  type LigneDevis,
} from "@/lib/devis";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ClientOption {
  id: string;
  nom: string;
}

export interface DevisFormInitialValues {
  nomClient: string;
  date: string;
  numero: string;
  lignes: LigneDevis[];
}

interface DevisFormProps {
  mode?: "create" | "edit";
  devisId?: string;
  defaultNumero: string;
  clients: ClientOption[];
  initialValues?: DevisFormInitialValues;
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

export function DevisForm({
  mode = "create",
  devisId,
  defaultNumero,
  clients,
  initialValues,
}: DevisFormProps) {
  const isEdit = mode === "edit" && devisId;

  const [nomClient, setNomClient] = useState(initialValues?.nomClient ?? "");
  const [date, setDate] = useState(
    initialValues?.date ?? new Date().toISOString().slice(0, 10),
  );
  const [numero, setNumero] = useState(initialValues?.numero ?? defaultNumero);
  const [lignes, setLignes] = useState<LigneDevis[]>(
    initialValues?.lignes?.length
      ? initialValues.lignes
      : [creerLigneVide(), creerLigneVide()],
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totaux = useMemo(() => calculerTotaux(lignes), [lignes]);

  const clientNames = useMemo(
    () => clients.map((c) => c.nom),
    [clients],
  );

  const cancelHref = isEdit ? `/devis/${devisId}` : "/devis";

  function updateLigne(id: string, patch: Partial<LigneDevis>) {
    setLignes((prev) =>
      prev.map((ligne) => (ligne.id === id ? { ...ligne, ...patch } : ligne)),
    );
  }

  function addLigne() {
    setLignes((prev) => [...prev, creerLigneVide()]);
  }

  function removeLigne(id: string) {
    setLignes((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((ligne) => ligne.id !== id);
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.set("nomClient", nomClient);
    formData.set("date", date);
    formData.set("numero", numero);
    formData.set("lignes", JSON.stringify(lignes));

    startTransition(async () => {
      const result: DevisFormState = isEdit
        ? await updateDevis(devisId, {}, formData)
        : await createDevis({}, formData);

      if (result.error) {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <PageHeader
        title={isEdit ? "Modifier le devis" : "Nouveau devis"}
        description={
          isEdit
            ? "Mettez à jour les informations et les lignes du devis."
            : "Créez un devis détaillé avec lignes, TVA et total automatique."
        }
      />

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-card">
        <h2 className="mb-5 text-base font-semibold text-foreground">
          Informations générales
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <FieldLabel htmlFor="nomClient">Nom du client</FieldLabel>
            <Input
              id="nomClient"
              list="clients-list"
              value={nomClient}
              onChange={(e) => setNomClient(e.target.value)}
              placeholder="Ex. Dupont SARL"
              required
            />
            <datalist id="clients-list">
              {clientNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <div>
            <FieldLabel htmlFor="date">Date</FieldLabel>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="numero">Numéro de devis</FieldLabel>
            <Input
              id="numero"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              className="font-medium text-primary"
              required
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {isEdit
                ? "Modifiable si besoin (doit rester unique)."
                : "Généré automatiquement, modifiable si besoin."}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border/80 bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">
            Lignes du devis
          </h2>
          <Button type="button" variant="outline" size="sm" onClick={addLigne}>
            <Plus className="size-4" />
            Ajouter une ligne
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description
                </th>
                <th className="w-28 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Qté
                </th>
                <th className="w-36 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Prix unitaire
                </th>
                <th className="w-32 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total
                </th>
                <th className="w-16 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne, index) => {
                const totalLigne = calculerTotalLigne(ligne);

                return (
                  <tr
                    key={ligne.id}
                    className={cn(
                      "border-b border-border/60",
                      index % 2 === 1 && "bg-muted/20",
                    )}
                  >
                    <td className="px-4 py-3">
                      <Input
                        value={ligne.description}
                        onChange={(e) =>
                          updateLigne(ligne.id, { description: e.target.value })
                        }
                        placeholder="Description de la prestation"
                        className="min-w-[200px]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min={0}
                        step={1}
                        value={ligne.quantite || ""}
                        onChange={(e) =>
                          updateLigne(ligne.id, {
                            quantite: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min={0}
                        step={0.01}
                        value={ligne.prixUnitaire || ""}
                        onChange={(e) =>
                          updateLigne(ligne.id, {
                            prixUnitaire: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-foreground">
                      {formatCurrency(totalLigne)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        onClick={() => removeLigne(ligne.id)}
                        disabled={lignes.length <= 1}
                        aria-label="Supprimer la ligne"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-border bg-muted/20 px-6 py-5">
          <dl className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Sous-total HT</dt>
              <dd className="font-medium tabular-nums">
                {formatCurrency(totaux.sousTotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">TVA (20 %)</dt>
              <dd className="font-medium tabular-nums">
                {formatCurrency(totaux.tva)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base">
              <dt className="font-semibold">Total TTC</dt>
              <dd className="font-bold tabular-nums text-primary">
                {formatCurrency(totaux.totalTTC)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" asChild>
          <Link href={cancelHref}>Annuler</Link>
        </Button>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Sauvegarde..." : "Sauvegarder"}
        </Button>
      </div>
    </form>
  );
}
