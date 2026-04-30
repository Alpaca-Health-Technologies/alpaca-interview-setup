"use client";

import { addHours, format } from "date-fns";
import { useEffect, useState } from "react";

import {
  useCreateAppointment,
  useDeleteAppointment,
  useTherapists,
  useClients,
  useUpdateAppointment,
} from "../lib/hooks";
import {
  formatDateTimeLocalInput,
  localInputToUtcIso,
} from "../lib/format";
import type { Appointment, AppointmentStatus } from "../lib/types";

type Mode =
  | { kind: "closed" }
  | { kind: "create"; defaultDay: Date }
  | { kind: "edit"; appointment: Appointment };

interface Props {
  mode: Mode;
  onClose: () => void;
}

interface FormState {
  therapist_id: number | "";
  client_id: number | "";
  start_time: string; // datetime-local format
  end_time: string;
  status: AppointmentStatus;
  notes: string;
}

function initialState(mode: Mode): FormState {
  if (mode.kind === "edit") {
    return {
      therapist_id: mode.appointment.therapist_id,
      client_id: mode.appointment.client_id,
      start_time: formatDateTimeLocalInput(mode.appointment.start_time),
      end_time: formatDateTimeLocalInput(mode.appointment.end_time),
      status: mode.appointment.status,
      notes: mode.appointment.notes,
    };
  }
  if (mode.kind === "create") {
    const start = new Date(mode.defaultDay);
    start.setHours(15, 0, 0, 0);
    return {
      therapist_id: "",
      client_id: "",
      start_time: format(start, "yyyy-MM-dd'T'HH:mm"),
      end_time: format(addHours(start, 1), "yyyy-MM-dd'T'HH:mm"),
      status: "scheduled",
      notes: "",
    };
  }
  return {
    therapist_id: "",
    client_id: "",
    start_time: "",
    end_time: "",
    status: "scheduled",
    notes: "",
  };
}

export function AppointmentDrawer({ mode, onClose }: Props) {
  const therapists = useTherapists();
  const clients = useClients();
  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();
  const deleteMutation = useDeleteAppointment();

  const [form, setForm] = useState<FormState>(() => initialState(mode));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initialState(mode));
    setError(null);
  }, [mode]);

  if (mode.kind === "closed") return null;

  const isEdit = mode.kind === "edit";
  const submitting =
    createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.therapist_id === "" || form.client_id === "") {
      setError("Pick a therapist and a client.");
      return;
    }
    const start_time = localInputToUtcIso(form.start_time);
    const end_time = localInputToUtcIso(form.end_time);
    try {
      if (mode.kind === "edit") {
        await updateMutation.mutateAsync({
          id: mode.appointment.id,
          therapist_id: Number(form.therapist_id),
          client_id: Number(form.client_id),
          start_time,
          end_time,
          status: form.status,
          notes: form.notes,
        });
      } else {
        await createMutation.mutateAsync({
          therapist_id: Number(form.therapist_id),
          client_id: Number(form.client_id),
          start_time,
          end_time,
          notes: form.notes,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (mode.kind !== "edit") return;
    try {
      await deleteMutation.mutateAsync(mode.appointment.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex">
      <div
        className="flex-1 bg-slate-900/30"
        onClick={onClose}
        aria-label="Close drawer"
      />
      <aside className="w-[420px] max-w-full bg-white shadow-xl border-l border-slate-200 flex flex-col">
        <header className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold">
            {isEdit ? "Edit appointment" : "New appointment"}
          </h2>
          <p className="text-xs text-slate-500">
            Times shown in your local timezone.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <Field label="Therapist">
            <select
              className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
              value={form.therapist_id}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  therapist_id: e.target.value === "" ? "" : Number(e.target.value),
                }))
              }
              required
            >
              <option value="">Select therapist…</option>
              {(therapists.data ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Client">
            <select
              className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
              value={form.client_id}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  client_id: e.target.value === "" ? "" : Number(e.target.value),
                }))
              }
              required
            >
              <option value="">Select client…</option>
              {(clients.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts">
              <input
                type="datetime-local"
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
                value={form.start_time}
                onChange={(e) =>
                  setForm((f) => ({ ...f, start_time: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="Ends">
              <input
                type="datetime-local"
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
                value={form.end_time}
                onChange={(e) =>
                  setForm((f) => ({ ...f, end_time: e.target.value }))
                }
                required
              />
            </Field>
          </div>

          {isEdit && (
            <Field label="Status">
              <select
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as AppointmentStatus,
                  }))
                }
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="canceled">Canceled</option>
              </select>
            </Field>
          )}

          <Field label="Notes">
            <textarea
              className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm min-h-[80px]"
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
            />
          </Field>

          {error && <div className="text-sm text-red-600">{error}</div>}
        </form>

        <footer className="px-5 py-3 border-t border-slate-200 flex items-center justify-between">
          {isEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="text-sm px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={submitting}
              className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isEdit ? "Save changes" : "Create"}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs font-medium text-slate-700 mb-1">{label}</div>
      {children}
    </label>
  );
}
