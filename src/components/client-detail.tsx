import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Pencil, Phone } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  getFactureStatutAffiche,
  getFactureStatutVariant,
  isFactureEnRetard,
} from "@/lib/facture-retard";
import type { DevisStatut } from "@/lib/devis-statuts";
import { formatCurrency, formatDate } from "@/lib/format";

const devisStatutVariant: Record<string, "blue" | "green" | "orange" | "red"> = {
  Envoyé: "blue",
  Accepté: "green",
  "En attente": "orange",
  Refusé: "red",
  Facturé: "blue",
};

interface ClientDetailProps {
  client: {
    id: string;
    nom: string;
    email: string;
    telephone: string | null;
    adresse: string | null;
    ville: string | null;
    codePostal: string | null;
    devis: {
      id: string;
      numero: string;
      date: Date;
      montant: number;
      statut: string;
    }[];
    factures: {
      id: string;
      numero: string;
      date: Date;
      dateEcheance: Date;
      montant: number;
      statut: string;
    }[];
  };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ClientDetail({ client }: ClientDetailProps) {
  const adresseComplete = [
    client.adresse,
    [client.codePostal, client.ville].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-8">
      <PageHeader title={client.nom} description="Fiche client">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="lg" asChild>
            <Link href="/clients">
              <ArrowLeft className="size-4" />
              Retour
            </Link>
          </Button>
          <Button size="lg" asChild>
            <Link href={`/clients/${client.id}/modifier`}>
              <Pencil className="size-4" />
              Modifier
            </Link>
          </Button>
        </div>
      </PageHeader>

      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-card">
        <div className="flex items-start gap-4">
          <div className="gradient-brand flex size-14 shrink-0 items-center justify-center rounded-xl text-lg font-semibold text-white">
            {getInitials(client.nom)}
          </div>
          <dl className="grid flex-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                E-mail
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm">
                <Mail className="size-3.5 text-indigo-400" />
                <a
                  href={`mailto:${client.email}`}
                  className="font-medium text-primary hover:underline"
                >
                  {client.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Téléphone
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm font-medium text-foreground">
                <Phone className="size-3.5 text-indigo-400" />
                {client.telephone ?? "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Adresse
              </dt>
              <dd className="mt-1 flex items-start gap-2 text-sm font-medium text-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-indigo-400" />
                {adresseComplete || "—"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border/80 bg-card shadow-card">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-semibold text-foreground">
              Devis ({client.devis.length})
            </h2>
          </div>
          {client.devis.length === 0 ? (
            <p className="px-6 py-8 text-sm text-muted-foreground">
              Aucun devis pour ce client.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {client.devis.map((devis) => (
                <li
                  key={devis.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <Link
                      href={`/devis/${devis.id}`}
                      className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                      {devis.numero}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(devis.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">
                      {formatCurrency(devis.montant)}
                    </p>
                    <StatusBadge
                      label={devis.statut}
                      variant={
                        devisStatutVariant[devis.statut as DevisStatut] ??
                        "blue"
                      }
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border/80 bg-card shadow-card">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-semibold text-foreground">
              Factures ({client.factures.length})
            </h2>
          </div>
          {client.factures.length === 0 ? (
            <p className="px-6 py-8 text-sm text-muted-foreground">
              Aucune facture pour ce client.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {client.factures.map((facture) => {
                const enRetard = isFactureEnRetard(
                  facture.dateEcheance,
                  facture.statut,
                );
                const statutAffiche = getFactureStatutAffiche(
                  facture.statut,
                  enRetard,
                );
                const statutVariant = getFactureStatutVariant(
                  facture.statut,
                  enRetard,
                );

                return (
                  <li
                    key={facture.id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div>
                      <Link
                        href={`/factures/${facture.id}`}
                        className="text-sm font-medium text-indigo-600 hover:underline"
                      >
                        {facture.numero}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Éch. {formatDate(facture.dateEcheance)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCurrency(facture.montant)}
                      </p>
                      <StatusBadge
                        label={statutAffiche}
                        variant={statutVariant}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
