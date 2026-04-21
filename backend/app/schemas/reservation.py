from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ReservationCreate(BaseModel):
    title: str
    room_id: int
    start_time: datetime
    end_time: datetime


class ReservationResponse(BaseModel):
    id: int
    title: str
    user_id: int
    room_id: int
    start_time: datetime
    end_time: datetime
    status: str

    class Config:
        from_attributes = True