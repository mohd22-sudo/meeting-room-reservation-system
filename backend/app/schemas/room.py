from pydantic import BaseModel
from typing import Optional


class RoomCreate(BaseModel):
    name: str
    capacity: int
    equipment: Optional[str] = None
    location: Optional[str] = None


class RoomUpdate(BaseModel):
    name: Optional[str] = None
    capacity: Optional[int] = None
    equipment: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None


class RoomResponse(BaseModel):
    id: int
    name: str
    capacity: int
    equipment: Optional[str]
    location: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True