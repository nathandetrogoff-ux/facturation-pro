/**
 * Génération FEC — version JavaScript (spec produit).
 * L'application importe `@/utils/generateFEC` (résolu vers generateFEC.ts).
 */

function round2(value) {
  return Math.round(value * 100) / 100;
}

function factureMontantHT(montantTTC) {
  if (!Number.isFinite(montantTTC)) return 0;
  return round2(montantTTC / 1.2);
}

function factureMontantTVA(montantTTC) {
  if (!Number.isFinite(montantTTC)) return 0;
  return round2(montantTTC - factureMontantHT(montantTTC));
}

export const FEC_HEADER =
  "JournalCode|JournalLib|EcritureNum|EcritureDate|CompteNum|CompteLib|CompteAux|CompteAuxLib|Debit|Credit|EcritureLib|EcritureDate|PieceRef|PieceDate|BaseDevise|Devise";

const PLAN_COMPTABLE = {
  "411000": "Clients",
  "401000": "Fournisseurs",
  "701000": "Ventes services",
  "706000": "Ventes marchandises",
  "606000": "Fournitures / consommables",
  "445710": "TVA collectée",
  "445660": "TVA déductible",
};

function formatFecAmount(amount) {
  if (!Number.isFinite(amount) || amount < 0) return "";
  return amount.toFixed(2);
}

function toFecDate(dateStr) {
  const normalized = dateStr.includes("T") ? dateStr.slice(0, 10) : dateStr;
  return normalized.replace(/-/g, "");
}

function sanitizeField(value) {
  return String(value).replace(/\|/g, " ").replace(/\r?\n/g, " ").trim();
}

function isValidAmountPair(debit, credit) {
  const d = Number.isFinite(debit) ? debit : 0;
  const c = Number.isFinite(credit) ? credit : 0;
  return d > 0 || c > 0;
}

function buildFecRow(row) {
  if (!isValidAmountPair(row.debit, row.credit)) return null;
  const compteLib = PLAN_COMPTABLE[row.compteNum] ?? row.compteNum;
  return [
    row.journalCode,
    row.journalLib,
    String(row.ecritureNum),
    row.ecritureDate,
    row.compteNum,
    compteLib,
    sanitizeField(row.compteAux ?? ""),
    sanitizeField(row.compteAuxLib ?? ""),
    row.debit > 0 ? formatFecAmount(row.debit) : "",
    row.credit > 0 ? formatFecAmount(row.credit) : "",
    sanitizeField(row.ecritureLib),
    row.ecritureDate,
    row.pieceRef,
    row.pieceDate,
    "",
    "EUR",
  ].join("|");
}

/**
 * @param {Array<{numero:string,date:string,client:string,montantTTC:number,montantHT?:number,montantTVA?:number}>} invoices
 * @param {Array<{date:string,description:string,fournisseur:string,montantHT:number,montantTVA:number,montantTTC:number}>} expenses
 * @param {string} dateStart
 * @param {string} dateEnd
 * @param {{nom:string,siret?:string}} userInfo
 * @returns {{content:string,ecritureCount:number,dataLineCount:number,warnings:string[]}}
 */
export function generateFEC(
  invoices,
  expenses,
  dateStart,
  dateEnd,
  userInfo,
) {
  const warnings = [];
  const dataLines = [];
  let ecritureNum = 0;

  const siretNote = userInfo?.siret?.trim()
    ? ` SIRET ${sanitizeField(userInfo.siret)}`
    : "";
  void dateStart;
  void dateEnd;
  void userInfo?.nom;

  for (const invoice of invoices) {
    const ttc = round2(invoice.montantTTC);
    if (ttc <= 0) {
      warnings.push(`Facture ${invoice.numero} ignorée : montant TTC invalide.`);
      continue;
    }
    const ht = round2(invoice.montantHT ?? factureMontantHT(ttc));
    const tva = round2(invoice.montantTVA ?? factureMontantTVA(ttc));
    const fecDate = toFecDate(invoice.date);
    ecritureNum += 1;
    const lib = `Facture ${invoice.numero} - ${invoice.client}${siretNote}`;
    const rows = [
      {
        journalCode: "VE",
        journalLib: "Ventes",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "411000",
        compteAuxLib: sanitizeField(invoice.client),
        debit: ttc,
        credit: 0,
        ecritureLib: lib,
        pieceRef: invoice.numero,
        pieceDate: fecDate,
      },
      {
        journalCode: "VE",
        journalLib: "Ventes",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "701000",
        debit: 0,
        credit: ht,
        ecritureLib: lib,
        pieceRef: invoice.numero,
        pieceDate: fecDate,
      },
      {
        journalCode: "VE",
        journalLib: "Ventes",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "445710",
        debit: 0,
        credit: tva,
        ecritureLib: lib,
        pieceRef: invoice.numero,
        pieceDate: fecDate,
      },
    ];
    for (const row of rows) {
      const line = buildFecRow(row);
      if (line) dataLines.push(line);
      else warnings.push(`Facture ${invoice.numero} : ligne invalide.`);
    }
  }

  for (const expense of expenses) {
    const ttc = round2(expense.montantTTC);
    if (ttc <= 0) {
      warnings.push(
        `Dépense « ${expense.description} » ignorée : montant TTC invalide.`,
      );
      continue;
    }
    const ht = round2(expense.montantHT);
    const tva = round2(expense.montantTVA);
    const fecDate = toFecDate(expense.date);
    ecritureNum += 1;
    const lib = `Dépense ${expense.description} - ${expense.fournisseur}${siretNote}`;
    const pieceRef = `DEP-${fecDate}-${ecritureNum}`;
    const rows = [
      {
        journalCode: "AC",
        journalLib: "Achats",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "606000",
        debit: ht,
        credit: 0,
        ecritureLib: lib,
        pieceRef,
        pieceDate: fecDate,
      },
      {
        journalCode: "AC",
        journalLib: "Achats",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "445660",
        debit: 0,
        credit: tva,
        ecritureLib: lib,
        pieceRef,
        pieceDate: fecDate,
      },
      {
        journalCode: "AC",
        journalLib: "Achats",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "401000",
        compteAuxLib: sanitizeField(expense.fournisseur),
        debit: 0,
        credit: ttc,
        ecritureLib: lib,
        pieceRef,
        pieceDate: fecDate,
      },
    ];
    for (const row of rows) {
      const line = buildFecRow(row);
      if (line) dataLines.push(line);
      else warnings.push(`Dépense « ${expense.description} » : ligne invalide.`);
    }
  }

  if (warnings.length > 0 && typeof console !== "undefined") {
    warnings.forEach((w) => console.warn(`[FEC] ${w}`));
  }

  return {
    content: [FEC_HEADER, ...dataLines].join("\n"),
    ecritureCount: ecritureNum,
    dataLineCount: dataLines.length,
    warnings,
  };
}

export function getFecPreviewContent(content, previewDataLines = 5) {
  const lines = content.split("\n").filter((line) => line.length > 0);
  const header = lines[0] ?? FEC_HEADER;
  const data = lines.slice(1);
  return {
    preview: [header, ...data.slice(0, previewDataLines)].join("\n"),
    totalDataLines: data.length,
    ecritureCountEstimate: Math.ceil(data.length / 3),
  };
}
