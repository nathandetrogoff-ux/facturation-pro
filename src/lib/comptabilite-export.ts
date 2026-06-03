import { calculerMontantTVA, type Depense } from "@/lib/depenses";
import {
  factureMontantHT,
  factureMontantTVA,
  isDateInPeriode,
  PERIODE_PRESETS,
  type PeriodeBounds,
  type PeriodeSelection,
} from "@/lib/comptabilite-periode";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function formatAmountForCsv(amount: number) {
  return amount.toFixed(2).replace(".", ",");
}

function buildCsvRow(cells: (string | number)[]) {
  return cells.map(escapeCsvCell).join(";");
}

export function getPeriodeExportSlug(
  selection: PeriodeSelection,
  bounds: PeriodeBounds | null,
  referenceDate = new Date(),
): string {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();

  switch (selection.preset) {
    case "tout":
      return "tout";
    case "mois-cours":
      return `${year}-${String(month + 1).padStart(2, "0")}`;
    case "mois-precedent": {
      const prev = new Date(year, month - 1, 1);
      return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
    }
    case "trimestre-cours": {
      const quarter = Math.floor(month / 3) + 1;
      return `${year}-T${quarter}`;
    }
    case "annee-cours":
      return `${year}`;
    case "annee-precedente":
      return `${year - 1}`;
    case "personnalisee": {
      if (bounds) {
        const start = bounds.start.toISOString().slice(0, 10);
        const end = bounds.end.toISOString().slice(0, 10);
        return `${start}_${end}`;
      }
      return "periode";
    }
    default:
      return `${year}`;
  }
}

export function formatPeriodeLabel(
  selection: PeriodeSelection,
  bounds: PeriodeBounds | null,
): string {
  if (selection.preset === "personnalisee" && bounds) {
    const debut = bounds.start.toLocaleDateString("fr-FR");
    const fin = bounds.end.toLocaleDateString("fr-FR");
    return `${debut} – ${fin}`;
  }

  const preset = PERIODE_PRESETS.find((item) => item.value === selection.preset);
  return preset?.label ?? "Période";
}

export function filterFacturesByPeriode(
  factures: ComptabiliteFactureRow[],
  bounds: PeriodeBounds | null,
) {
  return factures.filter((facture) => isDateInPeriode(facture.date, bounds));
}

export function filterDepensesByPeriode(
  depenses: Depense[],
  bounds: PeriodeBounds | null,
) {
  return depenses.filter((depense) => isDateInPeriode(depense.date, bounds));
}

export function buildFacturesCsv(factures: ComptabiliteFactureRow[]): string {
  const header = buildCsvRow([
    "Date",
    "Numéro",
    "Client",
    "HT",
    "TVA",
    "TTC",
    "Statut",
  ]);

  const rows = factures.map((facture) => {
    const ht = factureMontantHT(facture.montant);
    const tva = factureMontantTVA(facture.montant);
    return buildCsvRow([
      facture.date,
      facture.numero,
      facture.client,
      formatAmountForCsv(ht),
      formatAmountForCsv(tva),
      formatAmountForCsv(facture.montant),
      facture.statut,
    ]);
  });

  return [header, ...rows].join("\n");
}

export function buildDepensesCsv(depenses: Depense[]): string {
  const header = buildCsvRow([
    "Date",
    "Description",
    "Catégorie",
    "Fournisseur",
    "HT",
    "TVA",
    "TTC",
  ]);

  const rows = depenses.map((depense) => {
    const tva = calculerMontantTVA(depense.montantHT, depense.tauxTva);
    return buildCsvRow([
      depense.date,
      depense.description,
      depense.categorie,
      depense.fournisseur,
      formatAmountForCsv(depense.montantHT),
      formatAmountForCsv(tva),
      formatAmountForCsv(depense.montantTTC),
    ]);
  });

  return [header, ...rows].join("\n");
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string,
) {
  const blob = new Blob(["\uFEFF" + content], {
    type: `${mimeType};charset=utf-8`,
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadBlobFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
