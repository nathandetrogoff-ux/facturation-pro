import "server-only";

import JSZip from "jszip";

import {
  generateSelectedDossierFiles,
  type DossierDocumentId,
} from "@/lib/dossier-comptable-documents";
import {
  formatPeriodeRangeLabel,
  getBoundsFromDateRange,
  getPeriodeSlug,
} from "@/lib/dossier-comptable-periode";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import type { Depense } from "@/lib/depenses";
import type { FECUserInfo } from "@/utils/generateFEC";

export async function buildDossierZipBuffer(options: {
  factures: ComptabiliteFactureRow[];
  depenses: Depense[];
  dateDebut: string;
  dateFin: string;
  documentIds: DossierDocumentId[];
  userInfo?: FECUserInfo;
}) {
  const bounds = getBoundsFromDateRange(options.dateDebut, options.dateFin);
  if (!bounds) {
    throw new Error("Période invalide.");
  }

  const periodeLabel = formatPeriodeRangeLabel(
    options.dateDebut,
    options.dateFin,
  );
  const periodeSlug = getPeriodeSlug(options.dateDebut, options.dateFin);

  const userInfo = options.userInfo ?? { nom: "FacturaPro" };

  const files = generateSelectedDossierFiles(options.documentIds, {
    factures: options.factures,
    depenses: options.depenses,
    bounds,
    periodeLabel,
    periodeSlug,
    dateDebut: options.dateDebut,
    dateFin: options.dateFin,
    userInfo,
  });

  if (files.length === 0) {
    throw new Error("Aucun document sélectionné à inclure.");
  }

  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.filename, file.data);
  }

  const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
  return {
    zipBuffer,
    zipFilename: `dossier-comptable-${periodeSlug}.zip`,
    periodeLabel,
    fileCount: files.length,
  };
}
