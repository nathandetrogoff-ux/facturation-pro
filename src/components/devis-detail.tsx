import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";

import { ConvertirDevisFactureButton } from "@/components/convertir-devis-facture-button";
import { PdfDownloadButton } from "@/components/pdf-download-button";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { calculerTotalLigne } from "@/lib/devis";
import { parserDescriptionDevis } from "@/lib/devis-content";
import {
  isDevisModifiable,
  type DevisStatut,
} from "@/lib/devis-statuts";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const statutVariant: Record<string, "blue" | "green" | "orange" | "red"> = {
  Envoyé: "blue",
  Accepté: "green",
  "En attente": "orange",
  Refusé: "red",
  Facturé: "blue",
};

interface DevisDetailProps {
  devis: {
    id: string;
    numero: string;
    statut: string;
    date: Date;
    montant: number;
    description: string | null;
    client: { nom: string };
  };
}

export function DevisDetail({ devis }: DevisDetailProps) {
  const { lignes, totaux } = parserDescriptionDevis(
    devis.description,
    devis.montant,
  );

  const statut = devis.statut as DevisStatut;
  const modifiable = isDevisModifiable(statut);
  const peutConvertir = statut === "Accepté";

  return (
    <div className="space-y-8">
      <PageHeader
        title={devis.numero}
        description={`Devis pour ${devis.client.nom}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="lg" asChild>
            <Link href="/devis">
              <ArrowLeft className="size-4" />
              Retour
            </Link>
          </Button>
          <PdfDownloadButton
            apiUrl={`/api/devis/${devis.id}/pdf`}
            fileName={`${devis.numero}.pdf`}
            variant="button"
          />
          {peutConvertir ? (
            <ConvertirDevisFactureButton devisId={devis.id} />
          ) : null}
          {modifiable ? (
            <Button size="lg" asChild>
              <Link href={`/devis/${devis.id}/modifier`}>
                <Pencil className="size-4" />
                Modifier
              </Link>
            </Button>
          ) : null}
        </div>
      </PageHeader>

      {!modifiable ? (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          Ce devis a été facturé et ne peut plus être modifié.
        </div>
      ) : null}

      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-card">
        <h2 className="mb-5 text-base font-semibold text-foreground">
          Informations générales
        </h2>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Client
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {devis.client.nom}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Date
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {formatDate(devis.date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Statut
            </dt>
            <dd className="mt-1">
              <StatusBadge
                label={statut}
                variant={statutVariant[statut] ?? "blue"}
              />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Montant TTC
            </dt>
            <dd className="mt-1 text-sm font-bold tabular-nums text-primary">
              {formatCurrency(devis.montant)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-border/80 bg-card shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">
            Lignes du devis
          </h2>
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
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne, index) => (
                <tr
                  key={ligne.id}
                  className={cn(
                    "border-b border-border/60",
                    index % 2 === 1 && "bg-muted/20",
                  )}
                >
                  <td className="px-4 py-3 text-foreground">
                    {ligne.description || "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {ligne.quantite}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {formatCurrency(ligne.prixUnitaire)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-foreground">
                    {formatCurrency(calculerTotalLigne(ligne))}
                  </td>
                </tr>
              ))}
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
    </div>
  );
}
