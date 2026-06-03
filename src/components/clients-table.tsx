"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Eye, Mail, MapPin } from "lucide-react";

import { ClientRowActions } from "@/components/client-row-actions";
import { useDashboardSearch } from "@/components/dashboard-search-context";
import { matchesSearch } from "@/lib/search";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";

export interface Client {
  id: string;
  name: string;
  email: string;
  city: string;
  phone?: string;
  postalCode?: string;
}

interface ClientsTableProps {
  clients: Client[];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function NoSearchResults() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center text-sm text-muted-foreground">
      Aucun résultat pour cette recherche.
    </div>
  );
}

export function ClientsTable({ clients }: ClientsTableProps) {
  const { query } = useDashboardSearch();

  const filteredClients = useMemo(() => {
    if (!query.trim()) return clients;
    return clients.filter((client) =>
      matchesSearch(
        query,
        client.name,
        client.email,
        client.city,
        client.phone,
        client.postalCode,
      ),
    );
  }, [clients, query]);

  if (filteredClients.length === 0) {
    return <NoSearchResults />;
  }

  return (
    <DataTable minWidth="800px">
      <DataTableHead>
        <DataTableHeaderCell>Client</DataTableHeaderCell>
        <DataTableHeaderCell>Email</DataTableHeaderCell>
        <DataTableHeaderCell>Ville</DataTableHeaderCell>
        <DataTableHeaderCell>Téléphone</DataTableHeaderCell>
        <DataTableHeaderCell align="right">Actions</DataTableHeaderCell>
      </DataTableHead>
      <DataTableBody>
        {filteredClients.map((client, index) => (
          <DataTableRow key={client.id} index={index}>
            <DataTableCell>
              <div className="flex items-center gap-3">
                <div className="gradient-brand flex size-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold text-white">
                  {getInitials(client.name)}
                </div>
                <Link
                  href={`/clients/${client.id}`}
                  className="font-medium text-indigo-600 hover:underline"
                >
                  {client.name}
                </Link>
              </div>
            </DataTableCell>
            <DataTableCell>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-3.5 shrink-0 text-indigo-400" />
                <a
                  href={`mailto:${client.email}`}
                  className="transition-colors hover:text-primary"
                >
                  {client.email}
                </a>
              </div>
            </DataTableCell>
            <DataTableCell>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-indigo-400" />
                {client.city}
              </div>
            </DataTableCell>
            <DataTableCell className="font-medium text-foreground/80">
              {client.phone ?? "—"}
            </DataTableCell>
            <DataTableCell className="whitespace-nowrap text-right">
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0"
                  asChild
                >
                  <Link
                    href={`/clients/${client.id}`}
                    aria-label="Voir le client"
                  >
                    <Eye className="size-4" />
                  </Link>
                </Button>
                <ClientRowActions
                  clientId={client.id}
                  clientName={client.name}
                />
              </div>
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}
