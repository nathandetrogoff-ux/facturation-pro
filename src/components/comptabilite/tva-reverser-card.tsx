"use client";

import { Scale, type LucideIcon } from "lucide-react";

import { KpiCard } from "@/components/comptabilite/kpi-card";
import { formatCurrency } from "@/lib/format";

export interface TvaReverserCardProps {
  montant: number;
  icon?: LucideIcon;
}

export function TvaReverserCard({
  montant,
  icon = Scale,
}: TvaReverserCardProps) {
  const tone =
    montant > 0 ? "negative" : montant < 0 ? "positive" : "default";
  const libelle =
    montant > 0
      ? "À payer à l'État"
      : montant < 0
        ? "Crédit de TVA"
        : "Équilibré";
  const valeurAffichee = formatCurrency(Math.abs(montant));

  return (
    <KpiCard
      label="TVA à reverser"
      value={valeurAffichee}
      icon={icon}
      iconColor={montant > 0 ? "rose" : montant < 0 ? "emerald" : "indigo"}
      valueTone={tone}
      hint={libelle}
      emphasized
    />
  );
}
