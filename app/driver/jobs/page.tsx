"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BookingCard from "@/components/driver/BookingCard";
import type { DriverBooking } from "@/components/driver/types";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function DriverJobsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [driverId, setDriverId] = useState<string | null>(null);
  const [todayBookings, setTodayBookings] = useState<DriverBooking[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<DriverBooking[]>([]);
  const [completedBookings, setCompletedBookings] = useState<DriverBooking[]>([]);
  const [scheduledBoard, setScheduledBoard] = useState<DriverBooking[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [cashId, setCashId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("drivo-driver");
    if (!raw) {
      router.push("/driver/login");
      return;
    }
    const id = JSON.parse(raw).id as string;
    setDriverId(id);
    load(id);
  }, [router]);

  useEffect(() => {
    if (!driverId) return;
    const t = setInterval(() => load(driverId), 5000);
    return () => clearInterval(t);
  }, [driverId]);

  const load = async (id: string) => {
    const res = await fetch(`/api/driver/bookings?driverId=${id}`);
    const data = await res.json();
    setTodayBookings(data.todayBookings || []);
    setUpcomingBookings(data.upcomingBookings || []);
    setCompletedBookings(data.completedBookings || []);
    setScheduledBoard(data.scheduledBoard || []);
    setLoading(false);
  };

  const updateStatus = async (bookingId: string, newStatus: string, cashConfirmed = false) => {
    if (!driverId) return;
    setUpdating(bookingId);
    const res = await fetch("/api/driver/status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, driverId, newStatus, cashConfirmed }),
    });
    const data = await res.json();
    if (!res.ok) alert(data.error || "Failed");
    else {
      await load(driverId);
      setCashId(null);
    }
    setUpdating(null);
  };

  const claimJob = async (bookingId: string) => {
    if (!driverId) return;
    setUpdating(bookingId);
    setScheduledBoard((prev) => prev.filter((b) => b.id !== bookingId));
    const res = await fetch("/api/driver/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, driverId }),
    });
    const data = await res.json();
    if (!res.ok) alert(data.error || "Túto jazdu už niekto prevzal");
    await load(driverId);
    setUpdating(null);
  };

  if (loading) {
    return <p className="text-sm text-gray-500">{t("driver.loading")}</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-4">{t("driver.jobsTitle")}</h1>

      {scheduledBoard.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-teal-800 mb-1">📅 {t("driver.board")}</h2>
          <p className="text-xs text-gray-500 mb-2">{t("driver.boardHint")}</p>
          <div className="space-y-3">
            {scheduledBoard.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                coords={null}
                expanded={expanded === b.id}
                onToggle={() => setExpanded(expanded === b.id ? null : b.id)}
                onStatusUpdate={updateStatus}
                onCashConfirm={() => setCashId(b.id)}
                updating={updating === b.id}
                onClaim={claimJob}
              />
            ))}
          </div>
        </section>
      )}

      {cashId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <h3 className="text-lg font-bold mb-2">{t("driver.cashTitle")}</h3>
            <p className="text-sm text-gray-600 mb-4">{t("driver.cashAsk")}</p>
            <div className="flex gap-3">
              <button type="button" className="flex-1 py-2 bg-gray-100 rounded-xl" onClick={() => setCashId(null)}>
                {t("driver.no")}
              </button>
              <button
                type="button"
                className="flex-1 py-2 bg-green-700 text-white rounded-xl"
                onClick={() => updateStatus(cashId, "IN_PROGRESS", true)}
              >
                {t("driver.yes")}
              </button>
            </div>
          </div>
        </div>
      )}

      {todayBookings.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-gray-700 mb-2">{t("driver.today")}</h2>
          <div className="space-y-3">
            {todayBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                coords={null}
                expanded={expanded === b.id}
                onToggle={() => setExpanded(expanded === b.id ? null : b.id)}
                onStatusUpdate={updateStatus}
                onCashConfirm={() => setCashId(b.id)}
                updating={updating === b.id}
              />
            ))}
          </div>
        </section>
      )}

      {upcomingBookings.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold text-gray-700 mb-2">{t("driver.upcoming")}</h2>
          <div className="space-y-3">
            {upcomingBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                coords={null}
                expanded={expanded === b.id}
                onToggle={() => setExpanded(expanded === b.id ? null : b.id)}
                onStatusUpdate={updateStatus}
                onCashConfirm={() => setCashId(b.id)}
                updating={updating === b.id}
              />
            ))}
          </div>
        </section>
      )}

      {completedBookings.length > 0 && (
        <section>
          <h2 className="text-sm font-bold text-gray-700 mb-2">{t("driver.completed")}</h2>
          <div className="space-y-2">
            {completedBookings.slice(0, 8).map((b) => (
              <div key={b.id} className="bg-white border rounded-xl p-3 opacity-70">
                <p className="text-xs font-mono text-gray-400">{b.bookingRef}</p>
                <p className="text-sm">
                  {b.pickupAddress} → {b.dropoffAddress}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {todayBookings.length === 0 &&
        upcomingBookings.length === 0 &&
        completedBookings.length === 0 &&
        scheduledBoard.length === 0 && (
        <p className="text-sm text-gray-500">{t("driver.noJobs")}</p>
      )}
    </div>
  );
}
