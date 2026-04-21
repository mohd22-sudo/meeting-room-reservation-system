import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRooms } from "../../api/rooms";
import { createReservation } from "../../api/reservations";
import type { Room } from "../../types/room";

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
    } catch {
      setError("Failed to load rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleBookRoom = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRoom) return;

    setMessage("");
    setError("");

    try {
      await createReservation({
        title,
        room_id: selectedRoom.id,
        start_time: startTime,
        end_time: endTime,
      });

      setMessage(`Reservation created successfully for ${selectedRoom.name}.`);
      setTitle("");
      setStartTime("");
      setEndTime("");
      setSelectedRoom(null);
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error?.response?.data?.detail || "Failed to create reservation.");
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Meeting Rooms</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Browse available rooms
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          View room details, check availability, and create reservations for
          your meetings.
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

      {selectedRoom && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Booking Form</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                Book {selectedRoom.name}
              </h3>
            </div>

            <button
              onClick={() => setSelectedRoom(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleBookRoom} className="grid gap-4 md:grid-cols-2">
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
                placeholder="Team Sync"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Start Time
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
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
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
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

      {loading ? (
        <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm">
          Loading rooms...
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">Room</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">
                    {room.name}
                  </h3>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    room.is_active
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {room.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mt-5 space-y-2 text-sm text-slate-600">
                <p>
                  <span className="font-medium text-slate-700">Capacity:</span>{" "}
                  {room.capacity}
                </p>
                <p>
                  <span className="font-medium text-slate-700">Equipment:</span>{" "}
                  {room.equipment || "Not specified"}
                </p>
                <p>
                  <span className="font-medium text-slate-700">Location:</span>{" "}
                  {room.location || "Not specified"}
                </p>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => {
                    setSelectedRoom(room);
                    setMessage("");
                    setError("");
                  }}
                  disabled={!room.is_active}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Book Room
                </button>

                <Link
                  to={`/rooms/${room.id}/calendar`}
                  className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  View Calendar
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}