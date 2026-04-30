from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict


class TherapistOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str


class ClientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class AppointmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    therapist_id: int
    client_id: int
    start_time: datetime
    end_time: datetime
    status: Literal["scheduled", "completed", "canceled"]
    notes: str


class AppointmentCreate(BaseModel):
    therapist_id: int
    client_id: int
    start_time: datetime
    end_time: datetime
    notes: str = ""


class AppointmentUpdate(BaseModel):
    therapist_id: Optional[int] = None
    client_id: Optional[int] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: Optional[Literal["scheduled", "completed", "canceled"]] = None
    notes: Optional[str] = None
