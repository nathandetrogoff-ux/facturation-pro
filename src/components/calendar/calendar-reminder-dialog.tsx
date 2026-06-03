"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { CalendarReminder } from "@/lib/calendar/calendar-types";
import { upsertCalendarReminder } from "@/lib/calendar/calendar-reminders-storage";

interface CalendarReminderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate: Date;
  onSaved?: () => void;
}

export function CalendarReminderDialog({
  open,
  onOpenChange,
  defaultDate,
  onSaved,
}: CalendarReminderDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [allDay, setAllDay] = useState(true);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTitle("");
      setDate(defaultDate.toISOString().slice(0, 10));
      setTime("");
      setAllDay(true);
      setDescription("");
      setError(null);
    }
  }, [open, defaultDate]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Le titre est obligatoire.");
      return;
    }
    if (!date) {
      setError("La date est obligatoire.");
      return;
    }

    const reminder: CalendarReminder = {
      id: crypto.randomUUID(),
      title: title.trim(),
      date,
      time: allDay ? undefined : time || undefined,
      description: description.trim() || undefined,
      allDay,
    };

    upsertCalendarReminder(reminder);
    onSaved?.();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nouveau rappel</DialogTitle>
          <DialogDescription>
            Créez un rappel manuel sur votre calendrier.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="reminder-title" className="text-sm font-medium">
              Titre *
            </label>
            <Input
              id="reminder-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Appeler le client…"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="reminder-date" className="text-sm font-medium">
                Date *
              </label>
              <Input
                id="reminder-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="reminder-time" className="text-sm font-medium">
                Heure
              </label>
              <Input
                id="reminder-time"
                type="time"
                value={time}
                disabled={allDay}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-indigo-600"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
            />
            Journée entière
          </label>
          <div className="space-y-2">
            <label htmlFor="reminder-desc" className="text-sm font-medium">
              Description
            </label>
            <Input
              id="reminder-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes optionnelles"
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit">Enregistrer</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
