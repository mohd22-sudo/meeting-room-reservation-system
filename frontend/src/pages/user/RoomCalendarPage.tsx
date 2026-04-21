import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateSelectArg, EventClickArg } from "@fullcalendar/core";
import { getRoomReservations, getRooms } from "../../api/rooms";
import { createReservation } from "../../api/reservations";
import { useAuth } from "../../context/useAuth";
import type { Room } from "../../types/room";
import type { RoomCalendarEvent } from "../../api/rooms";

export default function RoomCalendarPage() {
  const { roomId } = useParams();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [events, setEvents] = useState<RoomCalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedStart, setSelectedStart] = useState("");
  const [selectedEnd, setSelectedEnd] = useState("");
  const [title, setTitle] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [selectedEvent, setSelectedEvent] = useState<RoomCalendarEvent | null>(null);

  const fetchRoomCalendar = async () => {
    try {
      const rooms = await getRooms();
      const currentRoom = rooms.find((r) => r.id === Number(roomId)) || null;
      setRoom(currentRoom);

      const reservationEvents = await getRoomReservations(Number(roomId));
      setEvents(reservationEvents);
    } catch (err) {
      console.error("Failed to load room calendar", err);
      setError("Failed to load room calendar.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roomId) {
      fetchRoomCalendar();
    }
  }, [roomId]);

  const activeEvents = useMemo(
    () => events.filter((event) => event.status === "active"),
    [events]
  );

  const doesOverlap = (start: Date, end: Date) => {
    return activeEvents.some((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      return start < eventEnd && end > eventStart;
    });
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const start = new Date(selectInfo.startStr);
    const end = new Date(selectInfo.endStr);

    setMessage("");
    setError("");

    if (doesOverlap(start, end)) {
      setError("This time slot overlaps with an existing booking.");
      return;
    }

    setSelectedStart(selectInfo.startStr.slice(0, 16));
    setSelectedEnd(selectInfo.endStr.slice(0, 16));
    setTitle("");
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!roomId) return;

    setMessage("");
    setError("");

    try {
      await createReservation({
        title,
        room_id: Number(roomId),
        start_time: selectedStart,
        end_time: selectedEnd,
      });

      setMessage("Reservation created successfully.");
      setTitle("");
      setSelectedStart("");
      setSelectedEnd("");

      await fetchRoomCalendar();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error?.response?.data?.detail || "Failed to create reservation.");
    }
  };

  const handleEventClick = (info: EventClickArg) => {
    const clickedEvent = events.find((event) => String(event.id) === info.event.id);
    if (clickedEvent) {
      setSelectedEvent(clickedEvent);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Room Schedule</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {room ? room.name : "Room Calendar"}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Select a free slot from the calendar to prepare a reservation.
          {user?.role === "admin" && " Admins can also view booking owner details."}
        </p>
      </section>

      {message && (
        <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {(selectedStart || selectedEnd) && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Quick Booking</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                Book {room?.name}
              </h3>
            </div>

            <button
              onClick={() => {
                setSelectedStart("");
                setSelectedEnd("");
                setTitle("");
              }}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Clear
            </button>
          </div>

          <form onSubmit={handleCreateReservation} className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Meeting Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Team Meeting"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Start Time
              </label>
              <input
                type="datetime-local"
                value={selectedStart}
                onChange={(e) => setSelectedStart(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                End Time
              </label>
              <input
                type="datetime-local"
                value={selectedEnd}
                onChange={(e) => setSelectedEnd(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Confirm Reservation
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <p className="text-slate-600">Loading room calendar...</p>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            selectable
            selectMirror
            select={handleDateSelect}
            selectAllow={(selectInfo) => {
              return !doesOverlap(selectInfo.start, selectInfo.end);
            }}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            events={events.map((event) => ({
              id: String(event.id),
              title:
                user?.role === "admin" && event.owner_name
                  ? `${event.title} — ${event.owner_name}`
                  : event.title,
              start: event.start,
              end: event.end,
              backgroundColor: event.status === "cancelled" ? "#94a3b8" : "#2563eb",
              borderColor: event.status === "cancelled" ? "#94a3b8" : "#2563eb",
            }))}
            eventClick={handleEventClick}
            height="auto"
          />
        )}
      </section>

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Booking Details</p>
                <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                  {selectedEvent.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <p>
                <span className="font-medium text-slate-900">Start:</span>{" "}
                {new Date(selectedEvent.start).toLocaleString()}
              </p>
              <p>
                <span className="font-medium text-slate-900">End:</span>{" "}
                {new Date(selectedEvent.end).toLocaleString()}
              </p>
              <p>
                <span className="font-medium text-slate-900">Status:</span>{" "}
                {selectedEvent.status}
              </p>

              {user?.role === "admin" && selectedEvent.owner_name && (
                <>
                  <p>
                    <span className="font-medium text-slate-900">Owner:</span>{" "}
                    {selectedEvent.owner_name}
                  </p>
                  <p>
                    <span className="font-medium text-slate-900">Email:</span>{" "}
                    {selectedEvent.owner_email || "N/A"}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}