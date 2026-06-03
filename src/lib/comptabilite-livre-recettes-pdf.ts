import { jsPDF } from "jspdf";

import { isFactureEmise, type ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import {
  factureMontantHT,
  factureMontantTVA,
  roundMontant,
} from "@/lib/comptabilite-periode";

const MARGIN_MM = 14;
const LINE_HEIGHT_MM = 6;
const FONT_SIZE_BODY = 10;
const FONT_SIZE_TABLE = 9;

/** Helvetica (jsPDF) n'affiche pas bien les espaces insécables fr-FR. */
function normalizePdfText(text: string) {
  return text.replace(/\u202f/g, " ").replace(/\u00a0/g, " ");
}

export function formatPdfAmount(amount: number) {
  const formatted = amount.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${normalizePdfText(formatted)} €`;
}

function formatPdfDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  return normalizePdfText(
    new Date(year, month - 1, day).toLocaleDateString("fr-FR"),
  );
}

type TableColumn = {
  header: string;
  x: number;
  width: number;
  align: "left" | "right";
};

/** Positions fixes (mm) — colonnes espacées, sans chevauchement. */
const TABLE_COLUMNS: TableColumn[] = [
  { header: "Date", x: 14, width: 22, align: "left" },
  { header: "N°", x: 38, width: 26, align: "left" },
  { header: "Client", x: 66, width: 58, align: "left" },
  { header: "HT", x: 148, width: 22, align: "right" },
  { header: "TVA", x: 172, width: 22, align: "right" },
  { header: "TTC", x: 196, width: 22, align: "right" },
  { header: "Statut", x: 220, width: 24, align: "left" },
];

function truncateToWidth(doc: jsPDF, text: string, maxWidthMm: number) {
  const value = normalizePdfText(text);
  if (doc.getTextWidth(value) <= maxWidthMm) return value;
  let result = value;
  while (result.length > 1 && doc.getTextWidth(`${result}…`) > maxWidthMm) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function drawTextAt(
  doc: jsPDF,
  text: string,
  column: TableColumn,
  y: number,
  options?: { truncate?: boolean },
) {
  const value = normalizePdfText(text);
  const content = options?.truncate
    ? truncateToWidth(doc, value, column.width)
    : value;
  const x = column.align === "right" ? column.x + column.width : column.x;
  doc.text(content, x, y, { align: column.align });
}

function drawTableRow(
  doc: jsPDF,
  cells: string[],
  y: number,
  options?: { bold?: boolean; truncateClient?: boolean },
) {
  if (options?.bold) {
    doc.setFont("helvetica", "bold");
  } else {
    doc.setFont("helvetica", "normal");
  }

  cells.forEach((cell, index) => {
    const column = TABLE_COLUMNS[index];
    drawTextAt(doc, cell, column, y, {
      truncate: options?.truncateClient && column.header === "Client",
    });
  });
}

export function generateLivreRecettesPdf(options: {
  periodeLabel: string;
  factures: ComptabiliteFactureRow[];
}) {
  const { periodeLabel, factures } = options;
  const facturesEmises = factures.filter((facture) =>
    isFactureEmise(facture.statut),
  );

  const totalHT = roundMontant(
    facturesEmises.reduce(
      (sum, facture) => sum + factureMontantHT(facture.montant),
      0,
    ),
  );
  const totalTVA = roundMontant(
    facturesEmises.reduce(
      (sum, facture) => sum + factureMontantTVA(facture.montant),
      0,
    ),
  );
  const totalTTC = roundMontant(
    facturesEmises.reduce((sum, facture) => sum + facture.montant, 0),
  );

  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageBreakY = pageHeight - 18;
  let y = 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Livre de recettes", MARGIN_MM, y);

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Période : ${normalizePdfText(periodeLabel)}`, MARGIN_MM, y);

  y += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Récapitulatif", MARGIN_MM, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FONT_SIZE_BODY);
  const recapLines = [
    `CA HT total : ${formatPdfAmount(totalHT)}`,
    `TVA collectée : ${formatPdfAmount(totalTVA)}`,
    `CA TTC total : ${formatPdfAmount(totalTTC)}`,
    `Nombre de factures : ${facturesEmises.length}`,
  ];
  for (const line of recapLines) {
    doc.text(line, MARGIN_MM, y);
    y += LINE_HEIGHT_MM;
  }

  y += 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Liste des factures", MARGIN_MM, y);
  y += 8;

  doc.setFontSize(FONT_SIZE_TABLE);
  drawTableRow(
    doc,
    TABLE_COLUMNS.map((col) => col.header),
    y,
    { bold: true },
  );
  y += 4;
  doc.setDrawColor(180, 180, 180);
  doc.line(MARGIN_MM, y, pageWidth - MARGIN_MM, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  const sorted = [...facturesEmises].sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.text("Aucune facture sur cette période.", MARGIN_MM, y);
  } else {
    for (const facture of sorted) {
      if (y > pageBreakY) {
        doc.addPage();
        y = 20;
        doc.setFontSize(FONT_SIZE_TABLE);
        drawTableRow(
          doc,
          TABLE_COLUMNS.map((col) => col.header),
          y,
          { bold: true },
        );
        y += 4;
        doc.line(MARGIN_MM, y, pageWidth - MARGIN_MM, y);
        y += 5;
        doc.setFont("helvetica", "normal");
      }

      const ht = factureMontantHT(facture.montant);
      const tva = factureMontantTVA(facture.montant);
      drawTableRow(
        doc,
        [
          formatPdfDate(facture.date),
          facture.numero,
          facture.client,
          formatPdfAmount(ht),
          formatPdfAmount(tva),
          formatPdfAmount(facture.montant),
          facture.statut,
        ],
        y,
        { truncateClient: true },
      );
      y += LINE_HEIGHT_MM;
    }
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(
    `Généré le ${normalizePdfText(new Date().toLocaleString("fr-FR"))} — FacturaPro`,
    MARGIN_MM,
    pageHeight - 8,
  );

  return doc;
}
