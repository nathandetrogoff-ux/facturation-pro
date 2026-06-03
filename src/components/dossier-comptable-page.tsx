"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { Download, Eye, FileArchive, Info, Mail, RefreshCw } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { DashboardPanel } from "@/components/dashboard-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FecPreviewDialog } from "@/components/dossier-comptable/fec-preview-dialog";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import {
  DOSSIER_DOCUMENTS,
  formatFileSize,
  generateDossierDocument,
  type DossierDocumentId,
  type GeneratedDossierFile,
} from "@/lib/dossier-comptable-documents";
import {
  defaultDateRange,
  formatPeriodeRangeLabel,
  getBoundsFromDateRange,
  getPeriodeSlug,
} from "@/lib/dossier-comptable-periode";
import {
  appendDossierHistorique,
  DOSSIER_STORAGE_UPDATED_EVENT,
  readComptableInfos,
  readDossierHistorique,
  readEntrepriseUserInfo,
  saveComptableInfos,
  type ComptableInfos,
  type DossierHistoriqueEntry,
} from "@/lib/dossier-comptable-storage";
import {
  buildDossierZip,
  downloadDossierZip,
} from "@/lib/dossier-comptable-zip";
import { downloadBlobFile } from "@/lib/comptabilite-export";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import { useDepenses } from "@/hooks/use-depenses";
import { cn } from "@/lib/utils";

const DEFAULT_SELECTED: DossierDocumentId[] = [
  "factures-csv",
  "depenses-csv",
  "livre-recettes-pdf",
  "recap-tva-pdf",
  "fec-txt",
];

interface DossierComptablePageProps {
  factures: ComptabiliteFactureRow[];
}

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium text-foreground"
    >
      {children}
    </label>
  );
}

