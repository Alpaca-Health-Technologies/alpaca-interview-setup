"use client";

import { addDays, startOfWeek } from "date-fns";
import { useMemo } from "react";

import {
  useAppointments,
  useClients,
  useTherapists,
} from "../lib/hooks";
import { formatDate, formatTime, sameLocalDay } from "../lib/format";
import type { Appointment } from "../lib/types";

interface Props {
  weekStart?: Date;
  onSelectAppointment: (appointment: Appointment) => void;
  onCreateAt: (day: Date) => void;
}

export function Calendar({ weekStart, onSelectAppointment, onCreateAt }: Props) {
  const appts = useAppointments();
  const therapists = useTherapists();
  const clients = useClients();

  const days = useMemo(() => {
    const start = startOfWeek(weekStart ?? new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [weekStart]);

  const therapistById = useMemo(
    () => new Map((therapists.data ?? []).map((t) => [t.id, t])),
    [therapists.data],
  );
  const clientById = useMemo(
    () => new Map((clients.data ?? []).map((c) => [c.id, c])),
    [clients.data],
  );

  if (appts.isLoading) {
    return <div className="p-8 text-slate-500">Loading schedule…</div>;
  }
  if (appts.error) {
    return (
      <div className="p-8 text-red-600">
        Failed to load appointments: {String(appts.error)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
      {days.map((day) => {
        const dayAppts = (appts.data ?? []).filter((a) =>
          sameLocalDay(a.start_time, day),
        );
        return (
          <div key={day.toISOString()} className="bg-white min-h-[420px] flex flex-col">
            <button
              type="button"
              onClick={() => onCreateAt(day)}
              className="text-left px-3 py-2 border-b border-slate-100 hover:bg-slate-50"
            >
              <div className="text-xs uppercase tracking-wide text-slate-500">
                {formatDate(day.toISOString())}
              </div>
              <div className="text-xs text-slate-400">+ new appointment</div>
            </button>
            <div className="flex-1 p-2 space-y-2">
              {dayAppts.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onSelectAppointment(a)}
                  className="w-full text-left rounded-md border border-slate-200 px-2 py-1.5 hover:border-slate-400 hover:bg-slate-50"
                >
                  <div className="text-xs font-medium text-slate-900">
                    {formatTime(a.start_time)} – {formatTime(a.end_time)}
                  </div>
                  <div className="text-xs text-slate-700">
                    {clientById.get(a.client_id)?.name ?? "Unknown client"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {therapistById.get(a.therapist_id)?.name ?? "—"}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
