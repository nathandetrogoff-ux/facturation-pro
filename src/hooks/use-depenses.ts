"use client";

import { useCallback, useSyncExternalStore } from "react";

import type { Depense } from "@/lib/depenses";
import {
  DEPENSES_STORAGE_KEY,
  DEPENSES_UPDATED_EVENT,
  parseDepensesFromRaw,
} from "@/lib/depenses-storage";

const EMPTY_SNAPSHOT: Depense[] = [];

let cachedRaw: string | null | undefined;
let cachedSnapshot: Depense[] = EMPTY_SNAPSHOT;

function sortDepenses(depenses: Depense[]): Depense[] {
  if (depenses.length === 0) {
    return EMPTY_SNAPSHOT;
  }

  return [...depenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

function invalidateSnapshotCache() {
  cachedRaw = undefined;
}

function readRawFromStorage(): string {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    return window.localStorage.getItem(DEPENSES_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getSnapshot(): Depense[] {
  const raw = readRawFromStorage();

  if (cachedRaw !== undefined && raw === cachedRaw) {
    return cachedSnapshot;
  }

  cachedRaw = raw;
  cachedSnapshot = sortDepenses(parseDepensesFromRaw(raw || null));
  return cachedSnapshot;
}

function getServerSnapshot(): Depense[] {
  return EMPTY_SNAPSHOT;
}

function subscribe(onStoreChange: () => void) {
  const handleUpdate = () => {
    invalidateSnapshotCache();
    onStoreChange();
  };

  window.addEventListener(DEPENSES_UPDATED_EVENT, handleUpdate);
  window.addEventListener("storage", handleUpdate);
  return () => {
    window.removeEventListener(DEPENSES_UPDATED_EVENT, handleUpdate);
    window.removeEventListener("storage", handleUpdate);
  };
}

export function useDepenses() {
  const depenses = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const refresh = useCallback(() => {
    invalidateSnapshotCache();
    window.dispatchEvent(new Event(DEPENSES_UPDATED_EVENT));
  }, []);

  return { depenses, refresh };
}
