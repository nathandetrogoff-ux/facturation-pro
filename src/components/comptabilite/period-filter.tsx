"use client";

import { Input } from "@/components/ui/input";
import {
  PERIODE_PRESETS,
  type PeriodePreset,
  type PeriodeSelection,
} from "@/lib/comptabilite-periode";
import { cn } from "@/lib/utils";

interface PeriodFilterProps {
  value: PeriodeSelection;
  onChange: (value: PeriodeSelection) => void;
}

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  const isCustom = value.preset === "personnalisee";

  function handlePresetChange(preset: PeriodePreset) {
    onChange({
      preset,
      dateDebut: preset === "personnalisee" ? value.dateDebut : undefined,
      dateFin: preset === "personnalisee" ? value.dateFin : undefined,
    });
  }

  return (
    <div className="rounded-xl border border-border/80 bg-card p-4 shadow-card md:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-[240px] flex-1">
          <label
            htmlFor="periode-preset"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            Période
          </label>
          <select
            id="periode-preset"
            value={value.preset}
            onChange={(e) =>
              handlePresetChange(e.target.value as PeriodePreset)
            }
            className={selectClassName}
          >
            {PERIODE_PRESETS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {isCustom ? (
          <>
            <div className="min-w-[180px] flex-1">
              <label
                htmlFor="periode-debut"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Du
              </label>
              <Input
                id="periode-debut"
                type="date"
                value={value.dateDebut ?? ""}
                onChange={(e) =>
                  onChange({ ...value, dateDebut: e.target.value })
                }
              />
            </div>
            <div className="min-w-[180px] flex-1">
              <label
                htmlFor="periode-fin"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Au
              </label>
              <Input
                id="periode-fin"
                type="date"
                value={value.dateFin ?? ""}
                onChange={(e) =>
                  onChange({ ...value, dateFin: e.target.value })
                }
              />
            </div>
          </>
        ) : null}
      </div>

      {isCustom && !value.dateDebut && !value.dateFin ? (
        <p className={cn("mt-3 text-sm text-muted-foreground")}>
          Sélectionnez une date de début et de fin pour afficher les indicateurs.
        </p>
      ) : null}
    </div>
  );
}
