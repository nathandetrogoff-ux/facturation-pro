"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type DashboardSearchScope = "clients" | "factures" | "devis" | null;

function scopeFromPath(pathname: string): DashboardSearchScope {
  if (pathname === "/clients") return "clients";
  if (pathname === "/factures") return "factures";
  if (pathname === "/devis") return "devis";
  return null;
}

interface DashboardSearchContextValue {
  query: string;
  setQuery: (query: string) => void;
  scope: DashboardSearchScope;
}

const DashboardSearchContext =
  createContext<DashboardSearchContextValue | null>(null);

export function DashboardSearchProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const scope = useMemo(() => scopeFromPath(pathname), [pathname]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setQuery("");
  }, [pathname]);

  const value = useMemo(
    () => ({ query, setQuery, scope }),
    [query, scope],
  );

  return (
    <DashboardSearchContext.Provider value={value}>
      {children}
    </DashboardSearchContext.Provider>
  );
}

export function useDashboardSearch() {
  const context = useContext(DashboardSearchContext);
  if (!context) {
    throw new Error(
      "useDashboardSearch doit être utilisé dans DashboardSearchProvider",
    );
  }
  return context;
}
