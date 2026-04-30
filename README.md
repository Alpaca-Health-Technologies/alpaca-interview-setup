# Bay Area ABA — Scheduling

A small clinic scheduling app. One feature is built end-to-end as a working
reference: **booking and viewing single one-off appointments**. The home
screen is a week-view calendar; appointments open in a drawer for create and
edit.

You'll be extending this app during the interview. The repo is small enough
to read in five minutes, but it's not greenfield — there are conventions to
follow.

---

## What's here

**Backend (`backend/`)** — FastAPI + SQLAlchemy + SQLite.

- `database.py` — engine, session, `Base`.
- `models.py` — `Clinic`, `Therapist`, `Client`, `Appointment`.
- `schemas.py` — Pydantic schemas for request/response.
- `seed.py` — drops & reseeds with a realistic dataset.
- `main.py` — REST routes:
  - `GET /therapists`, `GET /clients`
  - `GET /appointments`
  - `POST /appointments`
  - `PATCH /appointments/{id}`
  - `DELETE /appointments/{id}`

**Frontend (`frontend/`)** — Next.js 15 (App Router) + TypeScript +
TanStack Query + Tailwind.

- `app/page.tsx` — week-view calendar shell, drawer state.
- `app/components/Calendar.tsx` — week grid.
- `app/components/AppointmentDrawer.tsx` — create / edit / delete form.
- `app/lib/types.ts` — hand-written API types.
- `app/lib/api.ts` — fetch wrapper, normalized errors.
- `app/lib/hooks.ts` — query + mutation hooks.
- `app/lib/format.ts` — date formatting helpers.

Conventions worth knowing before you start:

- The backend stores all datetimes in **UTC** and returns ISO 8601 strings.
  The frontend renders them in the **browser's local time** via the standard
  `Date` constructor.
- Mutations use TanStack Query. The update hook does optimistic single-row
  updates against the `["appointments"]` cache and invalidates on settle.
- API errors come back as `{ error: { code, message } }`. Routes raise
  `HTTPException(detail="some_code")` and the global handler maps it.
- Frontend types in `app/lib/types.ts` are hand-written to match
  `backend/schemas.py`. There's no codegen.

---

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The DB is auto-created and auto-seeded on first run.
To re-seed manually: `python seed.py`.

Backend runs at http://localhost:8000.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:3000. `/api/*` is proxied to the backend
via `next.config.js`.

---

## Your task

You'll be told the specific extension at the start of the interview. Skim
the existing code first — the patterns there are the reference for how new
code should look.
