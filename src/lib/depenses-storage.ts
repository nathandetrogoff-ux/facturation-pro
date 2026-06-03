import type { Depense } from "@/lib/depenses";

export const DEPENSES_STORAGE_KEY = "facturapro-depenses";
export const DEPENSES_UPDATED_EVENT = "facturapro-depenses-updated";

function isBrowser() {
  return typeof window !== "undefined";
}

function notifyDepensesUpdated() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(DEPENSES_UPDATED_EVENT));
}

export function parseDepensesFromRaw(raw: string | null): Depense[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Depense =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Depense).id === "string" &&
        typeof (item as Depense).date === "string",
    );
  } catch {
    return [];
  }
}

function readStorage(): Depense[] {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(DEPENSES_STORAGE_KEY);
    return parseDepensesFromRaw(raw);
  } catch {
    return [];
  }
}

function writeStorage(depenses: Depense[]): boolean {
  if (!isBrowser()) {
    return false;
  }

  try {
    window.localStorage.setItem(DEPENSES_STORAGE_KEY, JSON.stringify(depenses));
    notifyDepensesUpdated();
    return true;
  } catch {
    return false;
  }
}

export function listerDepenses(): Depense[] {
  return readStorage().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function getDepenseById(id: string): Depense | undefined {
  return readStorage().find((d) => d.id === id);
}

export function enregistrerDepense(depense: Depense): boolean {
  const depenses = readStorage();
  const index = depenses.findIndex((d) => d.id === depense.id);

  if (index >= 0) {
    depenses[index] = depense;
  } else {
    depenses.push(depense);
  }

  return writeStorage(depenses);
}

export function supprimerDepense(id: string): boolean {
  const depenses = readStorage().filter((d) => d.id !== id);
  return writeStorage(depenses);
}

export function genererDepenseId() {
  return `dep-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
