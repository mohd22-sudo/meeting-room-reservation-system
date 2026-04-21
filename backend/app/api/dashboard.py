from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user, require_admin
from app.models.room import Room
from app.models.reservation import Reservation
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_rooms = db.query(Room).count()

    if current_user.role == "admin":
        total_bookings = db.query(Reservation).count()
        active_bookings = db.query(Reservation).filter(Reservation.status == "active").count()
        total_users = db.query(User).count()

        return {
            "total_rooms": total_rooms,
            "total_bookings": total_bookings,
            "active_bookings": active_bookings,
            "total_users": total_users,
        }

    user_bookings = db.query(Reservation).filter(Reservation.user_id == current_user.id).count()
    active_user_bookings = db.query(Reservation).filter(
        Reservation.user_id == current_user.id,
        Reservation.status == "active"
    ).count()

    return {
        "total_rooms": total_rooms,
        "my_bookings": user_bookings,
        "active_my_bookings": active_user_bookings,
    }