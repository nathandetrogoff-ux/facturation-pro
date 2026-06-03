"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { deleteClient } from "@/app/actions/clients";
import { Button } from "@/components/ui/button";

interface ClientRowActionsProps {
  clientId: string;
  clientName: string;
}

export function ClientRowActions({
  clientId,
  clientName,
}: ClientRowActionsProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function handleDelete() {
    setMenuOpen(false);
    if (
      !window.confirm(
        `Supprimer le client « ${clientName} » ? Ses devis et factures associés seront également supprimés. Cette action est irréversible.`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      await deleteClient(clientId);
      router.refresh();
    });
  }

  return (
    <div className="relative inline-flex shrink-0" ref={menuRef}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground hover:text-foreground"
        aria-label="Plus d'actions"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
        disabled={isPending}
      >
        <MoreHorizontal className="size-4" />
      </Button>

      {menuOpen ? (
        <div
          className="absolute right-0 top-full z-50 mt-1 min-w-[180px] overflow-hidden rounded-lg border border-border bg-card py-1 shadow-lg"
          role="menu"
        >
          <Link
            href={`/clients/${clientId}/modifier`}
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-muted"
            onClick={() => setMenuOpen(false)}
          >
            <Pencil className="size-4 text-muted-foreground" />
            Modifier
          </Link>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
            onClick={handleDelete}
            disabled={isPending}
          >
            <Trash2 className="size-4" />
            Supprimer
          </button>
        </div>
      ) : null}
    </div>
  );
}
