"use client";

import React, { useMemo, useState } from "react";
import { Calendar as CalendarIcon, List, ChevronLeft, ChevronRight } from "lucide-react";
import { EventItemCard } from "@/components/content/ContentCards";
import { clsx } from "clsx";

export interface PublicEventItem {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string | null;
  startAt: string;
  endAt: string | null;
  isAllDay: boolean;
  eventStatus: string;
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function AgendaCalendar({ events }: { events: PublicEventItem[] }) {
  const [view, setView] = useState<"list" | "calendar">("list");
  const initialDate = events[0] ? new Date(events[0].startAt) : new Date();
  const [cursorYear, setCursorYear] = useState(initialDate.getUTCFullYear());
  const [cursorMonth, setCursorMonth] = useState(initialDate.getUTCMonth());

  const parsedEvents = useMemo(
    () =>
      events.map((e) => ({
        ...e,
        startDateObj: new Date(e.startAt),
        endDateObj: e.endAt ? new Date(e.endAt) : null,
      })),
    [events],
  );

  const daysInMonth = new Date(Date.UTC(cursorYear, cursorMonth + 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(cursorYear, cursorMonth, 1)).getUTCDay();

  const eventsByDay = useMemo(() => {
    const map = new Map<number, typeof parsedEvents>();
    for (const ev of parsedEvents) {
      if (
        ev.startDateObj.getUTCFullYear() === cursorYear &&
        ev.startDateObj.getUTCMonth() === cursorMonth
      ) {
        const day = ev.startDateObj.getUTCDate();
        const existing = map.get(day) ?? [];
        existing.push(ev);
        map.set(day, existing);
      }
    }
    return map;
  }, [parsedEvents, cursorYear, cursorMonth]);

  function prevMonth() {
    if (cursorMonth === 0) {
      setCursorMonth(11);
      setCursorYear((y) => y - 1);
    } else {
      setCursorMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (cursorMonth === 11) {
      setCursorMonth(0);
      setCursorYear((y) => y + 1);
    } else {
      setCursorMonth((m) => m + 1);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-border bg-white p-1">
          <button
            type="button"
            onClick={() => setView("list")}
            className={clsx(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors",
              view === "list"
                ? "bg-brand-700 text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Daftar Kegiatan</span>
          </button>
          <button
            type="button"
            onClick={() => setView("calendar")}
            className={clsx(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors",
              view === "calendar"
                ? "bg-brand-700 text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            <span>Tampilan Kalender</span>
          </button>
        </div>
      </div>

      {view === "list" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {parsedEvents.map((ev) => (
            <EventItemCard
              key={ev.id}
              item={{
                ...ev,
                startAt: ev.startDateObj,
                endAt: ev.endDateObj,
              }}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-border bg-brand-50 px-5 py-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              {MONTH_NAMES[cursorMonth]} {cursorYear}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={prevMonth}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white hover:bg-brand-100"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={nextMonth}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white hover:bg-brand-100"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-border bg-surface text-center text-xs font-semibold text-ink-muted">
            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="min-h-24 border-b border-r border-border bg-slate-50/40 p-2"
              />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayEvents = eventsByDay.get(day) ?? [];
              return (
                <div
                  key={day}
                  className="min-h-24 border-b border-r border-border p-2"
                >
                  <span className="text-xs font-semibold text-ink-muted">{day}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded bg-brand-100 px-1.5 py-1 text-[11px] font-medium text-brand-900"
                        title={ev.title}
                      >
                        <p className="line-clamp-2">{ev.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
