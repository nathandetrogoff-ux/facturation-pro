import {
  calculerTotaux,
  creerLigneVide,
  type LigneDevis,
} from "@/lib/devis";

export function serialiserDescriptionDevis(lignes: LigneDevis[]) {
  return JSON.stringify({
    lignes: lignes.map((ligne) => ({
      description: ligne.description,
      quantite: ligne.quantite,
      prixUnitaire: ligne.prixUnitaire,
      total: ligne.quantite * ligne.prixUnitaire,
    })),
    totaux: calculerTotaux(lignes),
  });
}

export function parserDescriptionDevis(
  description: string | null | undefined,
  montant: number,
) {
  if (description) {
    try {
      const data = JSON.parse(description) as {
        lignes?: Array<{
          description?: string;
          quantite?: number;
          prixUnitaire?: number;
        }>;
        totaux?: ReturnType<typeof calculerTotaux>;
      };

      if (data.lignes?.length) {
        const lignes: LigneDevis[] = data.lignes.map((ligne, index) => ({
          id: `ligne-${index}`,
          description: ligne.description ?? "",
          quantite: Number(ligne.quantite) || 0,
          prixUnitaire: Number(ligne.prixUnitaire) || 0,
        }));

        return {
          lignes,
          totaux: data.totaux ?? calculerTotaux(lignes),
        };
      }
    } catch {
      // Description texte simple (devis seed)
    }

    const ht = montant / 1.2;
    const lignes: LigneDevis[] = [
      {
        id: "ligne-0",
        description,
        quantite: 1,
        prixUnitaire: ht,
      },
    ];

    return { lignes, totaux: calculerTotaux(lignes) };
  }

  const lignes = [creerLigneVide()];
  return { lignes, totaux: calculerTotaux(lignes) };
}