export function DossierComptablePage({ factures }: DossierComptablePageProps) {
  const { depenses } = useDepenses();
  const defaults = defaultDateRange();

  const [comptable, setComptable] = useState<ComptableInfos>({
    nom: "",
    email: "",
    telephone: "",
  });
  const [dateDebut, setDateDebut] = useState(defaults.dateDebut);
  const [dateFin, setDateFin] = useState(defaults.dateFin);
  const [selectedIds, setSelectedIds] =
    useState<DossierDocumentId[]>(DEFAULT_SELECTED);
  const [generated, setGenerated] = useState<
    Partial<Record<DossierDocumentId, GeneratedDossierFile>>
  >({});
  const [historique, setHistorique] = useState<DossierHistoriqueEntry[]>([]);
  const [comptableSaved, setComptableSaved] = useState(false);
  const [generateMessage, setGenerateMessage] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [fecPreviewOpen, setFecPreviewOpen] = useState(false);

  const [isGenerating, startGenerate] = useTransition();
  const [isZipping, startZip] = useTransition();
  const [isSending, startSend] = useTransition();

  useEffect(() => {
    const stored = readComptableInfos();
    if (stored) {
      setComptable(stored);
    }
    setHistorique(readDossierHistorique());

    function refreshHistorique() {
      setHistorique(readDossierHistorique());
    }

    window.addEventListener(DOSSIER_STORAGE_UPDATED_EVENT, refreshHistorique);
    return () =>
      window.removeEventListener(
        DOSSIER_STORAGE_UPDATED_EVENT,
        refreshHistorique,
      );
  }, []);

  const bounds = useMemo(
    () => getBoundsFromDateRange(dateDebut, dateFin),
    [dateDebut, dateFin],
  );
  const periodeLabel = useMemo(
    () => formatPeriodeRangeLabel(dateDebut, dateFin),
    [dateDebut, dateFin],
  );
  const periodeSlug = useMemo(
    () => getPeriodeSlug(dateDebut, dateFin),
    [dateDebut, dateFin],
  );

  const userInfo = useMemo(() => readEntrepriseUserInfo(), []);

  const generateOptions = useMemo(
    () => ({
      factures,
      depenses,
      bounds,
      periodeLabel,
      periodeSlug,
      dateDebut,
      dateFin,
      userInfo,
    }),
    [
      factures,
      depenses,
      bounds,
      periodeLabel,
      periodeSlug,
      dateDebut,
      dateFin,
      userInfo,
    ],
  );

  const handleMemoriserComptable = () => {
    if (!comptable.nom.trim() || !comptable.email.trim()) {
      setActionMessage({
        type: "error",
        text: "Le nom et l'e-mail du comptable sont obligatoires.",
      });
      return;
    }
    saveComptableInfos(comptable);
    setComptableSaved(true);
    setTimeout(() => setComptableSaved(false), 2500);
  };

  const handleUpdateDocuments = useCallback(() => {
    if (!bounds) {
      setGenerateMessage("Veuillez renseigner une période valide.");
      return;
    }

    startGenerate(() => {
      const next: Partial<Record<DossierDocumentId, GeneratedDossierFile>> = {};
      for (const id of selectedIds) {
        const meta = DOSSIER_DOCUMENTS.find((doc) => doc.id === id);
        if (!meta?.available) continue;
        const file = generateDossierDocument(id, generateOptions);
        if (file) next[id] = file;
      }
      setGenerated(next);
      setGenerateMessage(
        `${Object.keys(next).length} document${Object.keys(next).length > 1 ? "s" : ""} généré${Object.keys(next).length > 1 ? "s" : ""}.`,
      );
    });
  }, [bounds, generateOptions, selectedIds]);

  const filesToUse = useMemo(() => {
    return selectedIds
      .map((id) => generated[id])
      .filter((file): file is GeneratedDossierFile => Boolean(file));
  }, [generated, selectedIds]);

  const toggleDocument = (id: DossierDocumentId, checked: boolean) => {
    const meta = DOSSIER_DOCUMENTS.find((doc) => doc.id === id);
    if (!meta?.available) return;
    setSelectedIds((prev) =>
      checked ? [...new Set([...prev, id])] : prev.filter((item) => item !== id),
    );
  };

  const downloadFile = (file: GeneratedDossierFile) => {
    const blob = new Blob([new Uint8Array(file.data)], { type: file.mimeType });
    downloadBlobFile(blob, file.filename);
  };

  const handleDownloadZip = () => {
    if (filesToUse.length === 0) {
      setActionMessage({
        type: "error",
        text: "Générez d'abord les documents avec « Mettre à jour les documents ».",
      });
      return;
    }

    startZip(async () => {
      try {
        const { blob, filename } = await buildDossierZip(
          filesToUse,
          `dossier-comptable-${periodeSlug}.zip`,
        );
        downloadDossierZip(blob, filename);
        setActionMessage({
          type: "success",
          text: "Archive ZIP téléchargée.",
        });
      } catch {
        setActionMessage({
          type: "error",
          text: "Impossible de créer le fichier ZIP.",
        });
      }
    });
  };

  const handleSendDossier = () => {
    if (!comptable.email.trim()) {
      setActionMessage({
        type: "error",
        text: "Renseignez l'e-mail du comptable et cliquez sur « Mémoriser ».",
      });
      return;
    }

    if (filesToUse.length === 0) {
      setActionMessage({
        type: "error",
        text: "Générez d'abord les documents cochés.",
      });
      return;
    }

    startSend(async () => {
      try {
        const response = await fetch("/api/dossier-comptable/envoyer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dateDebut,
            dateFin,
            comptableNom: comptable.nom,
            comptableEmail: comptable.email,
            documentIds: selectedIds,
            depenses,
            userInfo,
          }),
        });

        const data = (await response.json()) as {
          error?: string;
          success?: boolean;
          email?: string;
        };

        if (!response.ok) {
          appendDossierHistorique({
            id: crypto.randomUUID(),
            dateEnvoi: new Date().toISOString(),
            periodeDebut: dateDebut,
            periodeFin: dateFin,
            comptableNom: comptable.nom,
            comptableEmail: comptable.email,
            statut: "echec",
            message: data.error,
          });
          setActionMessage({
            type: "error",
            text: data.error ?? "Échec de l'envoi.",
          });
          return;
        }

        appendDossierHistorique({
          id: crypto.randomUUID(),
          dateEnvoi: new Date().toISOString(),
          periodeDebut: dateDebut,
          periodeFin: dateFin,
          comptableNom: comptable.nom,
          comptableEmail: comptable.email,
          statut: "envoye",
        });

        setActionMessage({
          type: "success",
          text: `✅ Dossier envoyé à ${data.email ?? comptable.email}`,
        });
      } catch {
        setActionMessage({
          type: "error",
          text: "Erreur réseau lors de l'envoi.",
        });
      }
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Préparer mon dossier pour le comptable"
        description="Tous les documents nécessaires pour votre expert-comptable"
      />

      <DashboardPanel title="Infos comptable">
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <FieldLabel htmlFor="comptable-nom">Nom du comptable</FieldLabel>
            <Input
              id="comptable-nom"
              value={comptable.nom}
              onChange={(e) =>
                setComptable((prev) => ({ ...prev, nom: e.target.value }))
              }
              placeholder="Cabinet Dupont"
            />
          </div>
          <div className="space-y-2">
            <FieldLabel htmlFor="comptable-email">Email du comptable</FieldLabel>
            <Input
              id="comptable-email"
              type="email"
              value={comptable.email}
              onChange={(e) =>
                setComptable((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="comptable@exemple.fr"
            />
          </div>
          <div className="space-y-2">
            <FieldLabel htmlFor="comptable-tel">Téléphone (optionnel)</FieldLabel>
            <Input
              id="comptable-tel"
              value={comptable.telephone ?? ""}
              onChange={(e) =>
                setComptable((prev) => ({
                  ...prev,
                  telephone: e.target.value,
                }))
              }
              placeholder="01 23 45 67 89"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={handleMemoriserComptable}>
            Mémoriser
          </Button>
          {comptableSaved ? (
            <span className="text-sm text-emerald-600">Informations enregistrées</span>
          ) : null}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-indigo-500" />
          Ces infos servent à l&apos;envoi automatique du dossier par e-mail.
        </p>
      </DashboardPanel>

      <DashboardPanel title="Sélection période">
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="date-debut">De</FieldLabel>
            <Input
              id="date-debut"
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel htmlFor="date-fin">À</FieldLabel>
            <Input
              id="date-fin"
              type="date"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={handleUpdateDocuments}
            disabled={isGenerating || !bounds}
          >
            <RefreshCw
              className={cn("size-4", isGenerating && "animate-spin")}
            />
            {isGenerating ? "Génération…" : "Mettre à jour les documents"}
          </Button>
        </div>
        {generateMessage ? (
          <p className="mt-3 text-sm text-muted-foreground">{generateMessage}</p>
        ) : null}
        <p className="mt-2 text-sm text-muted-foreground">
          Période active : {periodeLabel}
        </p>
      </DashboardPanel>

      <DashboardPanel title="Documents du dossier">
        <TooltipProvider delayDuration={200}>
          <ul className="mt-4 space-y-3">
            {DOSSIER_DOCUMENTS.map((doc) => {
              const file = generated[doc.id];
              const checked = selectedIds.includes(doc.id);

              const labelRow = (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-foreground">{doc.label}</p>
                  {doc.obligatory ? (
                    <span className="rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-200">
                      Obligatoire
                    </span>
                  ) : null}
                  {file ? (
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                      Prêt
                    </span>
                  ) : null}
                </div>
              );

              return (
                <li
                  key={doc.id}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border border-border/80 p-4 sm:flex-row sm:items-center sm:justify-between",
                    !doc.available && "opacity-60",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 size-4 accent-indigo-600"
                      checked={checked}
                      disabled={!doc.available}
                      onChange={(e) =>
                        toggleDocument(doc.id, e.target.checked)
                      }
                      title={doc.tooltip}
                    />
                    <div>
                      {doc.tooltip ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="cursor-help">{labelRow}</div>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            {doc.tooltip}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        labelRow
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {doc.description}
                      </p>
                      {file ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {file.filename} — {formatFileSize(file.size)} —
                          généré le{" "}
                          {file.generatedAt.toLocaleString("fr-FR")}
                          {file.fecEcritureCount != null
                            ? ` — ${file.fecEcritureCount} écriture${file.fecEcritureCount > 1 ? "s" : ""}`
                            : ""}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {doc.available
                            ? "Cliquez sur « Mettre à jour les documents »"
                            : "Non disponible"}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {doc.previewable ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        disabled={!file?.textContent}
                        onClick={() => setFecPreviewOpen(true)}
                      >
                        <Eye className="size-4" />
                        Aperçu
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      disabled={!file}
                      onClick={() => file && downloadFile(file)}
                    >
                      <Download className="size-4" />
                      Télécharger
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </TooltipProvider>
      </DashboardPanel>

      {generated["fec-txt"]?.textContent ? (
        <FecPreviewDialog
          open={fecPreviewOpen}
          onOpenChange={setFecPreviewOpen}
          fecContent={generated["fec-txt"].textContent}
          filename={generated["fec-txt"].filename}
        />
      ) : null}

      <DashboardPanel title="Actions">
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button
            type="button"
            size="lg"
            className="gap-2"
            onClick={handleSendDossier}
            disabled={isSending}
          >
            <Mail className="size-4" />
            {isSending ? "Envoi en cours…" : "Envoyer le dossier complet au comptable"}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="gap-2"
            onClick={handleDownloadZip}
            disabled={isZipping}
          >
            <FileArchive className="size-4" />
            {isZipping ? "Création du ZIP…" : "Télécharger en ZIP"}
          </Button>
        </div>
        {actionMessage ? (
          <p
            className={cn(
              "mt-4 text-sm",
              actionMessage.type === "success"
                ? "text-emerald-600"
                : "text-destructive",
            )}
          >
            {actionMessage.text}
          </p>
        ) : null}
      </DashboardPanel>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Derniers dossiers envoyés
        </h2>
        {historique.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center text-sm text-muted-foreground">
            Aucun envoi enregistré pour le moment.
          </div>
        ) : (
          <DataTable minWidth="720px">
            <DataTableHead>
              <DataTableHeaderCell>Date envoi</DataTableHeaderCell>
              <DataTableHeaderCell>Période</DataTableHeaderCell>
              <DataTableHeaderCell>Comptable</DataTableHeaderCell>
              <DataTableHeaderCell>Statut</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {historique.map((entry, index) => (
                <DataTableRow key={entry.id} index={index}>
                  <DataTableCell className="whitespace-nowrap text-muted-foreground">
                    {new Date(entry.dateEnvoi).toLocaleString("fr-FR")}
                  </DataTableCell>
                  <DataTableCell>
                    {formatPeriodeRangeLabel(
                      entry.periodeDebut,
                      entry.periodeFin,
                    )}
                  </DataTableCell>
                  <DataTableCell>
                    <span className="font-medium">{entry.comptableNom}</span>
                    <br />
                    <span className="text-xs text-muted-foreground">
                      {entry.comptableEmail}
                    </span>
                  </DataTableCell>
                  <DataTableCell>
                    {entry.statut === "envoye" ? (
                      <StatusBadge label="Envoyé" variant="green" />
                    ) : (
                      <StatusBadge label="Échec" variant="red" />
                    )}
                    {entry.message ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {entry.message}
                      </p>
                    ) : null}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        )}
      </section>
    </div>
  );
}
