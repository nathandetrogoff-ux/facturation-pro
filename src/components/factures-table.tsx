"use client";

import { useMemo } from "react";
import Link from "next/link";

import { useDashboardSearch } from "@/components/dashboard-search-context";
import { EnvoyerRelanceButton } from "@/components/envoyer-relance-button";
import { matchesSearch } from "@/lib/search";
import { Eye, Pencil } from "lucide-react";

import { FactureRowActions } from "@/components/facture-row-actions";
import { PdfDownloadButton } from "@/components/pdf-download-button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  getFactureStatutAffiche,
  getFactureStatutVariant,
} from "@/lib/facture-retard";
import type { FactureStatut } from "@/lib/facture-statuts";
import { cn } from "@/lib/utils";

export type { FactureStatut };

export interface Facture {
  id: string;
  numero: string;
  client: string;
  date: string;
  echeance: string;
  montant: string;
  statut: FactureStatut;
  enRetard: boolean;
}

interface FacturesTableProps {
  factures: Facture[];
}

export function FacturesTable({ factures }: FacturesTableProps) {
  const { query } = useDashboardSearch();

  const filteredFactures = useMemo(() => {
    if (!query.trim()) return factures;
    return factures.filter((item) =>
      matchesSearch(
        query,
        item.numero,
        item.client,
        item.statut,
        getFactureStatutAffiche(item.statut, item.enRetard),
      ),
    );
  }, [factures, query]);

  if (factures.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
        Aucune facture pour le moment.
      </div>
    );
  }

  if (filteredFactures.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
        Aucun résultat pour cette recherche.
      </div>
    );
  }

  return (
    <DataTable minWidth="1040px">
      <DataTableHead>
        <DataTableHeaderCell>Numéro</DataTableHeaderCell>
        <DataTableHeaderCell>Client</DataTableHeaderCell>
        <DataTableHeaderCell>Date</DataTableHeaderCell>
        <DataTableHeaderCell>Échéance</DataTableHeaderCell>
        <DataTableHeaderCell>Montant</DataTableHeaderCell>
        <DataTableHeaderCell>Statut</DataTableHeaderCell>
        <DataTableHeaderCell align="right">Actions</DataTableHeaderCell>
      </DataTableHead>
      <DataTableBody>
        {filteredFactures.map((item, index) => {
          const statutAffiche = getFactureStatutAffiche(
            item.statut,
            item.enRetard,
          );
          const statutVariant = getFactureStatutVariant(
            item.statut,
            item.enRetard,
          );

          return (
            <DataTableRow
              key={item.id}
              index={index}
              className={cn(
                item.enRetard &&
                  "bg-red-50/80 hover:bg-red-50 [&_td]:text-red-950/90",
              )}
            >
              <DataTableCell
                className={cn(
                  "font-medium",
                  item.enRetard ? "text-red-700" : "text-indigo-600",
                )}
              >
                <Link
                  href={`/factures/${item.id}`}
                  className="hover:underline"
                >
                  {item.numero}
                </Link>
              </DataTableCell>
              <DataTableCell className="font-medium">
                {item.client}
              </DataTableCell>
              <DataTableCell className="text-muted-foreground">
                {item.date}
              </DataTableCell>
              <DataTableCell
                className={cn(
                  item.enRetard && "font-semibold text-red-700",
                )}
              >
                {item.echeance}
              </DataTableCell>
              <DataTableCell className="font-semibold tabular-nums">
                {item.montant}
              </DataTableCell>
              <DataTableCell>
                <StatusBadge label={statutAffiche} variant={statutVariant} />
              </DataTableCell>
              <DataTableCell className="whitespace-nowrap">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    asChild
                  >
                    <Link
                      href={`/factures/${item.id}`}
                      aria-label="Voir la facture"
                    >
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                  <PdfDownloadButton
                    apiUrl={`/api/factures/${item.id}/pdf`}
                    fileName={`${item.numero}.pdf`}
                  />
                  {item.enRetard ? (
                    <EnvoyerRelanceButton
                      factureId={item.id}
                      variant="compact"
                    />
                  ) : null}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    asChild
                  >
                    <Link
                      href={`/factures/${item.id}/modifier`}
                      aria-label="Modifier la facture"
                    >
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <FactureRowActions
                    factureId={item.id}
                    statut={item.statut}
                  />
                </div>
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}
