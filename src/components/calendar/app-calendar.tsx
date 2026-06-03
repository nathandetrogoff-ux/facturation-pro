"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
} from "date-fns";
import { Loader2 } from "lucide-react";
import { Calendar, Views, type SlotInfo } from "react-big-calendar";

import { CalendarEventDialog } from "@/components/calendar/calendar-event-dialog";
import { CalendarFiltersPanel } from "@/components/calendar/calendar-filters";
import { CalendarSubscribePanel } from "@/components/calendar/calendar-subscribe-panel";
import { CalendarMini } from "@/components/calendar/calendar-mini";
import { CalendarReminderDialog } from "@/components/calendar/calendar-reminder-dialog";
import { CalendarToolbar } from "@/components/calendar/calendar-toolbar";
import { CalendarYearView } from "@/components/calendar/calendar-year-view";
import { buildAllCalendarEvents, getDatesWithEvents } from "@/lib/calendar/calendar-events";
import { exportEventsToIcs } from "@/lib/calendar/calendar-ics";
import { calendarLocalizer } from "@/lib/calendar/calendar-localizer";
import {
  CALENDAR_EVENT_META,
  DEFAULT_CALENDAR_FILTERS,
  type CalendarDevisInput,
  type CalendarEvent,
  type CalendarFactureInput,
  type CalendarFilters,
  type CalendarViewMode,
} from "@/lib/calendar/calendar-types";
import { useCalendarReminders } from "@/hooks/use-calendar-reminders";
import { useDepenses } from "@/hooks/use-depenses";
import { cn } from "@/lib/utils";

import "./calendar-rbc.css";

const RBC_MESSAGES = {
  date: "Date",
  time: "Heure",
  event: "Événement",
  allDay: "Journée",
  week: "Semaine",
  work_week: "Semaine",
  day: "Jour",
  month: "Mois",
  previous: "Précédent",
  next: "Suivant",
  yesterday: "Hier",
  tomorrow: "Demain",
  today: "Aujourd'hui",
  agenda: "Agenda",
  noEventsInRange: "Aucun événement sur cette période.",
  showMore: (total: number) => `+${total} de plus`,
};

interface AppCalendarProps {
  factures: CalendarFactureInput[];
  devis: CalendarDevisInput[];
}

function navigateCalendarDate(
  date: Date,
  action: "PREV" | "NEXT" | "TODAY",
  view: CalendarViewMode,
) {
  if (action === "TODAY") return new Date();
  const delta = action === "PREV" ? -1 : 1;
  switch (view) {
    case "year":
      return addYears(date, delta);
    case "month":
      return addMonths(date, delta);
    case "week":
      return addWeeks(date, delta);
    case "day":
      return addDays(date, delta);
    default:
      return date;
  }
}

function mapViewToRbc(view: CalendarViewMode): (typeof Views)[keyof typeof Views] {
  if (view === "week") return Views.WEEK;
  if (view === "day") return Views.DAY;
  return Views.MONTH;
}

export function AppCalendar({ factures, devis }: AppCalendarProps) {
  const { depenses } = useDepenses();
  const { reminders, refresh: refreshReminders, isHydrated: remindersHydrated } =
    useCalendarReminders();
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [view, setView] = useState<CalendarViewMode>("month");
  const [filters, setFilters] = useState<CalendarFilters>(DEFAULT_CALENDAR_FILTERS);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [reminderDefaultDate, setReminderDefaultDate] = useState(() => new Date());
  const [miniMonth, setMiniMonth] = useState(() => new Date());

  const isLoading = !clientReady || !remindersHydrated;

  const events = useMemo(
    () =>
      buildAllCalendarEvents({
        factures,
        devis,
        depenses,
        reminders,
        filters,
      }),
    [factures, devis, depenses, reminders, filters],
  );

  const eventsForExport = useMemo(
    () =>
      buildAllCalendarEvents({
        factures,
        devis,
        depenses,
        reminders,
        filters: DEFAULT_CALENDAR_FILTERS, // export = tous les types
      }),
    [factures, devis, depenses, reminders],
  );

  const datesWithEvents = useMemo(() => getDatesWithEvents(events), [events]);

  const handleNavigate = useCallback(
    (action: "PREV" | "NEXT" | "TODAY") => {
      setCurrentDate((prev) => navigateCalendarDate(prev, action, view));
      if (view !== "year") {
        setMiniMonth((prev) => navigateCalendarDate(prev, action, view));
      }
    },
    [view],
  );

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setEventDialogOpen(true);
  }, []);

  const handleSelectSlot = useCallback((slot: SlotInfo) => {
    setReminderDefaultDate(slot.start);
    setReminderDialogOpen(true);
  }, []);

  const eventStyleGetter = useCallback((event: CalendarEvent) => {
    const meta = CALENDAR_EVENT_META[event.resource.type];
    return {
      style: {
        backgroundColor: meta.border,
        borderColor: meta.border,
        color: "#fff",
      },
    };
  }, []);

  const handleExportIcs = () => {
    exportEventsToIcs(
      eventsForExport,
      `facturapro-calendrier-${format(new Date(), "yyyy-MM-dd")}.ics`,
    );
  };

  const handleMiniSelect = (day: Date) => {
    setCurrentDate(day);
    setMiniMonth(day);
    if (view === "year") {
      setView("day");
    }
  };

  return (
    <div className="space-y-6">
      <CalendarToolbar
        date={currentDate}
        view={view}
        onViewChange={setView}
        onNavigate={handleNavigate}
      />

      <CalendarSubscribePanel
        onExportIcs={handleExportIcs}
        disabled={eventsForExport.length === 0}
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 space-y-4 lg:w-64">
          <CalendarMini
            focusDate={miniMonth}
            selectedDate={currentDate}
            datesWithEvents={datesWithEvents}
            onSelectDate={handleMiniSelect}
            onMonthChange={setMiniMonth}
          />
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-card">
            <CalendarFiltersPanel filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <div className="relative min-w-0 flex-1">
          {isLoading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-background/70 backdrop-blur-[1px]">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-indigo-500" />
                Chargement du calendrier…
              </div>
            </div>
          ) : null}

          <div
            key={view}
            className={cn(
              "facturapro-calendar facturapro-calendar-view-enter",
              view === "year" && "facturapro-calendar-year",
            )}
          >
            {view === "year" ? (
              <CalendarYearView
                date={currentDate}
                events={events}
                onSelectDay={(day) => {
                  setCurrentDate(day);
                  setView("day");
                }}
                onSelectEvent={handleSelectEvent}
              />
            ) : (
              <Calendar
                localizer={calendarLocalizer}
                culture="fr"
                events={events}
                view={mapViewToRbc(view)}
                date={currentDate}
                onNavigate={setCurrentDate}
                onView={() => {}}
                views={[Views.MONTH, Views.WEEK, Views.DAY]}
                messages={RBC_MESSAGES}
                selectable
                popup
                style={{ minHeight: 560 }}
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                eventPropGetter={eventStyleGetter}
              />
            )}
          </div>
        </div>
      </div>

      <CalendarEventDialog
        event={selectedEvent}
        open={eventDialogOpen}
        onOpenChange={setEventDialogOpen}
        onReminderDeleted={refreshReminders}
      />

      <CalendarReminderDialog
        open={reminderDialogOpen}
        onOpenChange={setReminderDialogOpen}
        defaultDate={reminderDefaultDate}
        onSaved={refreshReminders}
      />
    </div>
  );
}
