"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import AdminFleetMap, { type FleetDriver } from "@/components/admin/AdminFleetMap";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type Booking = {
  id: string;
  bookingRef: string;
  status: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  customerName: string;
  customerPhone: string;
  customerPhoneCode: string;
  paymentMethod: string;
  estimatedPrice?: number | null;
  driver?: { id: string; fullName: string } | null;
};

type Stats = {
  today: string;
  todayBookings: number;
  pendingBookings: number;
  seekingDriver: number;
  offered: number;
  openBoard: number;
  assigned: number;
  inProgress: number;
  completedBookings: number;
  totalBookings: number;
  totalDrivers: number;
  onlineDrivers: number;
  onTrip: number;
  recentBookings: Booking[];
  needsAssign: Booking[];
  seniorReview: Booking[];
  scheduledBoard: Booking[];
  liveDrivers: FleetDriver[];
  revenueToday: { trips: number; fare: number; platform: number; driver: number };
  revenueMonth: { trips: number; fare: number; platform: number; driver: number };
};

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [drivers, setDrivers] = useState<{ id: string; fullName: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);

  const load = async () => {
    try {
      const [sRes, dRes] = await Promise.all([
        adminFetch("/api/admin/stats"),
        adminFetch("/api/admin/drivers"),
      ]);
      if (sRes.status === 401) return;
      const s = await sRes.json();
      const d = await dRes.json();
      setStats(s);
      setDrivers(d.drivers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const assign = async (bookingId: string, driverId: string) => {
    if (!driverId) return;
    setAssigning(bookingId);
    await adminFetch("/api/admin/bookings", {
      method: "PATCH",
      body: JSON.stringify({ bookingId, driverId, status: "ASSIGNED" }),
    });
    await load();
    setAssigning(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading operations…</p>
      </div>
    );
  }

  const cards = [
    { label: "Today", value: stats?.todayBookings || 0, icon: "📅", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Need driver", value: (stats?.seekingDriver || 0) + (stats?.offered || 0), icon: "⚠️", color: "bg-orange-50 text-orange-800 border-orange-200" },
    { label: "Scheduled board", value: stats?.openBoard || 0, icon: "📆", color: "bg-teal-50 text-teal-800 border-teal-200" },
    { label: "Live trips", value: stats?.inProgress || 0, icon: "🚕", color: "bg-amber-50 text-amber-800 border-amber-200" },
    { label: "Online now", value: stats?.onlineDrivers || 0, icon: "🟢", color: "bg-green-50 text-green-800 border-green-200" },
    { label: "On trip", value: stats?.onTrip || 0, icon: "🚗", color: "bg-yellow-50 text-yellow-800 border-yellow-200" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("admin.ops")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {stats?.today} · auto-refresh 8s · assign if nobody accepts
          </p>
        </div>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold rounded-xl"
        >
          {t("admin.bookings")}
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {cards.map((c) => (
          <div key={c.label} className={`p-4 rounded-xl border-2 ${c.color}`}>
            <div className="text-xl mb-1">{c.icon}</div>
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-xs font-medium mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl border p-5">
          <p className="text-xs font-bold text-gray-400 uppercase">Revenue today (completed)</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            €{(stats?.revenueToday.fare || 0).toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Drivo €{(stats?.revenueToday.platform || 0).toFixed(2)} · Drivers €
            {(stats?.revenueToday.driver || 0).toFixed(2)} · {stats?.revenueToday.trips || 0} trips
          </p>
        </div>
        <div className="bg-white rounded-2xl border p-5">
          <p className="text-xs font-bold text-gray-400 uppercase">This month</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            €{(stats?.revenueMonth.fare || 0).toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Drivo 20% €{(stats?.revenueMonth.platform || 0).toFixed(2)} · Drivers 80% €
            {(stats?.revenueMonth.driver || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr,1fr] gap-6 mb-6">
        <div>
          <h2 className="text-sm font-bold text-gray-800 mb-2">{t("admin.fleet")}</h2>
          <div className="h-[380px]">
            <AdminFleetMap
              drivers={stats?.liveDrivers || []}
              selectedId={selectedDriverId}
              onSelect={setSelectedDriverId}
            />
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-gray-800 mb-2">{t("admin.drivers")}</h2>
          <div className="bg-white rounded-2xl border max-h-[380px] overflow-y-auto divide-y">
            {(stats?.liveDrivers || []).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDriverId(d.id)}
                className={`w-full text-left p-3 text-sm ${selectedDriverId === d.id ? "bg-green-50" : ""}`}
              >
                <div className="flex justify-between">
                  <span className="font-medium">{d.fullName}</span>
                  <span
                    className={`text-xs font-semibold ${
                      d.isOnTrip ? "text-amber-700" : d.isOnline ? "text-green-700" : "text-gray-400"
                    }`}
                  >
                    {d.isOnTrip ? "On trip" : d.isOnline ? "Online" : "Offline"}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {d.vehicleType || "—"} {d.vehiclePlate || ""}
                </p>
              </button>
            ))}
            {!stats?.liveDrivers?.length && (
              <p className="p-4 text-sm text-gray-500">No drivers yet.</p>
            )}
          </div>
        </div>
      </div>

      {(stats?.seniorReview?.length || 0) > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-indigo-800 mb-2">{t("admin.seniorReview")}</h2>
          <div className="space-y-2">
            {stats!.seniorReview.map((b) => (
              <Link
                key={b.id}
                href="/admin/bookings"
                className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex flex-wrap gap-3 items-center justify-between hover:bg-indigo-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-indigo-700">{b.bookingRef} · ADMIN_REVIEW</p>
                  <p className="text-sm font-medium truncate">
                    {b.pickupAddress} → {b.dropoffAddress}
                  </p>
                  <p className="text-xs text-gray-500">
                    {b.scheduledDate} {b.scheduledTime} · {b.customerName}
                    {b.estimatedPrice != null ? ` · €${b.estimatedPrice.toFixed(2)}` : " · fare not set"}
                  </p>
                </div>
                <span className="text-sm font-semibold text-indigo-800">Open bookings →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(stats?.needsAssign?.length || 0) > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-orange-800 mb-2">{t("admin.needsAssign")}</h2>
          <div className="space-y-2">
            {stats!.needsAssign.map((b) => (
              <div key={b.id} className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex flex-wrap gap-3 items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-orange-700">{b.bookingRef} · {b.status}</p>
                  <p className="text-sm font-medium truncate">{b.pickupAddress}</p>
                  <p className="text-xs text-gray-500">
                    {b.scheduledDate} {b.scheduledTime} · {b.customerName}
                  </p>
                </div>
                <select
                  disabled={assigning === b.id}
                  defaultValue=""
                  onChange={(e) => assign(b.id, e.target.value)}
                  className="h-10 px-3 border rounded-xl text-sm bg-white"
                >
                  <option value="">Assign driver…</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>
      )}

      {(stats?.scheduledBoard?.length || 0) > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-teal-800 mb-2">{t("admin.scheduledOpen")}</h2>
          <div className="space-y-2">
            {stats!.scheduledBoard.map((b) => (
              <div key={b.id} className="bg-white border rounded-xl p-3 flex flex-wrap gap-3 items-center justify-between">
                <div>
                  <p className="text-xs font-mono text-teal-700">{b.bookingRef}</p>
                  <p className="text-sm font-medium">
                    {b.pickupAddress} → {b.dropoffAddress}
                  </p>
                  <p className="text-xs text-gray-500">
                    {b.scheduledDate} {b.scheduledTime}
                  </p>
                </div>
                <select
                  disabled={assigning === b.id}
                  defaultValue=""
                  onChange={(e) => assign(b.id, e.target.value)}
                  className="h-10 px-3 border rounded-xl text-sm"
                >
                  <option value="">Assign…</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-bold">{t("admin.recent")}</h2>
          <Link href="/admin/bookings" className="text-sm text-green-700 font-medium">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left p-3">Ref</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-left p-3">When</th>
                <th className="text-left p-3">Route</th>
                <th className="text-left p-3">Driver</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentBookings || []).map((b) => (
                <tr key={b.id} className="border-b border-gray-50">
                  <td className="p-3 font-mono text-xs text-green-700">{b.bookingRef}</td>
                  <td className="p-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="p-3">{b.customerName}</td>
                  <td className="p-3 text-gray-600 whitespace-nowrap">
                    {b.scheduledDate} {b.scheduledTime}
                  </td>
                  <td className="p-3 text-xs truncate max-w-[220px]">
                    {b.pickupAddress} → {b.dropoffAddress}
                  </td>
                  <td className="p-3 text-xs">{b.driver?.fullName || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ADMIN_REVIEW: "bg-indigo-100 text-indigo-800",
    PENDING: "bg-amber-100 text-amber-700",
    OPEN_BOARD: "bg-teal-100 text-teal-800",
    SEEKING_DRIVER: "bg-orange-100 text-orange-800",
    OFFERED: "bg-pink-100 text-pink-800",
    CONFIRMED: "bg-blue-100 text-blue-700",
    ASSIGNED: "bg-purple-100 text-purple-700",
    DRIVER_ENROUTE: "bg-cyan-100 text-cyan-800",
    ARRIVED_PICKUP: "bg-indigo-100 text-indigo-800",
    IN_PROGRESS: "bg-amber-100 text-amber-800",
    COMPLETED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100"}`}>
      {status}
    </span>
  );
}
