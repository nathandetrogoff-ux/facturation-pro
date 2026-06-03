import JSZip from "jszip";

import type { GeneratedDossierFile } from "@/lib/dossier-comptable-documents";

export async function buildDossierZip(
  files: GeneratedDossierFile[],
  zipFilename: string,
) {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.filename, file.data);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: zipFilename };
}

export function downloadDossierZip(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
