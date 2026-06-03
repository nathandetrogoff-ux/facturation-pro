"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { Depense } from "@/lib/depenses";
import {
  buildBeneficeParMois,
  buildCaParMois,
  buildDepensesParCategorie,
} from "@/lib/comptabilite-charts";
import type { PeriodeBounds } from "@/lib/comptabilite-periode";
import type { ComptabiliteFactureRow } from "@/lib/comptabilite-factures";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ComptabiliteChartsProps {
  factures: ComptabiliteFactureRow[];
  depenses: Depense[];
  bounds: PeriodeBounds | null;
}

interface ChartPanelProps {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}

function ChartPanel({
  title,
  description,
  className,
  children,
}: ChartPanelProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 bg-card p-6 shadow-card",
        className,
      )}
    >
      <h3 className="text-base font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      ) : null}
      <div className="mt-4 h-[300px] w-full min-w-0">{children}</div>
    </div>
  );
}

function CurrencyTooltip({
  active,
  payload,
  label,
  valueKey,
  valueLabel,
}: {
  active?: boolean;
  payload?: readonly { payload?: Record<string, unknown> }[];
  label?: string | number;
  valueKey: string;
  valueLabel: string;
}) {
  if (!active || !payload?.length) return null;

  const entry = payload[0]?.payload;
  const raw = entry && valueKey in entry ? entry[valueKey] : undefined;
  const value = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(value)) return null;

  return (
    <div className="rounded-lg border border-border/80 bg-card px-3 py-2 text-sm shadow-card">
      {label != null && label !== "" ? (
        <p className="mb-1 font-medium text-foreground">{String(label)}</p>
      ) : null}
      <p className="text-muted-foreground">
        {valueLabel} :{" "}
        <span className="font-semibold tabular-nums text-foreground">
          {formatCurrency(value)}
        </span>
      </p>
    </div>
  );
}

function EmptyChartMessage({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function ComptabiliteCharts({
  factures,
  depenses,
  bounds,
}: ComptabiliteChartsProps) {
  const anneeCourante = new Date().getFullYear();

  const caParMois = useMemo(
    () => buildCaParMois(factures, anneeCourante),
    [factures, anneeCourante],
  );

  const beneficeParMois = useMemo(
    () => buildBeneficeParMois(factures, depenses, anneeCourante),
    [factures, depenses, anneeCourante],
  );

  const depensesParCategorie = useMemo(
    () => buildDepensesParCategorie(depenses, bounds),
    [depenses, bounds],
  );

  const axisStyle = { fontSize: 12, fill: "#71717a" };
  const gridStroke = "#e4e4e7";

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">
        Graphiques
      </h2>

      <ChartPanel
        title="CA par mois"
        description={`Chiffre d'affaires HT — année ${anneeCourante}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={caParMois} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis dataKey="mois" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis
              tick={axisStyle}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                new Intl.NumberFormat("fr-FR", {
                  notation: "compact",
                  compactDisplay: "short",
                }).format(v)
              }
            />
            <Tooltip
              content={(props) => (
                <CurrencyTooltip
                  {...props}
                  valueKey="caHT"
                  valueLabel="CA HT"
                />
              )}
              cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
            />
            <Bar
              dataKey="caHT"
              name="CA HT"
              fill="#8b5cf6"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartPanel
          title="Répartition des dépenses par catégorie"
          description="Dépenses TTC sur la période sélectionnée"
        >
          {depensesParCategorie.length === 0 ? (
            <EmptyChartMessage message="Aucune dépense sur cette période." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={depensesParCategorie}
                  dataKey="value"
                  nameKey="name"
                  cx="40%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={2}
                >
                  {depensesParCategorie.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(typeof value === "number" ? value : Number(value))
                  }
                  contentStyle={{
                    borderRadius: "0.5rem",
                    border: "1px solid #e4e4e7",
                    fontSize: "0.875rem",
                  }}
                />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-sm text-foreground">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>

        <ChartPanel
          title="Évolution du bénéfice"
          description={`Bénéfice mensuel (CA HT − dépenses HT) — ${anneeCourante}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={beneficeParMois}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="mois" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  new Intl.NumberFormat("fr-FR", {
                    notation: "compact",
                    compactDisplay: "short",
                  }).format(v)
                }
              />
              <Tooltip
                content={(props) => (
                  <CurrencyTooltip
                    {...props}
                    valueKey="benefice"
                    valueLabel="Bénéfice"
                  />
                )}
              />
              <Line
                type="monotone"
                dataKey="benefice"
                name="Bénéfice"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#059669" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    </section>
  );
}
