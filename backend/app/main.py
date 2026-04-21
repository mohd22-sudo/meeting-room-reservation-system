from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine

from app.models.user import User
from app.models.room import Room
from app.models.reservation import Reservation

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.rooms import router as rooms_router
from app.api.reservations import router as reservations_router
from app.api.dashboard import router as dashboard_router
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Meeting Room Reservation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(rooms_router)
app.include_router(reservations_router)
app.include_router(dashboard_router)

@app.get("/")
def root():
    return {"message": "Backend is running successfully"}