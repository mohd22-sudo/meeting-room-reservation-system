import { useEffect, useState } from "react";
import { createRoom, getRooms, updateRoom, deleteRoom } from "../../api/rooms";
import type { Room } from "../../types/room";

export default function ManageRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [equipment, setEquipment] = useState("");
  const [location, setLocation] = useState("");

  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editName, setEditName] = useState("");
  const [editCapacity, setEditCapacity] = useState("");
  const [editEquipment, setEditEquipment] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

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

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const newRoom = await createRoom({
        name,
        capacity: Number(capacity),
        equipment,
        location,
      });

      setRooms((prev) => [...prev, newRoom]);
      setName("");
      setCapacity("");
      setEquipment("");
      setLocation("");
      setMessage("Room created successfully.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create room.");
    }
  };

  const openEditForm = (room: Room) => {
    setEditingRoom(room);
    setEditName(room.name);
    setEditCapacity(String(room.capacity));
    setEditEquipment(room.equipment || "");
    setEditLocation(room.location || "");
    setEditIsActive(room.is_active);
    setMessage("");
    setError("");
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;

    setMessage("");
    setError("");

    try {
      const updated = await updateRoom(editingRoom.id, {
        name: editName,
        capacity: Number(editCapacity),
        equipment: editEquipment,
        location: editLocation,
        is_active: editIsActive,
      });

      setRooms((prev) =>
        prev.map((room) => (room.id === updated.id ? updated : room))
      );

      setEditingRoom(null);
      setMessage("Room updated successfully.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update room.");
    }
  };

  const handleDeleteRoom = async (roomId: number) => {
    setMessage("");
    setError("");

    try {
      await deleteRoom(roomId);
      setRooms((prev) => prev.filter((room) => room.id !== roomId));
      setMessage("Room deleted successfully.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete room.");
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Admin Panel</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Manage Rooms
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Create, update, and remove meeting rooms from the system.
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

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">Create Room</h3>

        <form onSubmit={handleCreateRoom} className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Room Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Room C"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Capacity
            </label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="8"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Equipment
            </label>
            <input
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="TV, Projector"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Second Floor"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Create Room
            </button>
          </div>
        </form>
      </section>

      {editingRoom && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Edit Room</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                {editingRoom.name}
              </h3>
            </div>

            <button
              onClick={() => setEditingRoom(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleUpdateRoom} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Room Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Capacity
              </label>
              <input
                type="number"
                value={editCapacity}
                onChange={(e) => setEditCapacity(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Equipment
              </label>
              <input
                type="text"
                value={editEquipment}
                onChange={(e) => setEditEquipment(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2">
              <input
                id="is_active"
                type="checkbox"
                checked={editIsActive}
                onChange={(e) => setEditIsActive(e.target.checked)}
              />
              <label htmlFor="is_active" className="text-sm text-slate-700">
                Active
              </label>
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
        <h3 className="text-xl font-semibold text-slate-900">Existing Rooms</h3>

        {loading ? (
          <p className="mt-4 text-slate-600">Loading rooms...</p>
        ) : rooms.length === 0 ? (
          <p className="mt-4 text-slate-600">No rooms found.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Room</p>
                    <h4 className="mt-1 text-lg font-semibold text-slate-900">
                      {room.name}
                    </h4>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      room.is_active
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {room.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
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

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => openEditForm(room)}
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteRoom(room.id)}
                    className="flex-1 rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}