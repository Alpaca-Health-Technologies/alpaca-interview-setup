# Interviewer notes — DO NOT SHARE WITH CANDIDATES

## The task to assign

> Add support for **recurring appointments** (e.g. "every Monday at 3pm for
> the next 12 weeks"). Show recurring instances on the calendar. Let users
> edit a single occurrence, or "this and all future."

There is intentionally **no** recurrence model in the codebase — no series
table, no exceptions table, no rule field on `Appointment`. The candidate
has to design it. The substance of the interview is in their design choices:

- Materialize all instances vs. store a rule and expand on read vs. hybrid.
- How to represent single-instance edits (overrides, exception rows, copy-
  on-write).
- How to handle "this and all future" — split the series, or end the old
  series and start a new one.
- Timezones and DST (see imperfection #1 below).

A small, opinionated codebase exists so AI-generated code that ignores the
patterns visibly stands out.

## Planted imperfections (signal to look for)

These are deliberate. Strong candidates will notice and flag at least one;
weaker candidates and naive AI assistants will paste over them.

### 1. Timezone seam (currently fine, broken under recurrence)

- All datetimes stored in UTC; rendered with `new Date(iso)` in the browser
  (`frontend/app/lib/format.ts`).
- For one-off appointments this is correct.
- For "every Monday at 3pm", a UTC-based recurrence will silently shift by
  an hour after a DST transition. "3pm clinic time" is a wall-clock concept
  tied to an IANA timezone, not a UTC instant.
- There is **no IANA timezone field** anywhere — not on `Clinic`, not on
  `Therapist`, not on `Appointment`.
- **Signal:** does the candidate notice the convention and call out the DST
  implication before designing the series model? Do they propose adding a
  `timezone` column?

### 2. Optimistic update pattern doesn't generalize

- `useUpdateAppointment` (`frontend/app/lib/hooks.ts`) does an optimistic
  single-row replace in the `["appointments"]` cache.
- Works perfectly when one mutation changes one appointment.
- For "edit this and all future occurrences," a single PATCH should change
  many rows. The current pattern will only update one row in the cache; the
  UI will look stale until `onSettled` fires the broad invalidation.
- **Signal:** does the candidate either rework the optimistic update to
  handle a multi-row response, or explicitly opt out (e.g. skip `onMutate`,
  just invalidate)? AI tends to keep the existing pattern verbatim and ship
  a stale UI.

### 3. Hand-written type seam, prone to AI drift

- `frontend/app/lib/types.ts` is hand-written to match `backend/schemas.py`
  exactly: snake_case fields, ISO strings (not `Date`), explicit
  `Appointment` shape.
- Comment at the top says "keep these aligned with backend/schemas.py."
- When the candidate adds new fields (e.g. `recurrence_rule`, `series_id`)
  and lets an AI regenerate the types, you'll typically see camelCase, or
  `Date` instead of `string`, or fields silently missing.
- **Signal:** do they keep the seam consistent? Do they notice if the AI's
  output doesn't match the backend? Do they suggest codegen instead of
  hand-syncing?

## What "good" looks like

- Reads the codebase before writing. References existing patterns by name.
- Surfaces at least one of the three imperfections unprompted.
- States their recurrence design choice (rule-based vs. materialize) and
  the tradeoff in one or two sentences before coding.
- For single-occurrence edits, explains how their model represents
  exceptions before implementing them.
- Keeps the snake_case / ISO string / UTC conventions even when extending.

## What "weak" looks like

- Pastes AI-generated TypeScript with camelCase fields and `Date` types.
- Adds recurrence as a `recurrence_rule: string` column with no IANA tz and
  no discussion of DST.
- Ships an "edit this and future" PATCH that visibly fails to update the
  calendar until a refetch.
- Builds a separate `RecurringAppointment` table that duplicates the
  appointment fields, with no plan for how it relates to existing rows.
