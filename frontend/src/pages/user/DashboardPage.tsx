import { useAuth } from "../../context/useAuth";
import { useEffect, useState } from "react";
import { getDashboardSummary } from "../../api/dashboard";
import AssistantPanel from "../../components/AssistantPanel";

interface DashboardSummary {
  total_rooms: number;
  total_bookings?: number;
  my_bookings?: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to load dashboard summary", error);
      }
    };

    fetchSummary();
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Overview</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Welcome back, {user?.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Manage meeting rooms, track your bookings, and access your reservation
          information from one place.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Role</p>
          <h3 className="mt-3 text-2xl font-semibold capitalize text-slate-900">
            {user?.role}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Rooms</p>
          <h3 className="mt-3 text-2xl font-semibold text-slate-900">
            {summary?.total_rooms ?? "-"}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            {user?.role === "admin" ? "Total Bookings" : "My Bookings"}
          </p>
          <h3 className="mt-3 text-2xl font-semibold text-slate-900">
            {summary?.total_bookings ?? summary?.my_bookings ?? "-"}
          </h3>
        </div>
      </section>

      <AssistantPanel />
    </div>
  );
}