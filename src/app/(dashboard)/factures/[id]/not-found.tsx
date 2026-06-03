import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function FactureNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-foreground">
        Facture introuvable
      </h1>
      <p className="max-w-md text-muted-foreground">
        Cette facture n&apos;existe pas ou a été supprimée.
      </p>
      <Button asChild>
        <Link href="/factures">Retour aux factures</Link>
      </Button>
    </div>
  );
}
