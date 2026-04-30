"""Seed the database with a small but realistic clinic dataset.

Idempotent: safe to run repeatedly; it wipes appointments/people first.
Times are written in UTC. The frontend renders in the browser's local time.
"""

from datetime import datetime, timedelta, timezone

from database import Base, SessionLocal, engine
from models import Appointment, Client, Clinic, Therapist


THERAPISTS = [
    ("Dr. Maya Chen", "maya.chen@bayareaaba.com"),
    ("Dr. Jordan Reyes", "jordan.reyes@bayareaaba.com"),
    ("Sam Patel, BCBA", "sam.patel@bayareaaba.com"),
    ("Priya Singh, RBT", "priya.singh@bayareaaba.com"),
]

CLIENTS = [
    "Liam Anderson",
    "Noah Martinez",
    "Olivia Brown",
    "Emma Davis",
    "Ethan Wilson",
    "Ava Thompson",
    "Mason Garcia",
    "Sophia Lee",
]


def _today_at_utc(hour: int, minute: int = 0) -> datetime:
    """Return today's date at the given UTC hour. Naive datetime (UTC convention)."""
    now = datetime.now(timezone.utc).replace(microsecond=0, second=0)
    return now.replace(hour=hour, minute=minute).replace(tzinfo=None)


def seed() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        clinic = Clinic(name="Bay Area ABA")
        db.add(clinic)
        db.flush()

        therapists = [
            Therapist(clinic_id=clinic.id, name=name, email=email)
            for name, email in THERAPISTS
        ]
        db.add_all(therapists)

        clients = [Client(clinic_id=clinic.id, name=name) for name in CLIENTS]
        db.add_all(clients)
        db.flush()

        # Build a week of appointments around "today" so the calendar has content.
        # Times are UTC; one-hour slots between 15:00 and 22:00 UTC roughly map
        # to morning/afternoon in US Pacific.
        base = _today_at_utc(15, 0) - timedelta(days=2)
        appointments: list[Appointment] = []
        for day_offset in range(7):
            day_start = base + timedelta(days=day_offset)
            for slot in range(4):
                t = therapists[(day_offset + slot) % len(therapists)]
                c = clients[(day_offset * 2 + slot) % len(clients)]
                start = day_start + timedelta(hours=slot * 2)
                appointments.append(
                    Appointment(
                        therapist_id=t.id,
                        client_id=c.id,
                        start_time=start,
                        end_time=start + timedelta(hours=1),
                        status="scheduled",
                        notes="",
                    )
                )
        db.add_all(appointments)
        db.commit()
        print(
            f"Seeded {len(therapists)} therapists, {len(clients)} clients, "
            f"{len(appointments)} appointments."
        )
    finally:
        db.close()


if __name__ == "__main__":
    seed()
