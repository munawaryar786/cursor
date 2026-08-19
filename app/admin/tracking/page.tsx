"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, getAdminToken } from "@/lib/admin-client";
import AdminFleetMap from "@/components/admin/AdminFleetMap";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface Driver {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  vehicleType: string | null;
  vehiclePlate: string | null;
  currentLat: number | null;
  currentLng: number | null;
  lastLocationUpdate: string | null;
  isOnTrip: boolean;
  isOnline?: boolean;
  status: string;
  locationHistory: Array<{ lat: number; lng: number; timestamp: string }>;
}

export default function DriverTrackingPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState("");

  useEffect(() => {
    if (!getAdminToken()) {
      router.push("/admin/login");
      return;
    }
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [router]);

  const load = async () => {
    try {
      const res = await adminFetch("/api/admin/drivers/tracking");
      if (res.ok) {
        const data = await res.json();
        setDrivers(data.drivers || []);
        setLastUpdate(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selected = drivers.find((d) => d.id === selectedId) || null;

  const getTimeAgo = (timestamp: string | null) => {
    if (!timestamp) return "Never";
    const diff = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading live tracking…</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("admin.tracking")}</h1>
          <p className="text-sm text-gray-500">Updated {lastUpdate || "—"} · green online · amber on trip</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-semibold"
        >
          Refresh
        </button>
      </div>

      <div className="grid lg:grid-cols-[1.5fr,1fr] gap-4">
        <div className="h-[520px]">
          <AdminFleetMap
            drivers={drivers}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
        <div className="space-y-2 max-h-[520px] overflow-y-auto">
          {drivers.map((driver) => (
            <button
              key={driver.id}
              type="button"
              onClick={() => setSelectedId(driver.id)}
              className={`w-full text-left bg-white border-2 rounded-xl p-3 ${
                selectedId === driver.id ? "border-green-600" : "border-gray-200"
              }`}
            >
              <div className="flex justify-between">
                <span className="font-semibold text-sm">{driver.fullName}</span>
                <span className="text-xs font-semibold text-gray-600">
                  {driver.isOnTrip ? "On trip" : driver.isOnline ? "Online" : "Offline"}
                </span>
              </div>
              <p className="text-xs text-gray-500">{driver.phone}</p>
              <p className="text-xs text-gray-400 mt-1">
                {driver.currentLat
                  ? `${driver.currentLat.toFixed(4)}, ${driver.currentLng?.toFixed(4)} · ${getTimeAgo(driver.lastLocationUpdate)}`
                  : "No GPS yet"}
              </p>
            </button>
          ))}
          {drivers.length === 0 && (
            <p className="text-sm text-gray-500 p-4">No active drivers.</p>
          )}
        </div>
      </div>

      {selected && (
        <div className="mt-4 bg-white border rounded-2xl p-5">
          <h2 className="font-bold mb-3">{selected.fullName}</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <p>Phone: {selected.phone}</p>
            <p>Email: {selected.email || "—"}</p>
            <p>
              Vehicle: {selected.vehicleType || "—"} {selected.vehiclePlate || ""}
            </p>
            <p>GPS: {getTimeAgo(selected.lastLocationUpdate)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
