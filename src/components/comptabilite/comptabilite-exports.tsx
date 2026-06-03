"use client";

import { FileDown, FileSpreadsheet, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Depense } from "@/lib/depenses";
import {
  buildDepensesCsv,
  buildFacturesCsv,
  downloadBlobFile,
  downloadTextFile,
  filterDepensesByPeriode,
  filterFacturesByPeriode,
  formatPeriodeLabel,
  getPeriodeExportSlug,
} from "@/lib/comptabilite-export";
import type { PeriodeBounds, PeriodeSelection } from "@/lib/comptabilite-periode";
import { generateLivreRecettesPdf } from "@/lib/comptabilite-livre-recettes-pdf";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";

interface ComptabiliteExportsProps {
  factures: ComptabiliteFactureRow[];
  depenses: Depense[];
  periode: PeriodeSelection;
  bounds: PeriodeBounds | null;
}

export function ComptabiliteExports({
  factures,
  depenses,
  periode,
  bounds,
}: ComptabiliteExportsProps) {
  const periodeSlug = getPeriodeExportSlug(periode, bounds);
  const periodeLabel = formatPeriodeLabel(periode, bounds);

  function handleExportFacturesCsv() {
    const filtered = filterFacturesByPeriode(factures, bounds);
    const csv = buildFacturesCsv(filtered);
    downloadTextFile(csv, `factures-${periodeSlug}.csv`, "text/csv");
  }

  function handleExportDepensesCsv() {
    const filtered = filterDepensesByPeriode(depenses, bounds);
    const csv = buildDepensesCsv(filtered);
    downloadTextFile(csv, `depenses-${periodeSlug}.csv`, "text/csv");
  }

  function handleExportLivreRecettesPdf() {
    const filtered = filterFacturesByPeriode(factures, bounds);
    const doc = generateLivreRecettesPdf({
      periodeLabel,
      factures: filtered,
    });
    const blob = doc.output("blob");
    downloadBlobFile(blob, `livre-recettes-${periodeSlug}.pdf`);
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Exports comptables
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Période active : {periodeLabel}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-border/80 bg-card p-5 shadow-card">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="gap-2"
          onClick={handleExportFacturesCsv}
        >
          <FileSpreadsheet className="size-4" />
          Export CSV Factures
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="gap-2"
          onClick={handleExportDepensesCsv}
        >
          <FileDown className="size-4" />
          Export CSV Dépenses
        </Button>
        <Button
          type="button"
          size="lg"
          className="gap-2"
          onClick={handleExportLivreRecettesPdf}
        >
          <FileText className="size-4" />
          Export PDF Livre de recettes
        </Button>
      </div>
    </section>
  );
}
