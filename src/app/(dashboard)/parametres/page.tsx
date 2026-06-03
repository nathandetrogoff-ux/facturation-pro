import { PageHeader } from "@/components/page-header";
import { DashboardPanel } from "@/components/dashboard-panel";

export default function ParametresPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Paramètres"
        description="Configurez votre compte, votre entreprise et vos préférences."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <DashboardPanel title="Profil entreprise">
          <p className="mt-3 text-sm text-muted-foreground">
            Nom, adresse, SIRET et informations légales.
          </p>
        </DashboardPanel>
        <DashboardPanel title="Facturation">
          <p className="mt-3 text-sm text-muted-foreground">
            Numérotation, TVA, conditions de paiement et modèles.
          </p>
        </DashboardPanel>
      </div>
    </div>
  );
}
