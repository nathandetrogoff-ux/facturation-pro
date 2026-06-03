"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getFecPreviewContent } from "@/utils/generateFEC";
import { downloadBlobFile } from "@/lib/comptabilite-export";

interface FecPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fecContent: string;
  filename: string;
}

export function FecPreviewDialog({
  open,
  onOpenChange,
  fecContent,
  filename,
}: FecPreviewDialogProps) {
  const { preview, totalDataLines, ecritureCountEstimate } =
    getFecPreviewContent(fecContent);

  function handleDownloadPreview() {
    const blob = new Blob([preview], { type: "text/plain;charset=utf-8" });
    const previewName = filename.replace(/\.txt$/i, "-apercu.txt");
    downloadBlobFile(blob, previewName);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Aperçu FEC</DialogTitle>
          <DialogDescription>
            Fichier complet : {ecritureCountEstimate} écriture
            {ecritureCountEstimate > 1 ? "s" : ""} ({totalDataLines} lignes de
            données)
          </DialogDescription>
        </DialogHeader>

        <pre className="max-h-[min(60vh,420px)] overflow-auto rounded-lg border border-border bg-muted/40 p-4 font-mono text-[11px] leading-relaxed text-foreground">
          {preview}
        </pre>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button
            type="button"
            className="gap-2"
            onClick={handleDownloadPreview}
          >
            <Download className="size-4" />
            Télécharger l&apos;aperçu
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
