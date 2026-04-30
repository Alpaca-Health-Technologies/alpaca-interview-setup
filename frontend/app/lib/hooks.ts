"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api } from "./api";
import type {
  Appointment,
  AppointmentCreateInput,
  AppointmentUpdateInput,
  Client,
  Therapist,
} from "./types";

const APPOINTMENTS_KEY = ["appointments"] as const;

export function useTherapists() {
  return useQuery({
    queryKey: ["therapists"],
    queryFn: () => api.get<Therapist[]>("/therapists"),
  });
}

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: () => api.get<Client[]>("/clients"),
  });
}

export function useAppointments() {
  return useQuery({
    queryKey: APPOINTMENTS_KEY,
    queryFn: () => api.get<Appointment[]>("/appointments"),
  });
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AppointmentCreateInput) =>
      api.post<Appointment>("/appointments", input),
    onSuccess: (created) => {
      qc.setQueryData<Appointment[]>(APPOINTMENTS_KEY, (old) =>
        old ? [...old, created] : [created],
      );
    },
  });
}

export function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...patch }: AppointmentUpdateInput) =>
      api.patch<Appointment>(`/appointments/${id}`, patch),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: APPOINTMENTS_KEY });
      const previous = qc.getQueryData<Appointment[]>(APPOINTMENTS_KEY);
      qc.setQueryData<Appointment[]>(APPOINTMENTS_KEY, (old) =>
        old?.map((a) => (a.id === input.id ? { ...a, ...input } : a)) ?? [],
      );
      return { previous };
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.previous) qc.setQueryData(APPOINTMENTS_KEY, ctx.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: APPOINTMENTS_KEY });
    },
  });
}

export function useDeleteAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.del<void>(`/appointments/${id}`),
    onSuccess: (_void, id) => {
      qc.setQueryData<Appointment[]>(APPOINTMENTS_KEY, (old) =>
        old?.filter((a) => a.id !== id) ?? [],
      );
    },
  });
}
