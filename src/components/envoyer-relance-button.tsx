"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EnvoyerRelanceButtonProps {
  factureId: string;
  variant?: "button" | "compact";
  className?: string;
}

export function EnvoyerRelanceButton({
  factureId,
  variant = "button",
  className,
}: EnvoyerRelanceButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function handleClick() {
    setFeedback(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/factures/${factureId}/relance`, {
          method: "POST",
        });
        const data = (await response.json()) as {
          error?: string;
          success?: boolean;
        };

        if (!response.ok) {
          setFeedback({
            type: "error",
            message: data.error ?? "Échec de l'envoi de la relance.",
          });
          return;
        }

        setFeedback({
          type: "success",
          message: "Relance envoyée au client.",
        });
        router.refresh();
      } catch {
        setFeedback({
          type: "error",
          message: "Erreur réseau lors de l'envoi.",
        });
      }
    });
  }

  return (
    <div className={cn("inline-flex flex-col items-start gap-1", className)}>
      <Button
        type="button"
        variant={variant === "compact" ? "ghost" : "outline"}
        size={variant === "compact" ? "icon" : "lg"}
        className={cn(
          variant === "compact" && "size-8 text-red-600 hover:bg-red-50 hover:text-red-700",
          variant === "button" &&
            "gap-2 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800",
        )}
        onClick={handleClick}
        disabled={isPending}
        aria-label="Envoyer une relance"
        title="Envoyer une relance"
      >
        <Mail className="size-4" />
        {variant === "button" ? (
          isPending ? "Envoi..." : "Envoyer une relance"
        ) : null}
      </Button>
      {feedback ? (
        <p
          className={cn(
            "text-xs",
            feedback.type === "success" ? "text-emerald-600" : "text-destructive",
          )}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
