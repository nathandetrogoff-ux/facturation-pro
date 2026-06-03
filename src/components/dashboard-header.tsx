"use client";

import { Bell, Search } from "lucide-react";

import { useDashboardSearch } from "@/components/dashboard-search-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SEARCH_PLACEHOLDERS = {
  clients: "Rechercher un client (nom, email, ville, téléphone)…",
  factures: "Rechercher une facture (n°, client, statut)…",
  devis: "Rechercher un devis (n°, client, statut)…",
} as const;

export function DashboardHeader() {
  const { query, setQuery, scope } = useDashboardSearch();

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-white/80 px-6 backdrop-blur-xl">
      {scope ? (
        <div className="relative hidden max-w-sm flex-1 sm:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={SEARCH_PLACEHOLDERS[scope]}
            className="h-9 border-border/80 bg-muted/40 pl-9 text-sm shadow-none focus-visible:bg-white"
            aria-label="Rechercher dans la liste"
          />
        </div>
      ) : (
        <div className="hidden flex-1 sm:block" />
      )}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 text-muted-foreground"
        >
          <Bell className="size-4" />
        </Button>
        <div className="ml-1 flex size-8 items-center justify-center rounded-full gradient-brand text-xs font-semibold text-white">
          FP
        </div>
      </div>
    </header>
  );
}
