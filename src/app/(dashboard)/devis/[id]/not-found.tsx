import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function DevisNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Devis introuvable</h1>
      <p className="max-w-md text-muted-foreground">
        Ce devis n&apos;existe pas ou a été supprimé.
      </p>
      <Button asChild>
        <Link href="/devis">Retour aux devis</Link>
      </Button>
    </div>
  );
}
