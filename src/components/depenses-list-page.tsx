"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import {
  DEPENSE_CATEGORIES,
  calculerMontantTVA,
  getMoisFromDate,
  type Depense,
  type DepenseCategorie,
} from "@/lib/depenses";
import { supprimerDepense } from "@/lib/depenses-storage";
import { formatCurrency, formatDate } from "@/lib/format";
import { useDepenses } from "@/hooks/use-depenses";
import { cn } from "@/lib/utils";

const MOIS_TOUT = "tous";
const CATEGORIE_TOUT = "toutes";

function formatMoisLabel(mois: string) {
  const [year, month] = mois.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export function DepensesListPage() {
  const { depenses, refresh } = useDepenses();
  const [filtreMois, setFiltreMois] = useState(MOIS_TOUT);
  const [filtreCategorie, setFiltreCategorie] = useState(CATEGORIE_TOUT);
  const [depenseToDelete, setDepenseToDelete] = useState<Depense | null>(null);

  const moisDisponibles = useMemo(() => {
    const set = new Set(depenses.map((d) => getMoisFromDate(d.date)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [depenses]);

  const depensesFiltrees = useMemo(() => {
    return depenses.filter((d) => {
      if (filtreMois !== MOIS_TOUT && getMoisFromDate(d.date) !== filtreMois) {
        return false;
      }
      if (
        filtreCategorie !== CATEGORIE_TOUT &&
        d.categorie !== filtreCategorie
      ) {
        return false;
      }
      return true;
    });
  }, [depenses, filtreMois, filtreCategorie]);

  const totaux = useMemo(() => {
    return depensesFiltrees.reduce(
      (acc, d) => {
        const tva = calculerMontantTVA(d.montantHT, d.tauxTva);
        acc.ht += d.montantHT;
        acc.tva += tva;
        acc.ttc += d.montantTTC;
        return acc;
      },
      { ht: 0, tva: 0, ttc: 0 },
    );
  }, [depensesFiltrees]);

  function handleConfirmDelete() {
    if (!depenseToDelete) return;

    if (supprimerDepense(depenseToDelete.id)) {
      refresh();
      setDepenseToDelete(null);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dépenses"
        description={`${depenses.length} dépense${depenses.length > 1 ? "s" : ""} enregistrée${depenses.length > 1 ? "s" : ""}.`}
      >
        <Button size="lg" className="gap-2" asChild>
          <Link href="/depenses/nouveau">
            <Plus className="size-4" />
            Ajouter une dépense
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border/80 bg-card p-4 shadow-card">
        <div className="min-w-[200px] flex-1">
          <label
            htmlFor="filtre-mois"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            Mois
          </label>
          <select
            id="filtre-mois"
            value={filtreMois}
            onChange={(e) => setFiltreMois(e.target.value)}
            className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value={MOIS_TOUT}>Tous les mois</option>
            {moisDisponibles.map((mois) => (
              <option key={mois} value={mois}>
                {formatMoisLabel(mois)}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[200px] flex-1">
          <label
            htmlFor="filtre-categorie"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            Catégorie
          </label>
          <select
            id="filtre-categorie"
            value={filtreCategorie}
            onChange={(e) =>
              setFiltreCategorie(e.target.value as DepenseCategorie | "toutes")
            }
            className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value={CATEGORIE_TOUT}>Toutes les catégories</option>
            {DEPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {depenses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
          Aucune dépense. Cliquez sur « Ajouter une dépense » pour commencer.
        </div>
      ) : depensesFiltrees.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
          Aucune dépense ne correspond aux filtres sélectionnés.
        </div>
      ) : (
        <>
          <DataTable minWidth="960px">
            <DataTableHead>
              <DataTableHeaderCell>Date</DataTableHeaderCell>
              <DataTableHeaderCell>Description</DataTableHeaderCell>
              <DataTableHeaderCell>Catégorie</DataTableHeaderCell>
              <DataTableHeaderCell>Fournisseur</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Montant HT</DataTableHeaderCell>
              <DataTableHeaderCell align="right">TVA</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Montant TTC</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Actions</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {depensesFiltrees.map((depense, index) => (
                <DataTableRow key={depense.id} index={index}>
                  <DataTableCell className="text-muted-foreground">
                    {formatDate(new Date(depense.date))}
                  </DataTableCell>
                  <DataTableCell className="font-medium text-foreground">
                    {depense.description || "—"}
                  </DataTableCell>
                  <DataTableCell>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                      {depense.categorie}
                    </span>
                  </DataTableCell>
                  <DataTableCell className="text-muted-foreground">
                    {depense.fournisseur || "—"}
                  </DataTableCell>
                  <DataTableCell className="text-right tabular-nums">
                    {formatCurrency(depense.montantHT)}
                  </DataTableCell>
                  <DataTableCell className="text-right tabular-nums text-muted-foreground">
                    {formatCurrency(
                      calculerMontantTVA(depense.montantHT, depense.tauxTva),
                    )}
                    <span className="ml-1 text-xs">({depense.tauxTva} %)</span>
                  </DataTableCell>
                  <DataTableCell className="text-right font-semibold tabular-nums text-foreground">
                    {formatCurrency(depense.montantTTC)}
                  </DataTableCell>
                  <DataTableCell className="whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        asChild
                      >
                        <Link
                          href={`/depenses/${depense.id}/modifier`}
                          aria-label="Modifier la dépense"
                        >
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Supprimer la dépense"
                        onClick={() => setDepenseToDelete(depense)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>

          <div className="flex flex-wrap items-stretch justify-end gap-4 rounded-xl border border-border/80 bg-card p-5 shadow-card">
            <div className="min-w-[140px] rounded-lg bg-muted/30 px-4 py-3 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total HT
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(totaux.ht)}
              </p>
            </div>
            <div className="min-w-[140px] rounded-lg bg-muted/30 px-4 py-3 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total TVA
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(totaux.tva)}
              </p>
            </div>
            <div
              className={cn(
                "min-w-[160px] rounded-lg px-4 py-3 text-right",
                "bg-indigo-50 ring-1 ring-indigo-200/60",
              )}
            >
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-700/80">
                Total TTC
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-indigo-700">
                {formatCurrency(totaux.ttc)}
              </p>
            </div>
          </div>
        </>
      )}

      <ConfirmDeleteModal
        open={depenseToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setDepenseToDelete(null);
        }}
        title="Supprimer cette dépense ?"
        message={
          depenseToDelete
            ? `Cette action est irréversible. Voulez-vous vraiment supprimer la dépense « ${depenseToDelete.description || "sans description"} » de ${formatCurrency(depenseToDelete.montantTTC)} ?`
            : ""
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
