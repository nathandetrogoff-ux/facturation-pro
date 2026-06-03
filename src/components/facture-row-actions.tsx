"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  MoreHorizontal,
  RefreshCw,
  Trash2,
} from "lucide-react";

import {
  deleteFacture,
  duplicateFacture,
  updateFactureStatut,
} from "@/app/actions/factures";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FACTURE_STATUTS, type FactureStatut } from "@/lib/facture-statuts";
import { cn } from "@/lib/utils";

interface FactureRowActionsProps {
  factureId: string;
  statut: FactureStatut;
}

export function FactureRowActions({ factureId, statut }: FactureRowActionsProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [statutOpen, setStatutOpen] = useState(false);
  const [selectedStatut, setSelectedStatut] = useState(statut);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedStatut(statut);
  }, [statut]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function handleDuplicate() {
    setMenuOpen(false);
    startTransition(async () => {
      await duplicateFacture(factureId);
    });
  }

  function handleDelete() {
    setMenuOpen(false);
    if (
      !window.confirm(
        "Supprimer cette facture ? Cette action est irréversible.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      await deleteFacture(factureId);
    });
  }

  function handleStatutSubmit() {
    setError(null);
    startTransition(async () => {
      const result = await updateFactureStatut(factureId, selectedStatut);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setStatutOpen(false);
      setMenuOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <div className="relative inline-flex shrink-0" ref={menuRef}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Plus d'actions"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          disabled={isPending}
        >
          <MoreHorizontal className="size-4" />
        </Button>

        {menuOpen && (
          <div
            className="absolute right-0 top-full z-50 mt-1 min-w-[200px] overflow-hidden rounded-lg border border-border bg-card py-1 shadow-lg"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-muted"
              onClick={() => {
                setMenuOpen(false);
                setStatutOpen(true);
              }}
            >
              <RefreshCw className="size-4 text-muted-foreground" />
              Changer le statut
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-muted"
              onClick={handleDuplicate}
              disabled={isPending}
            >
              <Copy className="size-4 text-muted-foreground" />
              Dupliquer
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
              onClick={handleDelete}
              disabled={isPending}
            >
              <Trash2 className="size-4" />
              Supprimer
            </button>
          </div>
        )}
      </div>

      <Dialog open={statutOpen} onOpenChange={setStatutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Changer le statut</DialogTitle>
            <DialogDescription>
              Sélectionnez le nouveau statut pour cette facture.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-2">
              {FACTURE_STATUTS.map((option) => (
                <label
                  key={option}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                    selectedStatut === option
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50",
                  )}
                >
                  <input
                    type="radio"
                    name="statut"
                    value={option}
                    checked={selectedStatut === option}
                    onChange={() => setSelectedStatut(option)}
                    className="accent-primary"
                  />
                  {option}
                </label>
              ))}
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatutOpen(false)}
                disabled={isPending}
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={handleStatutSubmit}
                disabled={isPending}
              >
                {isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
