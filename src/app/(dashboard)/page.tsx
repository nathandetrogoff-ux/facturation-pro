import { AlertCircle, ArrowUpRight, Euro, FileText, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

import { DashboardPanel } from "@/components/dashboard-panel";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { debutDeJour } from "@/lib/facture-retard";
import { formatCurrency, formatDate, formatRelativeDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const aujourdhui = debutDeJour(new Date());

  const [clientCount, devisEnCours, factures, recentDevis, upcomingFactures, facturesEnRetard] =
    await Promise.all([
      prisma.client.count(),
      prisma.devis.count({
        where: { statut: { in: ["Envoyé", "En attente"] } },
      }),
      prisma.facture.findMany({ select: { montant: true, statut: true } }),
      prisma.devis.findMany({
        include: { client: true },
        orderBy: { date: "desc" },
        take: 3,
      }),
      prisma.facture.findMany({
        where: {
          statut: { notIn: ["Payée", "Annulée"] },
          dateEcheance: { gte: aujourdhui },
        },
        include: { client: true },
        orderBy: { dateEcheance: "asc" },
        take: 3,
      }),
      prisma.facture.findMany({
        where: {
          statut: { notIn: ["Payée", "Annulée"] },
          dateEcheance: { lt: aujourdhui },
        },
        include: { client: true },
        orderBy: { dateEcheance: "asc" },
      }),
    ]);

  const chiffreAffaires = factures
    .filter((f) => f.statut === "Payée")
    .reduce((sum, f) => sum + f.montant, 0);

  const totalFactures = factures.length;
  const facturesPayees = factures.filter((f) => f.statut === "Payée").length;
  const tauxRecouvrement =
    totalFactures > 0
      ? Math.round((facturesPayees / totalFactures) * 100)
      : 0;

  const montantEnRetard = facturesEnRetard.reduce(
    (sum, f) => sum + f.montant,
    0,
  );

  const recentActivity = recentDevis
    .map((d) => ({
      id: d.id,
      text: `Devis ${d.numero} - ${d.statut}`,
      sub: d.client.nom,
      time: formatRelativeDate(d.date),
      sortDate: d.date,
    }))
    .sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime())
    .slice(0, 4);

  return (
    <div className="space-y-10">
      <PageHeader
        title="Tableau de bord"
        description="Bienvenue. Voici un aperçu de votre activité commerciale."
      >
        <Button size="lg" className="gap-2" asChild>
          <Link href="/devis">
            Nouveau devis
            <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={"Chiffre d'affaires"}
          value={formatCurrency(chiffreAffaires)}
          description="Factures payées"
          icon={Euro}
          iconColor="indigo"
          trend="up"
        />
        <StatCard
          title="Clients actifs"
          value={String(clientCount)}
          description="Dans votre portefeuille"
          icon={Users}
          iconColor="emerald"
          trend="neutral"
        />
        <StatCard
          title="Devis en cours"
          value={String(devisEnCours)}
          description="Envoyés ou en attente"
          icon={FileText}
          iconColor="amber"
          trend="neutral"
        />
        <StatCard
          title="Taux de recouvrement"
          value={`${tauxRecouvrement} %`}
          description={`${facturesPayees} / ${totalFactures} factures`}
          icon={TrendingUp}
          iconColor="violet"
          trend={tauxRecouvrement >= 50 ? "up" : "neutral"}
        />
      </div>

      <DashboardPanel
        title="Factures en retard"
        className="border-red-200/80 bg-red-50/40"
      >
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-bold tabular-nums text-red-700">
              {facturesEnRetard.length}
            </p>
            <p className="text-sm text-red-900/80">
              facture{facturesEnRetard.length > 1 ? "s" : ""} impayée
              {facturesEnRetard.length > 1 ? "s" : ""} après échéance
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums text-red-700">
              {formatCurrency(montantEnRetard)}
            </p>
            <p className="text-sm text-red-900/80">montant total dû</p>
          </div>
        </div>

        {facturesEnRetard.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Aucune facture en retard pour le moment.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-red-200/60">
            {facturesEnRetard.slice(0, 5).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0"
              >
                <div>
                  <Link
                    href={`/factures/${item.id}`}
                    className="text-sm font-medium text-red-800 hover:underline"
                  >
                    {item.numero}
                  </Link>
                  <p className="text-xs text-red-900/70">{item.client.nom}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-red-800">
                    {formatCurrency(item.montant)}
                  </p>
                  <p className="text-xs text-red-900/70">
                    Éch. {formatDate(item.dateEcheance)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/factures"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:underline"
        >
          <AlertCircle className="size-4" />
          Voir toutes les factures
        </Link>
      </DashboardPanel>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardPanel title="Activité récente">
          {recentActivity.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Aucune activité récente.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border/60">
              {recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="size-2 shrink-0 rounded-full bg-indigo-500" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {item.text}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.sub}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel title="Prochaines échéances">
          {upcomingFactures.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Aucune échéance à venir.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {upcomingFactures.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3 transition-colors hover:border-indigo-200/60 hover:bg-indigo-50/30"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.numero}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.client.nom}
                    </p>
                  </div>
                  <span className="rounded-md bg-white px-2 py-1 text-xs font-medium text-muted-foreground shadow-sm ring-1 ring-border/80">
                    {formatDate(item.dateEcheance)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/factures"
            className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
          >
            Voir toutes les factures
          </Link>
        </DashboardPanel>
      </div>
    </div>
  );
}
