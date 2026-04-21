from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.room import Room
from app.schemas.room import RoomCreate, RoomUpdate, RoomResponse
from app.api.deps import get_current_user, require_admin
from app.models.reservation import Reservation
from app.models.user import User

router = APIRouter(prefix="/rooms", tags=["Rooms"])


@router.get("/", response_model=list[RoomResponse])
def get_rooms(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(Room).all()


@router.post("/", response_model=RoomResponse)
def create_room(
    room_data: RoomCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    existing_room = db.query(Room).filter(Room.name == room_data.name).first()
    if existing_room:
        raise HTTPException(status_code=400, detail="Room already exists")

    new_room = Room(
        name=room_data.name,
        capacity=room_data.capacity,
        equipment=room_data.equipment,
        location=room_data.location,
    )

    db.add(new_room)
    db.commit()
    db.refresh(new_room)
    return new_room


@router.get("/{room_id}/reservations")
def get_room_reservations(
    room_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    reservations = db.query(Reservation).filter(
        Reservation.room_id == room_id
    ).all()

    result = []
    for reservation in reservations:
        event = {
            "id": reservation.id,
            "title": reservation.title,
            "start": reservation.start_time,
            "end": reservation.end_time,
            "status": reservation.status,
        }

        if current_user.role == "admin":
            owner = db.query(User).filter(User.id == reservation.user_id).first()
            event["owner_name"] = owner.name if owner else "Unknown"
            event["owner_email"] = owner.email if owner else "Unknown"

        result.append(event)

    return result

@router.put("/{room_id}", response_model=RoomResponse)
def update_room(
    room_id: int,
    room_data: RoomUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    update_data = room_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(room, key, value)

    db.commit()
    db.refresh(room)
    return room


@router.delete("/{room_id}")
def delete_room(
    room_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    db.delete(room)
    db.commit()
    return {"message": "Room deleted successfully"}