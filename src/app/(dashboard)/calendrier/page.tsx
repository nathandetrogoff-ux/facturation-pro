import { CalendarPage } from "@/components/calendar-page";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CalendrierRoutePage() {
  try {
    const [factures, devis] = await Promise.all([
      prisma.facture.findMany({
        select: {
          id: true,
          numero: true,
          montant: true,
          statut: true,
          dateEcheance: true,
          client: { select: { nom: true } },
        },
        orderBy: { dateEcheance: "asc" },
      }),
      prisma.devis.findMany({
        select: {
          id: true,
          numero: true,
          montant: true,
          statut: true,
          date: true,
          client: { select: { nom: true } },
        },
        orderBy: { date: "desc" },
      }),
    ]);

    const factureRows = factures.map((facture) => ({
      id: facture.id,
      numero: facture.numero,
      client: facture.client.nom,
      montant: facture.montant,
      statut: facture.statut,
      dateEcheance: facture.dateEcheance.toISOString().slice(0, 10),
    }));

    const devisRows = devis.map((item) => ({
      id: item.id,
      numero: item.numero,
      client: item.client.nom,
      montant: item.montant,
      statut: item.statut,
      date: item.date.toISOString().slice(0, 10),
    }));

    return <CalendarPage factures={factureRows} devis={devisRows} />;
  } catch {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
        <p className="text-sm font-medium text-destructive">
          Impossible de charger les données du calendrier.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Vérifiez la connexion à la base de données et réessayez.
        </p>
      </div>
    );
  }
}
