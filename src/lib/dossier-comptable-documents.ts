import {
  buildDepensesCsv,
  buildFacturesCsv,
  filterDepensesByPeriode,
  filterFacturesByPeriode,
} from "@/lib/comptabilite-export";
import { generateRecapTvaPdf } from "@/lib/comptabilite-recap-tva-pdf";
import {
  factureMontantHT,
  factureMontantTVA,
  roundMontant,
  type PeriodeBounds,
} from "@/lib/comptabilite-periode";
import {
  isFactureEmise,
  type ComptabiliteFactureRow,
} from "@/lib/comptabilite-factures";
import { generateLivreRecettesPdf } from "@/lib/comptabilite-livre-recettes-pdf";
import { calculerMontantTVA, type Depense } from "@/lib/depenses";
import {
  generateFEC,
  type FECExpense,
  type FECInvoice,
  type FECUserInfo,
} from "@/utils/generateFEC";

export type DossierDocumentId =
  | "factures-csv"
  | "depenses-csv"
  | "livre-recettes-pdf"
  | "recap-tva-pdf"
  | "fec-txt";

export interface DossierDocumentMeta {
  id: DossierDocumentId;
  label: string;
  description: string;
  extension: string;
  available: boolean;
  obligatory?: boolean;
  tooltip?: string;
  previewable?: boolean;
}

export const DOSSIER_DOCUMENTS: DossierDocumentMeta[] = [
  {
    id: "factures-csv",
    label: "Factures détaillées",
    description: "CSV formaté (point-virgule, UTF-8)",
    extension: "csv",
    available: true,
  },
  {
    id: "depenses-csv",
    label: "Dépenses détaillées",
    description: "CSV formaté depuis vos dépenses enregistrées",
    extension: "csv",
    available: true,
  },
  {
    id: "livre-recettes-pdf",
    label: "Livre de recettes",
    description: "PDF — récapitulatif et liste des factures",
    extension: "pdf",
    available: true,
  },
  {
    id: "recap-tva-pdf",
    label: "Récapitulatif TVA",
    description: "PDF — TVA collectée, déductible et à reverser",
    extension: "pdf",
    available: true,
  },
  {
    id: "fec-txt",
    label: "FEC - Fichier d'Échanges Comptables",
    description:
      "Document comptable complet, obligatoire en cas de contrôle fiscal",
    extension: "txt",
    available: true,
    obligatory: true,
    tooltip:
      "Format FNFE-Odette v1.0, reconnu par les autorités fiscales françaises",
    previewable: true,
  },
];

export interface GeneratedDossierFile {
  id: DossierDocumentId;
  filename: string;
  mimeType: string;
  data: Uint8Array;
  size: number;
  generatedAt: Date;
  /** Contenu texte brut (FEC) pour aperçu */
  textContent?: string;
  fecEcritureCount?: number;
}

export function computeTvaRecap(
  factures: ComptabiliteFactureRow[],
  depenses: Depense[],
  bounds: PeriodeBounds | null,
) {
  const facturesPeriode = filterFacturesByPeriode(factures, bounds).filter((f) =>
    isFactureEmise(f.statut),
  );
  const depensesPeriode = filterDepensesByPeriode(depenses, bounds);

  const caHT = roundMontant(
    facturesPeriode.reduce((sum, f) => sum + factureMontantHT(f.montant), 0),
  );
  const tvaCollectee = roundMontant(
    facturesPeriode.reduce((sum, f) => sum + factureMontantTVA(f.montant), 0),
  );
  const tvaDeductible = roundMontant(
    depensesPeriode.reduce(
      (sum, d) => sum + calculerMontantTVA(d.montantHT, d.tauxTva),
      0,
    ),
  );

  return {
    caHT,
    tvaCollectee,
    tvaDeductible,
    tvaAReverser: roundMontant(tvaCollectee - tvaDeductible),
    nombreFactures: facturesPeriode.length,
    nombreDepenses: depensesPeriode.length,
  };
}

function csvToUint8Array(csv: string) {
  const bom = "\uFEFF";
  return new TextEncoder().encode(bom + csv);
}

function pdfToUint8Array(doc: ReturnType<typeof generateLivreRecettesPdf>) {
  const buffer = doc.output("arraybuffer");
  return new Uint8Array(buffer);
}

