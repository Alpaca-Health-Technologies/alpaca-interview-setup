"""FastAPI app for the clinic scheduling demo.

Conventions
-----------
- All datetimes are stored and returned in UTC (ISO 8601).
- The frontend renders in the browser's local time.
- Errors return JSON: {"error": {"code": str, "message": str}} with an
  appropriate HTTP status. See `_error()` below.
- Routes are thin: validate -> call db -> return Pydantic schema.
"""

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from models import Appointment, Client, Therapist
from schemas import (
    AppointmentCreate,
    AppointmentOut,
    AppointmentUpdate,
    ClientOut,
    TherapistOut,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    # Auto-seed if the DB looks empty so the calendar has data on first run.
    db = SessionLocal()
    try:
        if db.query(Therapist).count() == 0:
            from seed import seed

            seed()
    finally:
        db.close()
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _error(code: str, message: str, status: int) -> JSONResponse:
    return JSONResponse(
        status_code=status, content={"error": {"code": code, "message": message}}
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    code = exc.detail if isinstance(exc.detail, str) else "http_error"
    return _error(code=code, message=str(exc.detail), status=exc.status_code)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/therapists", response_model=list[TherapistOut])
def list_therapists(db: Session = Depends(get_db)) -> Any:
    return db.query(Therapist).order_by(Therapist.name).all()


@app.get("/clients", response_model=list[ClientOut])
def list_clients(db: Session = Depends(get_db)) -> Any:
    return db.query(Client).order_by(Client.name).all()


@app.get("/appointments", response_model=list[AppointmentOut])
def list_appointments(db: Session = Depends(get_db)) -> Any:
    return (
        db.query(Appointment)
        .order_by(Appointment.start_time.asc())
        .all()
    )


@app.post("/appointments", response_model=AppointmentOut, status_code=201)
def create_appointment(
    payload: AppointmentCreate, db: Session = Depends(get_db)
) -> Any:
    if payload.end_time <= payload.start_time:
        raise HTTPException(status_code=400, detail="end_time_before_start_time")

    appointment = Appointment(
        therapist_id=payload.therapist_id,
        client_id=payload.client_id,
        start_time=payload.start_time,
        end_time=payload.end_time,
        status="scheduled",
        notes=payload.notes,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment


@app.patch("/appointments/{appointment_id}", response_model=AppointmentOut)
def update_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    db: Session = Depends(get_db),
) -> Any:
    appointment = db.get(Appointment, appointment_id)
    if appointment is None:
        raise HTTPException(status_code=404, detail="appointment_not_found")

    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(appointment, field, value)

    if appointment.end_time <= appointment.start_time:
        raise HTTPException(status_code=400, detail="end_time_before_start_time")

    db.commit()
    db.refresh(appointment)
    return appointment


@app.delete("/appointments/{appointment_id}", status_code=204)
def delete_appointment(appointment_id: int, db: Session = Depends(get_db)) -> None:
    appointment = db.get(Appointment, appointment_id)
    if appointment is None:
        raise HTTPException(status_code=404, detail="appointment_not_found")
    db.delete(appointment)
    db.commit()


# Make sure the working directory database.py expects exists. Useful when
# running uvicorn from a different cwd.
Path(__file__).parent.resolve()
