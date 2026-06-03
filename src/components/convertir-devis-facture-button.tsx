"use client";

import { useTransition } from "react";
import { FileInput } from "lucide-react";

import { convertirDevisEnFacture } from "@/app/actions/devis";
import { Button } from "@/components/ui/button";

interface ConvertirDevisFactureButtonProps {
  devisId: string;
}

export function ConvertirDevisFactureButton({
  devisId,
}: ConvertirDevisFactureButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleConvert() {
    startTransition(async () => {
      await convertirDevisEnFacture(devisId);
    });
  }

  return (
    <Button
      type="button"
      size="lg"
      className="gap-2"
      onClick={handleConvert}
      disabled={isPending}
    >
      <FileInput className="size-4" />
      {isPending ? "Conversion..." : "Convertir en facture"}
    </Button>
  );
}
