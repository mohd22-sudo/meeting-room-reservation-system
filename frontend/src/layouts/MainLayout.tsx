import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function MainLayout() {
  const { user, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-blue-50 text-blue-700"
        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              Room Booking System
            </span>
            <span className="text-xs text-slate-500">
              Meeting room reservation platform
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/rooms" className={navClass}>
              Rooms
            </NavLink>
            <NavLink to="/my-bookings" className={navClass}>
              My Bookings
            </NavLink>

            {user?.role === "admin" && (
              <NavLink to="/admin/rooms" className={navClass}>
                Manage Rooms
              </NavLink>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">
              {user?.name}
            </div>

            <button
              onClick={logout}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}