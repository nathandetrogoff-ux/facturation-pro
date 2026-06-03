"use client";

import { useMemo } from "react";
import Link from "next/link";

import { useDashboardSearch } from "@/components/dashboard-search-context";
import { matchesSearch } from "@/lib/search";
import { Eye, Pencil } from "lucide-react";

import { DevisRowActions } from "@/components/devis-row-actions";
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
import { isDevisModifiable, type DevisStatut } from "@/lib/devis-statuts";

export type { DevisStatut };

export interface Devis {
  id: string;
  numero: string;
  client: string;
  date: string;
  montant: string;
  statut: DevisStatut;
}

const statutVariant: Record<
  string,
  "blue" | "green" | "orange" | "red"
> = {
  Envoyé: "blue",
  Accepté: "green",
  "En attente": "orange",
  Refusé: "red",
  Facturé: "blue",
};

function getDevisStatutVariant(statut: string) {
  return statutVariant[statut] ?? "blue";
}

interface DevisTableProps {
  devis: Devis[];
}

export function DevisTable({ devis }: DevisTableProps) {
  const { query } = useDashboardSearch();

  const filteredDevis = useMemo(() => {
    if (!query.trim()) return devis;
    return devis.filter((item) =>
      matchesSearch(query, item.numero, item.client, item.statut),
    );
  }, [devis, query]);

  if (devis.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
        Aucun devis pour le moment.
      </div>
    );
  }

  if (filteredDevis.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
        Aucun résultat pour cette recherche.
      </div>
    );
  }

  return (
    <DataTable minWidth="860px">
      <DataTableHead>
        <DataTableHeaderCell>Numéro</DataTableHeaderCell>
        <DataTableHeaderCell>Client</DataTableHeaderCell>
        <DataTableHeaderCell>Date</DataTableHeaderCell>
        <DataTableHeaderCell>Montant</DataTableHeaderCell>
        <DataTableHeaderCell>Statut</DataTableHeaderCell>
        <DataTableHeaderCell align="right">Actions</DataTableHeaderCell>
      </DataTableHead>
      <DataTableBody>
        {filteredDevis.map((item, index) => (
          <DataTableRow key={item.id} index={index}>
            <DataTableCell className="font-medium text-indigo-600">
              <Link
                href={`/devis/${item.id}`}
                className="hover:underline"
              >
                {item.numero}
              </Link>
            </DataTableCell>
            <DataTableCell className="font-medium text-foreground">
              {item.client}
            </DataTableCell>
            <DataTableCell className="text-muted-foreground">
              {item.date}
            </DataTableCell>
            <DataTableCell className="font-semibold tabular-nums text-foreground">
              {item.montant}
            </DataTableCell>
            <DataTableCell>
              <StatusBadge
                label={item.statut}
                variant={getDevisStatutVariant(item.statut)}
              />
            </DataTableCell>
            <DataTableCell className="whitespace-nowrap">
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0"
                  asChild
                >
                  <Link href={`/devis/${item.id}`} aria-label="Voir le devis">
                    <Eye className="size-4" />
                  </Link>
                </Button>
                <PdfDownloadButton
                  apiUrl={`/api/devis/${item.id}/pdf`}
                  fileName={`${item.numero}.pdf`}
                />
                {isDevisModifiable(item.statut) ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    asChild
                  >
                    <Link
                      href={`/devis/${item.id}/modifier`}
                      aria-label="Modifier le devis"
                    >
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                ) : null}
                <DevisRowActions devisId={item.id} statut={item.statut} />
              </div>
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}
