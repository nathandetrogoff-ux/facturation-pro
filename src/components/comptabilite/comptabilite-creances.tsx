"use client";

import Link from "next/link";
import { useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Banknote, Clock, Eye, Mail } from "lucide-react";

import { updateFactureStatut } from "@/app/actions/factures";
import { EnvoyerRelanceButton } from "@/components/envoyer-relance-button";
import { KpiCard } from "@/components/comptabilite/kpi-card";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import {
  computeCreancesKpis,
  filterFacturesImpayeesPeriode,
  type CreanceStatutAffiche,
} from "@/lib/comptabilite-creances";
import type { PeriodeBounds } from "@/lib/comptabilite-periode";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const creanceBadgeStyles: Record<
  CreanceStatutAffiche,
  { dot: string; badge: string }
> = {
  "En attente": {
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-800 ring-amber-500/25",
  },
  "En retard": {
    dot: "bg-orange-500",
    badge: "bg-orange-50 text-orange-800 ring-orange-500/25",
  },
  Urgence: {
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-800 ring-red-500/25",
  },
};

function CreanceStatutBadge({ label }: { label: CreanceStatutAffiche }) {
  const styles = creanceBadgeStyles[label];
  const emoji =
    label === "Urgence" ? "🔴" : label === "En retard" ? "🟠" : "🟡";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        styles.badge,
      )}
    >
      <span className="text-[10px] leading-none" aria-hidden>
        {emoji}
      </span>
      <span className={cn("size-1.5 rounded-full", styles.dot)} aria-hidden />
      {label}
    </span>
  );
}

function MarquerPayeeButton({ factureId }: { factureId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await updateFactureStatut(factureId, "Payée");
      if (!result?.error) {
        router.refresh();
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-8 whitespace-nowrap text-xs"
      onClick={handleClick}
      disabled={isPending}
    >
      {isPending ? "Mise à jour…" : "Marquer comme payée"}
    </Button>
  );
}

interface ComptabiliteCreancesProps {
  factures: ComptabiliteFactureRow[];
  bounds: PeriodeBounds | null;
}

export function ComptabiliteCreances({
  factures,
  bounds,
}: ComptabiliteCreancesProps) {
  const impayees = useMemo(
    () => filterFacturesImpayeesPeriode(factures, bounds),
    [factures, bounds],
  );

  const kpis = useMemo(
    () => computeCreancesKpis(impayees),
    [impayees],
  );

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Suivi des créances
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Factures en attente de paiement sur la période sélectionnée
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total créances"
          value={formatCurrency(kpis.totalCreances)}
          icon={Banknote}
          iconColor="violet"
          detail="Montant TTC impayé"
        />
        <KpiCard
          label="Factures impayées"
          value={String(kpis.nombreImpayees)}
          icon={Clock}
          iconColor="amber"
          detail="Statut « En attente »"
        />
        <KpiCard
          label="Montant en retard"
          value={formatCurrency(kpis.montantEnRetard)}
          icon={AlertCircle}
          iconColor="rose"
          detail={
            kpis.nombreEnRetardPlus30 > 0
              ? `${kpis.nombreEnRetardPlus30} facture${kpis.nombreEnRetardPlus30 > 1 ? "s" : ""} — échéance +30 j`
              : "Échéance dépassée de plus de 30 j"
          }
        />
        <KpiCard
          label="Relances à faire"
          value={String(kpis.relancesAFaire)}
          icon={Mail}
          iconColor="indigo"
          detail="Échéance dépassée, délai respecté"
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-foreground">
          Factures impayées
        </h3>

        {kpis.rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
            Aucune facture en attente sur cette période.
          </div>
        ) : (
          <DataTable minWidth="980px">
            <DataTableHead>
              <DataTableHeaderCell>Date</DataTableHeaderCell>
              <DataTableHeaderCell>N°</DataTableHeaderCell>
              <DataTableHeaderCell>Client</DataTableHeaderCell>
              <DataTableHeaderCell>Montant TTC</DataTableHeaderCell>
              <DataTableHeaderCell>Jours</DataTableHeaderCell>
              <DataTableHeaderCell>Statut</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Actions</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {kpis.rows.map((row, index) => {
                const dateLabel = formatDate(parseDateOnly(row.date));

                return (
                  <DataTableRow key={row.id} index={index}>
                    <DataTableCell className="whitespace-nowrap text-muted-foreground">
                      {dateLabel}
                    </DataTableCell>
                    <DataTableCell className="font-medium">
                      {row.numero}
                    </DataTableCell>
                    <DataTableCell>{row.client}</DataTableCell>
                    <DataTableCell className="tabular-nums font-medium">
                      {formatCurrency(row.montant)}
                    </DataTableCell>
                    <DataTableCell className="tabular-nums text-muted-foreground">
                      {row.joursDepuisFacturation} j
                    </DataTableCell>
                    <DataTableCell>
                      <CreanceStatutBadge label={row.statutAffiche} />
                    </DataTableCell>
                    <DataTableCell className="text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <MarquerPayeeButton factureId={row.id} />
                        {row.enRetardEcheance ? (
                          <EnvoyerRelanceButton
                            factureId={row.id}
                            variant="compact"
                          />
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground"
                            disabled
                            title="Relance disponible après l'échéance"
                            aria-label="Relance indisponible"
                          >
                            <Mail className="size-4 opacity-40" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1.5 px-2 text-xs"
                          asChild
                        >
                          <Link href={`/factures/${row.id}`}>
                            <Eye className="size-3.5" />
                            Voir
                          </Link>
                        </Button>
                      </div>
                    </DataTableCell>
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
        )}
      </div>
    </section>
  );
}

function parseDateOnly(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}
