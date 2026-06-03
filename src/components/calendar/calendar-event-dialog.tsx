"use client";

import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ExternalLink, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CALENDAR_EVENT_META,
  type CalendarEvent,
} from "@/lib/calendar/calendar-types";
import { deleteCalendarReminder } from "@/lib/calendar/calendar-reminders-storage";
import { formatCurrency } from "@/lib/format";

interface CalendarEventDialogProps {
  event: CalendarEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReminderDeleted?: () => void;
}

export function CalendarEventDialog({
  event,
  open,
  onOpenChange,
  onReminderDeleted,
}: CalendarEventDialogProps) {
  if (!event) return null;

  const meta = CALENDAR_EVENT_META[event.resource.type];
  const isReminder = event.resource.type === "rappel";

  function handleDeleteReminder() {
    if (!event?.resource.reminderId) return;
    if (!window.confirm("Supprimer ce rappel ?")) return;
    deleteCalendarReminder(event.resource.reminderId);
    onReminderDeleted?.();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: meta.border }}
            />
            {event.title}
          </DialogTitle>
          <DialogDescription>{meta.label}</DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Date</dt>
            <dd className="font-medium">
              {format(event.start, "EEEE d MMMM yyyy", { locale: fr })}
              {!event.allDay
                ? ` — ${format(event.start, "HH:mm", { locale: fr })}`
                : null}
            </dd>
          </div>
          {event.resource.subtitle ? (
            <div>
              <dt className="text-muted-foreground">
                {event.resource.type === "facture-echeance"
                  ? "Client"
                  : event.resource.type === "devis-expiration"
                    ? "Client"
                    : "Fournisseur"}
              </dt>
              <dd className="font-medium">{event.resource.subtitle}</dd>
            </div>
          ) : null}
          {event.resource.montant != null ? (
            <div>
              <dt className="text-muted-foreground">Montant</dt>
              <dd className="font-medium tabular-nums">
                {formatCurrency(event.resource.montant)}
              </dd>
            </div>
          ) : null}
          {event.resource.statut ? (
            <div>
              <dt className="text-muted-foreground">Statut</dt>
              <dd className="font-medium">{event.resource.statut}</dd>
            </div>
          ) : null}
          {event.resource.description ? (
            <div>
              <dt className="text-muted-foreground">Description</dt>
              <dd>{event.resource.description}</dd>
            </div>
          ) : null}
        </dl>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          {isReminder ? (
            <Button
              type="button"
              variant="outline"
              className="gap-2 text-destructive"
              onClick={handleDeleteReminder}
            >
              <Trash2 className="size-4" />
              Supprimer
            </Button>
          ) : null}
          {event.resource.href ? (
            <Button type="button" className="gap-2" asChild>
              <Link href={event.resource.href}>
                <ExternalLink className="size-4" />
                Voir le détail
              </Link>
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
