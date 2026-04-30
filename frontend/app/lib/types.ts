// Hand-written API types. Keep these aligned with backend/schemas.py.
// We intentionally mirror the backend's snake_case and represent datetimes
// as ISO 8601 strings (the JSON wire format), not Date objects.

export type AppointmentStatus = "scheduled" | "completed" | "canceled";

export interface Therapist {
  id: number;
  name: string;
  email: string;
}

export interface Client {
  id: number;
  name: string;
}

export interface Appointment {
  id: number;
  therapist_id: number;
  client_id: number;
  start_time: string; // ISO 8601, UTC
  end_time: string; // ISO 8601, UTC
  status: AppointmentStatus;
  notes: string;
}

export interface AppointmentCreateInput {
  therapist_id: number;
  client_id: number;
  start_time: string;
  end_time: string;
  notes?: string;
}

export interface AppointmentUpdateInput {
  id: number;
  therapist_id?: number;
  client_id?: number;
  start_time?: string;
  end_time?: string;
  status?: AppointmentStatus;
  notes?: string;
}

export interface ApiError {
  error: { code: string; message: string };
}
