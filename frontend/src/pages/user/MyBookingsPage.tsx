import { useEffect, useMemo, useState } from "react";
import {
  getMyReservations,
  updateReservation,
  cancelReservation,
} from "../../api/reservations";
import { getRooms } from "../../api/rooms";
import type { Reservation } from "../../types/reservation";
import type { Room } from "../../types/room";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingBooking, setEditingBooking] = useState<Reservation | null>(null);
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [bookingsData, roomsData] = await Promise.all([
        getMyReservations(),
        getRooms(),
      ]);

      setBookings(bookingsData);
      setRooms(roomsData);
    } catch {
      setError("Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const roomMap = useMemo(() => {
    return new Map(rooms.map((room) => [room.id, room.name]));
  }, [rooms]);

  const openEditForm = (booking: Reservation) => {
    setEditingBooking(booking);
    setTitle(booking.title);
    setStartTime(booking.start_time.slice(0, 16));
    setEndTime(booking.end_time.slice(0, 16));
    setMessage("");
    setError("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    setMessage("");
    setError("");

    try {
      const updated = await updateReservation(editingBooking.id, {
        title,
        start_time: startTime,
        end_time: endTime,
      });

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === updated.id ? updated : booking
        )
      );

      setEditingBooking(null);
      setTitle("");
      setStartTime("");
      setEndTime("");
      setMessage("Reservation updated successfully.");
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error?.response?.data?.detail || "Failed to update reservation.");
    }
  };

  const handleCancel = async (reservationId: number) => {
    setMessage("");
    setError("");

    try {
      await cancelReservation(reservationId);

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === reservationId
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );

      setMessage("Reservation cancelled successfully.");
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error?.response?.data?.detail || "Failed to cancel reservation.");
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Reservations</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          My Bookings
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Review, update, or cancel your existing room reservations.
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

      {editingBooking && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Edit Reservation</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                {editingBooking.title}
              </h3>
            </div>

            <button
              onClick={() => setEditingBooking(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleUpdate} className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Meeting Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <p className="text-slate-600">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="text-slate-600">No bookings found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-sm text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Title</th>
                  <th className="pb-3 pr-4 font-medium">Room</th>
                  <th className="pb-3 pr-4 font-medium">Start Time</th>
                  <th className="pb-3 pr-4 font-medium">End Time</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-slate-100 text-sm text-slate-700"
                  >
                    <td className="py-4 pr-4 font-medium">{booking.title}</td>
                    <td className="py-4 pr-4">
                      {roomMap.get(booking.room_id) || `Room #${booking.room_id}`}
                    </td>
                    <td className="py-4 pr-4">
                      {new Date(booking.start_time).toLocaleString()}
                    </td>
                    <td className="py-4 pr-4">
                      {new Date(booking.end_time).toLocaleString()}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          booking.status === "active"
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(booking)}
                          disabled={booking.status !== "active"}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleCancel(booking.id)}
                          disabled={booking.status !== "active"}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}