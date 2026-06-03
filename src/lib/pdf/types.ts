export type DocumentPdfType = "devis" | "facture";

export interface DocumentPdfLigne {
  description: string;
  quantite: number;
  prixUnitaire: number;
  total: number;
}

export interface DocumentPdfTotaux {
  sousTotal: number;
  tva: number;
  totalTTC: number;
}

export interface DocumentPdfClient {
  nom: string;
  email?: string | null;
  adresse?: string | null;
  ville?: string | null;
}

export interface DocumentPdfData {
  type: DocumentPdfType;
  titre: string;
  numero: string;
  date: string;
  dateEcheance?: string;
  statut: string;
  client: DocumentPdfClient;
  lignes: DocumentPdfLigne[];
  totaux: DocumentPdfTotaux;
}