function textToUint8Array(text: string) {
  return new TextEncoder().encode(text);
}

function toFecInvoices(
  factures: ComptabiliteFactureRow[],
  bounds: PeriodeBounds | null,
): FECInvoice[] {
  return filterFacturesByPeriode(factures, bounds)
    .filter((f) => isFactureEmise(f.statut))
    .map((f) => ({
      numero: f.numero,
      date: f.date,
      client: f.client,
      montantTTC: f.montant,
      montantHT: factureMontantHT(f.montant),
      montantTVA: factureMontantTVA(f.montant),
    }));
}

function toFecExpenses(
  depenses: Depense[],
  bounds: PeriodeBounds | null,
): FECExpense[] {
  return filterDepensesByPeriode(depenses, bounds).map((d) => ({
    date: d.date,
    description: d.description,
    fournisseur: d.fournisseur,
    montantHT: d.montantHT,
    montantTVA: calculerMontantTVA(d.montantHT, d.tauxTva),
    montantTTC: d.montantTTC,
  }));
}

export function generateDossierDocument(
  id: DossierDocumentId,
  options: {
    factures: ComptabiliteFactureRow[];
    depenses: Depense[];
    bounds: PeriodeBounds | null;
    periodeLabel: string;
    periodeSlug: string;
    dateDebut: string;
    dateFin: string;
    userInfo: FECUserInfo;
  },
): GeneratedDossierFile | null {
  const { factures, depenses, bounds, periodeLabel, periodeSlug } = options;
  const generatedAt = new Date();

  switch (id) {
    case "factures-csv": {
      const filtered = filterFacturesByPeriode(factures, bounds);
      const data = csvToUint8Array(buildFacturesCsv(filtered));
      return {
        id,
        filename: `factures-${periodeSlug}.csv`,
        mimeType: "text/csv;charset=utf-8",
        data,
        size: data.byteLength,
        generatedAt,
      };
    }
    case "depenses-csv": {
      const filtered = filterDepensesByPeriode(depenses, bounds);
      const data = csvToUint8Array(buildDepensesCsv(filtered));
      return {
        id,
        filename: `depenses-${periodeSlug}.csv`,
        mimeType: "text/csv;charset=utf-8",
        data,
        size: data.byteLength,
        generatedAt,
      };
    }
    case "livre-recettes-pdf": {
      const filtered = filterFacturesByPeriode(factures, bounds);
      const doc = generateLivreRecettesPdf({
        periodeLabel,
        factures: filtered,
      });
      const data = pdfToUint8Array(doc);
      return {
        id,
        filename: `livre-recettes-${periodeSlug}.pdf`,
        mimeType: "application/pdf",
        data,
        size: data.byteLength,
        generatedAt,
      };
    }
    case "recap-tva-pdf": {
      const recap = computeTvaRecap(factures, depenses, bounds);
      const doc = generateRecapTvaPdf({
        periodeLabel,
        ...recap,
      });
      const data = pdfToUint8Array(doc);
      return {
        id,
        filename: `recap-tva-${periodeSlug}.pdf`,
        mimeType: "application/pdf",
        data,
        size: data.byteLength,
        generatedAt,
      };
    }
    case "fec-txt": {
      const invoices = toFecInvoices(factures, bounds);
      const expenses = toFecExpenses(depenses, bounds);
      const fec = generateFEC(
        invoices,
        expenses,
        options.dateDebut,
        options.dateFin,
        options.userInfo,
      );
      const data = textToUint8Array(fec.content);
      return {
        id,
        filename: `FEC-${periodeSlug}.txt`,
        mimeType: "text/plain;charset=utf-8",
        data,
        size: data.byteLength,
        generatedAt,
        textContent: fec.content,
        fecEcritureCount: fec.ecritureCount,
      };
    }
    default:
      return null;
  }
}

export function generateSelectedDossierFiles(
  selectedIds: DossierDocumentId[],
  options: Parameters<typeof generateDossierDocument>[1],
) {
  const files: GeneratedDossierFile[] = [];
  for (const id of selectedIds) {
    const meta = DOSSIER_DOCUMENTS.find((doc) => doc.id === id);
    if (!meta?.available) continue;
    const file = generateDossierDocument(id, options);
    if (file) files.push(file);
  }
  return files;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
