import { jsPDF } from "jspdf";

import { formatPdfAmount } from "@/lib/comptabilite-livre-recettes-pdf";

function normalizePdfText(text: string) {
  return text.replace(/\u202f/g, " ").replace(/\u00a0/g, " ");
}

export function generateRecapTvaPdf(options: {
  periodeLabel: string;
  tvaCollectee: number;
  tvaDeductible: number;
  tvaAReverser: number;
  caHT: number;
  nombreFactures: number;
  nombreDepenses: number;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Récapitulatif TVA", 14, y);

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Période : ${normalizePdfText(options.periodeLabel)}`, 14, y);

  y += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Synthèse", 14, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const lines = [
    `Chiffre d'affaires HT : ${formatPdfAmount(options.caHT)}`,
    `TVA collectée : ${formatPdfAmount(options.tvaCollectee)}`,
    `TVA déductible : ${formatPdfAmount(options.tvaDeductible)}`,
    `TVA à reverser : ${formatPdfAmount(options.tvaAReverser)}`,
    `Factures incluses : ${options.nombreFactures}`,
    `Dépenses incluses : ${options.nombreDepenses}`,
  ];

  for (const line of lines) {
    doc.text(line, 14, y);
    y += 7;
  }

  const generatedAt = normalizePdfText(new Date().toLocaleString("fr-FR"));
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Généré le ${generatedAt} — FacturaPro`, 14, 280);

  return doc;
}
