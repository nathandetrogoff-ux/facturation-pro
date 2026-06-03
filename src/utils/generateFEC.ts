import {
  factureMontantHT,
  factureMontantTVA,
} from "@/lib/comptabilite-periode";

export const FEC_HEADER =
  "JournalCode|JournalLib|EcritureNum|EcritureDate|CompteNum|CompteLib|CompteAux|CompteAuxLib|Debit|Credit|EcritureLib|EcritureDate|PieceRef|PieceDate|BaseDevise|Devise";

const PLAN_COMPTABLE: Record<string, string> = {
  "411000": "Clients",
  "401000": "Fournisseurs",
  "701000": "Ventes services",
  "706000": "Ventes marchandises",
  "606000": "Fournitures / consommables",
  "445710": "TVA collectée",
  "445660": "TVA déductible",
};

export interface FECUserInfo {
  nom: string;
  siret?: string;
}

export interface FECInvoice {
  numero: string;
  date: string;
  client: string;
  montantTTC: number;
  montantHT?: number;
  montantTVA?: number;
}

export interface FECExpense {
  date: string;
  description: string;
  fournisseur: string;
  montantHT: number;
  montantTVA: number;
  montantTTC: number;
}

export interface FecGenerateResult {
  content: string;
  ecritureCount: number;
  dataLineCount: number;
  warnings: string[];
}

function formatFecAmount(amount: number) {
  if (!Number.isFinite(amount) || amount < 0) return "";
  return amount.toFixed(2);
}

function toFecDate(dateStr: string) {
  const normalized = dateStr.includes("T") ? dateStr.slice(0, 10) : dateStr;
  return normalized.replace(/-/g, "");
}

function sanitizeField(value: string) {
  return value.replace(/\|/g, " ").replace(/\r?\n/g, " ").trim();
}

function isValidAmountPair(debit: number, credit: number) {
  const d = Number.isFinite(debit) ? debit : 0;
  const c = Number.isFinite(credit) ? credit : 0;
  return d > 0 || c > 0;
}

type FecRowInput = {
  journalCode: string;
  journalLib: string;
  ecritureNum: number;
  ecritureDate: string;
  compteNum: string;
  compteAux?: string;
  compteAuxLib?: string;
  debit: number;
  credit: number;
  ecritureLib: string;
  pieceRef: string;
  pieceDate: string;
};

function buildFecRow(row: FecRowInput): string | null {
  if (!isValidAmountPair(row.debit, row.credit)) {
    return null;
  }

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
 * Génère le contenu TXT du FEC (pipe-separated, FNFE-Odette simplifié).
 */
export function generateFEC(
  invoices: FECInvoice[],
  expenses: FECExpense[],
  dateStart: string,
  dateEnd: string,
  userInfo: FECUserInfo,
): FecGenerateResult {
  const warnings: string[] = [];
  const dataLines: string[] = [];
  let ecritureNum = 0;

  const issuer = sanitizeField(userInfo.nom || "FacturaPro");
  const siretNote = userInfo.siret?.trim()
    ? ` SIRET ${sanitizeField(userInfo.siret)}`
    : "";
  void dateStart;
  void dateEnd;
  void issuer;
  void siretNote;

  for (const invoice of invoices) {
    const ttc = round2(invoice.montantTTC);
    if (ttc <= 0) {
      warnings.push(
        `Facture ${invoice.numero} ignorée : montant TTC invalide.`,
      );
      continue;
    }

    const ht = round2(invoice.montantHT ?? factureMontantHT(ttc));
    const tva = round2(invoice.montantTVA ?? factureMontantTVA(ttc));
    const fecDate = toFecDate(invoice.date);
    ecritureNum += 1;

    const lib = `Facture ${invoice.numero} - ${invoice.client}${siretNote}`;
    const pieceRef = invoice.numero;
    const auxLib = sanitizeField(invoice.client);

    const rows: FecRowInput[] = [
      {
        journalCode: "VE",
        journalLib: "Ventes",
        ecritureNum,
        ecritureDate: fecDate,
        compteNum: "411000",
        compteAux: "",
        compteAuxLib: auxLib,
        debit: ttc,
        credit: 0,
        ecritureLib: lib,
        pieceRef,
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
        pieceRef,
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
        pieceRef,
        pieceDate: fecDate,
      },
    ];

    for (const row of rows) {
      const line = buildFecRow(row);
      if (line) {
        dataLines.push(line);
      } else {
        warnings.push(
          `Facture ${invoice.numero} : ligne invalide (débit/crédit).`,
        );
      }
    }
  }

  for (const expense of expenses) {
    const ttc = round2(expense.montantTTC);
    const ht = round2(expense.montantHT);
    const tva = round2(expense.montantTVA);

    if (ttc <= 0) {
      warnings.push(
        `Dépense « ${expense.description} » ignorée : montant TTC invalide.`,
      );
      continue;
    }

    const fecDate = toFecDate(expense.date);
    ecritureNum += 1;
    const lib = `Dépense ${expense.description} - ${expense.fournisseur}${siretNote}`;
    const pieceRef = `DEP-${fecDate}-${ecritureNum}`;

    const rows: FecRowInput[] = [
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
      if (line) {
        dataLines.push(line);
      } else {
        warnings.push(
          `Dépense « ${expense.description} » : ligne invalide (débit/crédit).`,
        );
      }
    }
  }

  if (warnings.length > 0 && typeof console !== "undefined") {
    for (const warning of warnings) {
      console.warn(`[FEC] ${warning}`);
    }
  }

  const content = [FEC_HEADER, ...dataLines].join("\n");

  return {
    content,
    ecritureCount: ecritureNum,
    dataLineCount: dataLines.length,
    warnings,
  };
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

/** Aperçu : en-tête + 5 premières lignes de données. */
export function getFecPreviewContent(content: string, previewDataLines = 5) {
  const lines = content.split("\n").filter((line) => line.length > 0);
  const header = lines[0] ?? FEC_HEADER;
  const data = lines.slice(1);
  const previewLines = [header, ...data.slice(0, previewDataLines)];
  return {
    preview: previewLines.join("\n"),
    totalDataLines: data.length,
    ecritureCountEstimate: Math.ceil(data.length / 3),
  };
}
