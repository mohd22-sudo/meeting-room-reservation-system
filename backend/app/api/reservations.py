from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user, require_admin
from app.models.user import User
from app.models.room import Room
from app.models.reservation import Reservation
from app.schemas.reservation import ReservationCreate, ReservationResponse
from pydantic import BaseModel
from datetime import datetime


class ReservationUpdate(BaseModel):
    title: str
    start_time: datetime
    end_time: datetime


router = APIRouter(prefix="/reservations", tags=["Reservations"])


@router.get("/me", response_model=list[ReservationResponse])
def get_my_reservations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Reservation).filter(Reservation.user_id == current_user.id).all()


@router.get("/", response_model=list[ReservationResponse])
def get_all_reservations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    return db.query(Reservation).all()


@router.post("/", response_model=ReservationResponse)
def create_reservation(
    reservation_data: ReservationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if reservation_data.end_time <= reservation_data.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")

    room = db.query(Room).filter(Room.id == reservation_data.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    overlapping_reservation = db.query(Reservation).filter(
        Reservation.room_id == reservation_data.room_id,
        Reservation.status == "active",
        Reservation.start_time < reservation_data.end_time,
        Reservation.end_time > reservation_data.start_time
    ).first()

    if overlapping_reservation:
        raise HTTPException(status_code=400, detail="This room is already booked during the selected time")

    new_reservation = Reservation(
        title=reservation_data.title,
        user_id=current_user.id,
        room_id=reservation_data.room_id,
        start_time=reservation_data.start_time,
        end_time=reservation_data.end_time,
        status="active"
    )

    db.add(new_reservation)
    db.commit()
    db.refresh(new_reservation)
    return new_reservation


@router.put("/{reservation_id}", response_model=ReservationResponse)
def update_reservation(
    reservation_id: int,
    reservation_data: ReservationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()

    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if reservation.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not allowed to update this reservation")

    if reservation_data.end_time <= reservation_data.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")

    overlapping_reservation = db.query(Reservation).filter(
        Reservation.room_id == reservation.room_id,
        Reservation.id != reservation.id,
        Reservation.status == "active",
        Reservation.start_time < reservation_data.end_time,
        Reservation.end_time > reservation_data.start_time
    ).first()

    if overlapping_reservation:
        raise HTTPException(status_code=400, detail="This room is already booked during the selected time")

    reservation.title = reservation_data.title
    reservation.start_time = reservation_data.start_time
    reservation.end_time = reservation_data.end_time

    db.commit()
    db.refresh(reservation)
    return reservation


@router.delete("/{reservation_id}")
def cancel_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()

    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if reservation.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not allowed to cancel this reservation")

    reservation.status = "cancelled"
    db.commit()

    return {"message": "Reservation cancelled successfully"}