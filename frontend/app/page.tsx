"use client";

import { addDays, format, startOfWeek } from "date-fns";
import { useState } from "react";

import { AppointmentDrawer } from "./components/AppointmentDrawer";
import { Calendar } from "./components/Calendar";
import type { Appointment } from "./lib/types";

type DrawerMode =
  | { kind: "closed" }
  | { kind: "create"; defaultDay: Date }
  | { kind: "edit"; appointment: Appointment };

export default function Home() {
  const [weekStart, setWeekStart] = useState<Date>(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [mode, setMode] = useState<DrawerMode>({ kind: "closed" });

  const weekLabel = `${format(weekStart, "MMM d")} – ${format(addDays(weekStart, 6), "MMM d, yyyy")}`;

  return (
    <main className="max-w-6xl mx-auto p-6">
      <header className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold">Bay Area ABA — Schedule</h1>
          <p className="text-sm text-slate-500">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, -7))}
            className="text-sm px-2.5 py-1 rounded-md border border-slate-300 hover:bg-slate-50"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() =>
              setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
            }
            className="text-sm px-2.5 py-1 rounded-md border border-slate-300 hover:bg-slate-50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, 7))}
            className="text-sm px-2.5 py-1 rounded-md border border-slate-300 hover:bg-slate-50"
          >
            Next →
          </button>
          <button
            type="button"
            onClick={() => setMode({ kind: "create", defaultDay: new Date() })}
            className="text-sm px-3 py-1 rounded-md bg-slate-900 text-white hover:bg-slate-800"
          >
            + New
          </button>
        </div>
      </header>

      <Calendar
        weekStart={weekStart}
        onSelectAppointment={(a) => setMode({ kind: "edit", appointment: a })}
        onCreateAt={(day) => setMode({ kind: "create", defaultDay: day })}
      />

      <AppointmentDrawer
        mode={mode}
        onClose={() => setMode({ kind: "closed" })}
      />
    </main>
  );
}
