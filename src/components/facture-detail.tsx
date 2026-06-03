import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";

import { EnvoyerRelanceButton } from "@/components/envoyer-relance-button";
import { PdfDownloadButton } from "@/components/pdf-download-button";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { calculerTotalLigne } from "@/lib/devis";
import { parserDescriptionDevis } from "@/lib/devis-content";
import {
  getFactureStatutAffiche,
  getFactureStatutVariant,
  isFactureEnRetard,
} from "@/lib/facture-retard";
import type { FactureStatut } from "@/lib/facture-statuts";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface FactureDetailProps {
  facture: {
    id: string;
    numero: string;
    statut: string;
    date: Date;
    dateEcheance: Date;
    montant: number;
    description: string | null;
    derniereRelance: Date | null;
    client: { nom: string; email: string };
  };
}

export function FactureDetail({ facture }: FactureDetailProps) {
  const { lignes, totaux } = parserDescriptionDevis(
    facture.description,
    facture.montant,
  );

  const statut = facture.statut as FactureStatut;
  const enRetard = isFactureEnRetard(facture.dateEcheance, statut);
  const statutAffiche = getFactureStatutAffiche(statut, enRetard);
  const statutVariant = getFactureStatutVariant(statut, enRetard);

  return (
    <div className="space-y-8">
      <PageHeader
        title={facture.numero}
        description={`Facture pour ${facture.client.nom}`}
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="lg" asChild>
            <Link href="/factures">
              <ArrowLeft className="size-4" />
              Retour
            </Link>
          </Button>
          <PdfDownloadButton
            apiUrl={`/api/factures/${facture.id}/pdf`}
            fileName={`${facture.numero}.pdf`}
            variant="button"
          />
          {enRetard ? <EnvoyerRelanceButton factureId={facture.id} /> : null}
          <Button size="lg" asChild>
            <Link href={`/factures/${facture.id}/modifier`}>
              <Pencil className="size-4" />
              Modifier
            </Link>
          </Button>
        </div>
      </PageHeader>

      {enRetard ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          Cette facture est en retard : l&apos;échéance du{" "}
          {formatDate(facture.dateEcheance)} est dépassée.
          {facture.derniereRelance ? (
            <>
              {" "}
              Dernière relance envoyée le{" "}
              {formatDate(facture.derniereRelance)}.
            </>
          ) : null}
        </div>
      ) : null}

      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-card">
        <h2 className="mb-5 text-base font-semibold text-foreground">
          Informations générales
        </h2>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Client
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {facture.client.nom}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Date
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {formatDate(facture.date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Date d&apos;échéance
            </dt>
            <dd
              className={cn(
                "mt-1 text-sm font-medium",
                enRetard ? "text-red-700" : "text-foreground",
              )}
            >
              {formatDate(facture.dateEcheance)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Statut
            </dt>
            <dd className="mt-1">
              <StatusBadge label={statutAffiche} variant={statutVariant} />
            </dd>
          </div>
          {facture.derniereRelance ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Dernière relance
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {formatDate(facture.derniereRelance)}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Montant TTC
            </dt>
            <dd className="mt-1 text-sm font-bold tabular-nums text-primary">
              {formatCurrency(facture.montant)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-border/80 bg-card shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">
            Lignes de la facture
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
