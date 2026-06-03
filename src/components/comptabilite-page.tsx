"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  Banknote,
  Calculator,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { KpiCard } from "@/components/comptabilite/kpi-card";
import { PeriodFilter } from "@/components/comptabilite/period-filter";
import { ComptabiliteCharts } from "@/components/comptabilite/comptabilite-charts";
import { ComptabiliteCreances } from "@/components/comptabilite/comptabilite-creances";
import { ComptabiliteExports } from "@/components/comptabilite/comptabilite-exports";
import { TvaReverserCard } from "@/components/comptabilite/tva-reverser-card";
import { PageHeader } from "@/components/page-header";
import { calculerMontantTVA } from "@/lib/depenses";
import {
  formatDepenseCount,
  formatFactureCount,
  formatFactureCountShort,
  factureMontantHT,
  factureMontantTVA,
  getPeriodeBounds,
  isDateInPeriode,
  roundMontant,
  type PeriodeSelection,
} from "@/lib/comptabilite-periode";
import {
  isFactureEmise,
  isFactureEncaissee,
  type ComptabiliteFactureRow,
} from "@/lib/comptabilite-factures";
import { formatCurrency } from "@/lib/format";
import { useDepenses } from "@/hooks/use-depenses";

interface ComptabilitePageProps {
  factures: ComptabiliteFactureRow[];
}

export function ComptabilitePage({ factures }: ComptabilitePageProps) {
  const { depenses } = useDepenses();
  const [periode, setPeriode] = useState<PeriodeSelection>({
    preset: "mois-cours",
  });

  const bounds = useMemo(() => getPeriodeBounds(periode), [periode]);

  const kpis = useMemo(() => {
    const dansPeriode = (facture: ComptabiliteFactureRow) =>
      isDateInPeriode(facture.date, bounds);

    const facturesEmises = factures.filter(
      (facture) => isFactureEmise(facture.statut) && dansPeriode(facture),
    );

    const facturesEncaissees = factures.filter(
      (facture) => isFactureEncaissee(facture.statut) && dansPeriode(facture),
    );

    const depensesPeriode = depenses.filter((depense) =>
      isDateInPeriode(depense.date, bounds),
    );

    const caHT = roundMontant(
      facturesEmises.reduce(
        (sum, facture) => sum + factureMontantHT(facture.montant),
        0,
      ),
    );

    const caTTC = roundMontant(
      facturesEmises.reduce((sum, facture) => sum + facture.montant, 0),
    );

    const caEncaisse = roundMontant(
      facturesEncaissees.reduce((sum, facture) => sum + facture.montant, 0),
    );

    const depensesTTC = roundMontant(
      depensesPeriode.reduce((sum, depense) => sum + depense.montantTTC, 0),
    );

    const depensesHT = roundMontant(
      depensesPeriode.reduce((sum, depense) => sum + depense.montantHT, 0),
    );

    const benefice = roundMontant(caHT - depensesHT);

    const tvaCollectee = roundMontant(
      facturesEmises.reduce(
        (sum, facture) => sum + factureMontantTVA(facture.montant),
        0,
      ),
    );

    const tvaDeductible = roundMontant(
      depensesPeriode.reduce(
        (sum, depense) =>
          sum + calculerMontantTVA(depense.montantHT, depense.tauxTva),
        0,
      ),
    );

    const tvaAReverser = roundMontant(tvaCollectee - tvaDeductible);

    return {
      caHT,
      caTTC,
      caEncaisse,
      depensesTTC,
      benefice,
      countEmises: facturesEmises.length,
      countEncaissees: facturesEncaissees.length,
      tvaCollectee,
      tvaDeductible,
      tvaAReverser,
      countDepenses: depensesPeriode.length,
    };
  }, [factures, depenses, bounds]);

  const beneficeTone =
    kpis.benefice > 0
      ? "positive"
      : kpis.benefice < 0
        ? "negative"
        : "default";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Comptabilité"
        description="Vue d'ensemble de votre activité"
      />

      <PeriodFilter value={periode} onChange={setPeriode} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="Chiffre d'affaires HT"
          value={formatCurrency(kpis.caHT)}
          icon={TrendingUp}
          iconColor="indigo"
          detail={formatFactureCount(kpis.countEmises)}
        />
        <KpiCard
          label="Chiffre d'affaires TTC"
          value={formatCurrency(kpis.caTTC)}
          icon={Receipt}
          iconColor="violet"
          detail={formatFactureCount(kpis.countEmises)}
        />
        <KpiCard
          label="CA encaissé"
          value={formatCurrency(kpis.caEncaisse)}
          icon={Banknote}
          iconColor="emerald"
          detail={formatFactureCount(kpis.countEncaissees)}
        />
        <KpiCard
          label="Dépenses"
          value={formatCurrency(kpis.depensesTTC)}
          icon={Wallet}
          iconColor="amber"
          detail="Hors périmètre factures"
        />
        <KpiCard
          label="Bénéfice"
          value={formatCurrency(kpis.benefice)}
          icon={Calculator}
          iconColor={beneficeTone === "negative" ? "rose" : "emerald"}
          valueTone={beneficeTone}
          detail="CA HT − Dépenses HT"
        />
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          TVA
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard
            label="TVA collectée"
            value={formatCurrency(kpis.tvaCollectee)}
            icon={TrendingUp}
            iconColor="violet"
            detail={formatFactureCountShort(kpis.countEmises)}
          />
          <KpiCard
            label="TVA déductible"
            value={formatCurrency(kpis.tvaDeductible)}
            icon={ArrowDown}
            iconColor="amber"
            detail={formatDepenseCount(kpis.countDepenses)}
          />
          <TvaReverserCard montant={kpis.tvaAReverser} />
        </div>
      </section>

      <ComptabiliteCharts
        factures={factures}
        depenses={depenses}
        bounds={bounds}
      />

      <ComptabiliteExports
        factures={factures}
        depenses={depenses}
        periode={periode}
        bounds={bounds}
      />

      <ComptabiliteCreances factures={factures} bounds={bounds} />
    </div>
  );
}
