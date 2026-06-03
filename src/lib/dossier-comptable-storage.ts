export const COMPTABLE_STORAGE_KEY = "facturapro-comptable-infos";
export const DOSSIER_HISTORIQUE_STORAGE_KEY = "facturapro-dossier-historique";
export const DOSSIER_STORAGE_UPDATED_EVENT = "facturapro-dossier-storage-updated";

export interface ComptableInfos {
  nom: string;
  email: string;
  telephone?: string;
}

export const ENTREPRISE_STORAGE_KEY = "facturapro-entreprise-infos";

export interface EntrepriseUserInfo {
  nom: string;
  siret?: string;
}

export function readEntrepriseUserInfo(): EntrepriseUserInfo {
  if (!isBrowser()) {
    return { nom: "FacturaPro" };
  }
  try {
    const raw = window.localStorage.getItem(ENTREPRISE_STORAGE_KEY);
    if (!raw) return { nom: "FacturaPro" };
    const parsed = JSON.parse(raw) as EntrepriseUserInfo;
    return {
      nom: parsed.nom?.trim() || "FacturaPro",
      siret: parsed.siret?.trim() || undefined,
    };
  } catch {
    return { nom: "FacturaPro" };
  }
}

export type DossierEnvoiStatut = "envoye" | "echec";

export interface DossierHistoriqueEntry {
  id: string;
  dateEnvoi: string;
  periodeDebut: string;
  periodeFin: string;
  comptableNom: string;
  comptableEmail: string;
  statut: DossierEnvoiStatut;
  message?: string;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function notifyUpdated() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(DOSSIER_STORAGE_UPDATED_EVENT));
}

export function readComptableInfos(): ComptableInfos | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(COMPTABLE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ComptableInfos;
    if (!parsed?.email?.trim() || !parsed?.nom?.trim()) return null;
    return {
      nom: parsed.nom.trim(),
      email: parsed.email.trim(),
      telephone: parsed.telephone?.trim() || undefined,
    };
  } catch {
    return null;
  }
}

export function saveComptableInfos(infos: ComptableInfos): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(
      COMPTABLE_STORAGE_KEY,
      JSON.stringify({
        nom: infos.nom.trim(),
        email: infos.email.trim(),
        telephone: infos.telephone?.trim() || "",
      }),
    );
    notifyUpdated();
    return true;
  } catch {
    return false;
  }
}

export function readDossierHistorique(): DossierHistoriqueEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(DOSSIER_HISTORIQUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DossierHistoriqueEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as DossierHistoriqueEntry).id === "string",
    );
  } catch {
    return [];
  }
}

export function appendDossierHistorique(entry: DossierHistoriqueEntry) {
  if (!isBrowser()) return false;
  try {
    const existing = readDossierHistorique();
    const next = [entry, ...existing].slice(0, 50);
    window.localStorage.setItem(
      DOSSIER_HISTORIQUE_STORAGE_KEY,
      JSON.stringify(next),
    );
    notifyUpdated();
    return true;
  } catch {
    return false;
  }
}
