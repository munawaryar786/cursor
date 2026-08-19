"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DriverLiveMap, { type GpsFix, type RouteMeta } from "@/components/driver/DriverLiveMap";
import BookingCard from "@/components/driver/BookingCard";
import {
  playJobAlert,
  requestPushPermission,
  showBrowserNotification,
  unlockNotifyAudio,
} from "@/components/driver/notify-sound";
import FareBreakdown from "@/components/driver/FareBreakdown";
import {
  DROPOFF_PHASE,
  activeTrip,
  tripPhase,
  type DriverBooking,
} from "@/components/driver/types";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface DriverSession {
  id: string;
  fullName: string;
  phone?: string;
  vehicleType?: string;
  vehiclePlate?: string;
}

interface DriverNote {
  id: string;
  type: string;
  title: string;
  body: string;
  bookingId: string | null;
  read: boolean;
  createdAt: string;
}

export default function DriverDashboard() {
  const router = useRouter();
  const { t } = useLanguage();
  const [driver, setDriver] = useState<DriverSession | null>(null);
  const [todayBookings, setTodayBookings] = useState<DriverBooking[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<DriverBooking[]>([]);
  const [scheduledBoard, setScheduledBoard] = useState<DriverBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);
  const [showCashModal, setShowCashModal] = useState<string | null>(null);
  const [gps, setGps] = useState<GpsFix | null>(null);
  const [gpsOk, setGpsOk] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [follow, setFollow] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [routeMeta, setRouteMeta] = useState<RouteMeta | null>(null);
  const [notes, setNotes] = useState<DriverNote[]>([]);
  const [unread, setUnread] = useState(0);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [pendingOffer, setPendingOffer] = useState<DriverBooking | null>(null);
  const [offerLeft, setOfferLeft] = useState(0);

  const pingCount = useRef(0);
  const onTripRef = useRef(false);
  const onlineRef = useRef(false);
  const seenNotes = useRef<Set<string>>(new Set());
  const audioReady = useRef(false);

  const trip = activeTrip(todayBookings);
  const phase = trip ? tripPhase(trip.status) : pendingOffer ? "to_pickup" : "idle";
  const mapTrip = trip || pendingOffer;

  useEffect(() => {
    onTripRef.current = todayBookings.some(
      (b) => DROPOFF_PHASE.has(b.status) || b.status === "DRIVER_ENROUTE"
    );
  }, [todayBookings]);

  useEffect(() => {
    onlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    if (!pendingOffer?.offerExpiresAt) {
      setOfferLeft(0);
      return;
    }
    const tick = () => {
      const s = Math.max(
        0,
        Math.ceil((new Date(pendingOffer.offerExpiresAt as string).getTime() - Date.now()) / 1000)
      );
      setOfferLeft(s);
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [pendingOffer]);

  const lastOfferId = useRef<string | null>(null);
  useEffect(() => {
    if (pendingOffer && pendingOffer.id !== lastOfferId.current) {
      lastOfferId.current = pendingOffer.id;
      if (audioReady.current) playJobAlert();
      showBrowserNotification("Nová ponuka jazdy", pendingOffer.pickupAddress, pendingOffer.id);
    }
    if (!pendingOffer) lastOfferId.current = null;
  }, [pendingOffer]);

  useEffect(() => {
    const driverData = localStorage.getItem("drivo-driver");
    if (!driverData) {
      router.push("/driver/login");
      return;
    }
    const parsed = JSON.parse(driverData) as DriverSession;
    setDriver(parsed);
    fetchBookings(parsed.id);
    fetchPresence(parsed.id);
    fetchNotes(parsed.id, true);
  }, [router]);

  useEffect(() => {
    if (!driver) return;
    const ms = pendingOffer ? 4000 : 5000;
    const bookingsT = setInterval(() => fetchBookings(driver.id), ms);
    const notesT = setInterval(() => fetchNotes(driver.id), 8000);
    return () => {
      clearInterval(bookingsT);
      clearInterval(notesT);
    };
  }, [driver, pendingOffer]);

  useEffect(() => {
    if (!driver || !navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        const next: GpsFix = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
        };
        setGps(next);
        setGpsOk(true);
        if (!onlineRef.current && !onTripRef.current) return;
        pingCount.current += 1;
        fetch("/api/driver/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            driverId: driver.id,
            lat: next.lat,
            lng: next.lng,
            speed: pos.coords.speed,
            heading: pos.coords.heading,
            isOnTrip: onTripRef.current,
            saveHistory: pingCount.current % 8 === 0,
          }),
        }).catch(() => {});
      },
      () => setGpsOk(false),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [driver]);

  const fetchPresence = async (driverId: string) => {
    try {
      const res = await fetch(`/api/driver/presence?driverId=${driverId}`);
      const data = await res.json();
      if (typeof data.isOnline === "boolean") setIsOnline(data.isOnline);
    } catch {
      /* ignore */
    }
  };

  const fetchBookings = async (driverId: string) => {
    try {
      const res = await fetch(`/api/driver/bookings?driverId=${driverId}`);
      const data = await res.json();
      const today = (data.todayBookings || []) as DriverBooking[];
      const offer = (data.pendingOffer || null) as DriverBooking | null;
      setTodayBookings(today);
      setUpcomingBookings(data.upcomingBookings || []);
      setScheduledBoard(data.scheduledBoard || []);
      setPendingOffer(offer);
      const active = activeTrip(today);
      if (active) setExpandedBooking(active.id);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotes = async (driverId: string, first = false) => {
    try {
      const res = await fetch(`/api/driver/notifications?driverId=${driverId}`);
      if (!res.ok) return;
      const data = await res.json();
      const list = (data.notifications || []) as DriverNote[];
      setNotes(list);
      setUnread(data.unread || 0);

      if (first) {
        list.forEach((n) => seenNotes.current.add(n.id));
        return;
      }

      const fresh = list.filter((n) => !n.read && !seenNotes.current.has(n.id));
      fresh.forEach((n) => seenNotes.current.add(n.id));
      if (fresh.length > 0) {
        if (audioReady.current) playJobAlert();
        const job =
          fresh.find((n) => n.type === "JOB_OFFER" || n.type === "JOB_ASSIGNED" || n.type === "SCHEDULED_JOB") ||
          fresh[0];
        showBrowserNotification(job.title, job.body, job.id);
      }
    } catch {
      /* ignore */
    }
  };

  const toggleOnline = async () => {
    if (!driver) return;
    unlockNotifyAudio();
    audioReady.current = true;
    const next = !isOnline;
    if (next) {
      await requestPushPermission();
    }
    setIsOnline(next);
    await fetch("/api/driver/presence", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driverId: driver.id, isOnline: next }),
    });
    if (next) setTimeout(() => fetchBookings(driver.id), 2000);
  };

  const markRead = async (id?: string, all = false) => {
    if (!driver) return;
    await fetch("/api/driver/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driverId: driver.id, id, all }),
    });
    fetchNotes(driver.id, true);
  };

  const respondOffer = async (action: "accept" | "decline") => {
    if (!driver || !pendingOffer) return;
    setUpdating(pendingOffer.id);
    try {
      const res = await fetch("/api/driver/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: pendingOffer.id,
          driverId: driver.id,
          action,
        }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || "Ponuka sa nepodarila");
      await fetchBookings(driver.id);
    } finally {
      setUpdating(null);
    }
  };

  const claimJob = async (bookingId: string) => {
    if (!driver) return;
    setUpdating(bookingId);
    setScheduledBoard((prev) => prev.filter((b) => b.id !== bookingId));
    try {
      const res = await fetch("/api/driver/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, driverId: driver.id }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || "Túto jazdu už niekto prevzal");
      await fetchBookings(driver.id);
    } finally {
      setUpdating(null);
    }
  };

  const updateStatus = async (bookingId: string, newStatus: string, cashConfirmed = false) => {
    if (!driver) return;
    setUpdating(bookingId);
    try {
      const res = await fetch("/api/driver/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, driverId: driver.id, newStatus, cashConfirmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Status update failed");
        return;
      }
      await fetchBookings(driver.id);
      setShowCashModal(null);
    } catch (err) {
      console.error("Status update failed:", err);
    } finally {
      setUpdating(null);
    }
  };

  const nextAction = trip
    ? trip.status === "DRIVER_ENROUTE"
      ? { label: "Som na mieste", status: "ARRIVED_PICKUP" }
      : trip.status === "ARRIVED_PICKUP"
        ? trip.paymentMethod === "CASH"
          ? { label: "Hotovosť prijatá — ísť", status: "CASH_CONFIRM" }
          : { label: "Ísť do cieľa", status: "IN_PROGRESS" }
        : trip.status === "IN_PROGRESS"
          ? { label: "Dokončiť jazdu", status: "COMPLETED" }
          : { label: "Ísť k zákazníkovi", status: "DRIVER_ENROUTE" }
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <div className="text-center">
          <div className="text-4xl animate-pulse mb-2">🚗</div>
          <p className="text-gray-500">{t("driver.loadingMap")}</p>
        </div>
      </div>
    );
  }

  const pickup = mapTrip && phase !== "done" ? mapTrip.pickupAddress : null;
  const dropoff =
    trip && (phase === "at_pickup" || phase === "to_dropoff") ? trip.dropoffAddress : null;

  const kmh =
    gps?.speed && gps.speed > 0 ? Math.round(gps.speed * 3.6) : null;

  return (
    <div className="relative h-full overflow-hidden bg-slate-100">
      <DriverLiveMap
        gps={gps}
        pickupAddress={pickup}
        dropoffAddress={dropoff}
        phase={mapTrip ? phase : "idle"}
        follow={follow}
        onFollowChange={setFollow}
        onRouteMeta={setRouteMeta}
      />

      <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={toggleOnline}
          className={`pointer-events-auto flex items-center gap-2 rounded-full px-3 py-2 shadow-lg text-sm font-bold ${
            isOnline ? "bg-green-600 text-white" : "bg-white text-gray-700"
          }`}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? "bg-white" : "bg-gray-400"}`} />
          {isOnline ? t("driver.online") : "Offline"}
        </button>

        <div className="flex gap-2 pointer-events-auto">
          <div className="bg-white/95 rounded-full px-3 py-2 shadow-lg text-xs font-semibold text-gray-600">
            {gpsOk ? (kmh != null ? `${kmh} km/h` : "GPS OK") : "GPS off"}
          </div>
          <button
            type="button"
            onClick={() => setInboxOpen(true)}
            className="relative bg-white rounded-full w-10 h-10 shadow-lg text-lg"
          >
            🔔
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
        </div>
      </div>

      {routeMeta && trip && phase !== "idle" && phase !== "done" && (
        <div className="absolute top-16 left-3 right-3 z-20 pointer-events-none">
          <div className="bg-gray-900 text-white rounded-2xl px-4 py-3 shadow-xl max-w-lg">
            <p className="text-[11px] uppercase tracking-wide text-white/60 font-semibold">
              {phase === "to_dropoff" ? "Do cieľa" : "K zákazníkovi"}
            </p>
            <p className="text-2xl font-bold leading-tight">
              {routeMeta.durationMin} min
              <span className="text-base font-semibold text-white/70 ml-2">
                {routeMeta.distanceKm} km
              </span>
            </p>
            {routeMeta.nextInstruction && (
              <p className="text-sm text-white/90 mt-1">
                {routeMeta.nextDistanceM != null && routeMeta.nextDistanceM < 1000
                  ? `${routeMeta.nextDistanceM} m · `
                  : ""}
                {routeMeta.nextInstruction}
              </p>
            )}
          </div>
        </div>
      )}

      {!isOnline && !trip && (
        <div className="absolute inset-x-0 top-1/3 z-10 px-8 text-center pointer-events-none">
          <div className="bg-white/95 rounded-2xl p-5 shadow-xl inline-block">
            <p className="font-bold text-gray-900">{t("driver.offline")}</p>
            <p className="text-sm text-gray-500 mt-1">{t("driver.offlineHint")}</p>
          </div>
        </div>
      )}

      {pendingOffer && (
        <div className="fixed inset-0 z-[70] bg-black/55 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-green-700 uppercase tracking-wide">{t("driver.newOffer")}</p>
              <span className="text-sm font-mono font-bold text-amber-700">{offerLeft}s</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mt-1">{pendingOffer.pickupAddress}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {pendingOffer.scheduledTime} · {pendingOffer.passengerCount} pax · {pendingOffer.bookingRef}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Cieľ sa zobrazí až po príchode na vyzdvihnutie. Ak neprijmete, ponuka ide ďalšiemu najbližšiemu vodičovi.
            </p>
            <div className="mt-4">
              <FareBreakdown
                estimatedPrice={pendingOffer.estimatedPrice}
                platformFee={pendingOffer.platformFee}
                driverPayout={pendingOffer.driverPayout}
              />
            </div>
            <button
              type="button"
              disabled={updating === pendingOffer.id}
              onClick={() => respondOffer("accept")}
              className="mt-5 w-full py-3.5 bg-green-700 text-white font-bold rounded-2xl disabled:opacity-50"
            >
              {updating === pendingOffer.id ? "…" : "Prijať jazdu"}
            </button>
            <button
              type="button"
              disabled={updating === pendingOffer.id}
              onClick={() => respondOffer("decline")}
              className="mt-2 w-full py-2 text-sm text-gray-500"
            >
              Odmietnuť — ďalší vodič
            </button>
          </div>
        </div>
      )}

      {inboxOpen && (
        <div className="fixed inset-0 z-[65] bg-black/40" onClick={() => setInboxOpen(false)}>
          <div
            className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">{t("driver.notes")}</h2>
              <button type="button" className="text-sm text-green-700" onClick={() => markRead(undefined, true)}>
                {t("driver.markAll")}
              </button>
            </div>
            {notes.length === 0 && <p className="text-sm text-gray-500">{t("driver.noNotes")}</p>}
            <div className="space-y-2">
              {notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markRead(n.id)}
                  className={`w-full text-left rounded-xl p-3 border ${
                    n.read ? "bg-white border-gray-100" : "bg-green-50 border-green-200"
                  }`}
                >
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5 whitespace-pre-line">{n.body}</p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString("sk-SK")}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showCashModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="text-center">
              <div className="text-4xl mb-3">💵</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{t("driver.cashTitle")}</h3>
              <p className="text-sm text-gray-600 mb-4">{t("driver.cashAskLong")}</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCashModal(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold"
                >
                  {t("driver.no")}
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(showCashModal, "IN_PROGRESS", true)}
                  disabled={updating === showCashModal}
                  className="flex-1 py-2.5 bg-green-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
                >
                  {updating === showCashModal ? "..." : t("driver.yes")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className={`absolute left-0 right-0 bottom-0 z-20 bg-white rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] transition-all ${
          sheetOpen ? "max-h-[58vh]" : "max-h-[148px]"
        }`}
      >
        <button
          type="button"
          className="w-full pt-2 pb-1"
          onClick={() => setSheetOpen((v) => !v)}
        >
          <span className="mx-auto block w-10 h-1.5 rounded-full bg-gray-300" />
        </button>

        <div className="px-4 pb-4 overflow-y-auto max-h-[52vh]">
          {trip ? (
            <>
              <p className="text-xs font-bold text-gray-400 uppercase">
                {phase === "to_dropoff"
                  ? "Jazda k cieľu"
                  : phase === "at_pickup"
                    ? "Na vyzdvihnutí"
                    : "K zákazníkovi"}
              </p>
              <p className="text-lg font-bold text-gray-900 truncate">
                {phase === "to_dropoff" ? trip.dropoffAddress : trip.pickupAddress}
              </p>
              <p className="text-sm text-gray-500">
                {trip.customerName} · {trip.scheduledTime} · {trip.bookingRef}
              </p>
              {nextAction && (
                <button
                  type="button"
                  disabled={updating === trip.id}
                  onClick={() => {
                    if (nextAction.status === "CASH_CONFIRM") setShowCashModal(trip.id);
                    else updateStatus(trip.id, nextAction.status);
                  }}
                  className="mt-3 w-full py-3.5 bg-green-700 text-white font-bold rounded-2xl disabled:opacity-50"
                >
                  {updating === trip.id ? "…" : nextAction.label}
                </button>
              )}
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-gray-900">
                {isOnline ? t("driver.waitingRide") : t("driver.offline")}
              </p>
              <p className="text-sm text-gray-500">
                {scheduledBoard.length > 0
                  ? `${scheduledBoard.length} plánovaných na výber podľa trasy a času`
                  : todayBookings.length + upcomingBookings.length > 0
                    ? `${todayBookings.length} dnes · ${upcomingBookings.length} neskôr`
                    : "Okamžité jazdy idú najbližšiemu. Plánované si vyberiete nižšie."}
              </p>
            </>
          )}

          {sheetOpen && (
            <div className="mt-4 space-y-3">
              {trip && (
                <BookingCard
                  booking={trip}
                  coords={gps}
                  expanded={expandedBooking === trip.id}
                  onToggle={() =>
                    setExpandedBooking(expandedBooking === trip.id ? null : trip.id)
                  }
                  onStatusUpdate={updateStatus}
                  onCashConfirm={() => setShowCashModal(trip.id)}
                  updating={updating === trip.id}
                />
              )}
              {scheduledBoard.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-teal-800 uppercase">
                      Plánované — voľné ({scheduledBoard.length})
                    </p>
                    <Link href="/driver/jobs" className="text-[11px] text-teal-700 font-semibold">
                      Všetky →
                    </Link>
                  </div>
                  {scheduledBoard.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      coords={gps}
                      expanded={expandedBooking === booking.id}
                      onToggle={() =>
                        setExpandedBooking(expandedBooking === booking.id ? null : booking.id)
                      }
                      onStatusUpdate={updateStatus}
                      onCashConfirm={() => setShowCashModal(booking.id)}
                      updating={updating === booking.id}
                      onClaim={claimJob}
                    />
                  ))}
                </div>
              )}
              {todayBookings
                .filter((b) => b.id !== trip?.id)
                .map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    coords={gps}
                    expanded={expandedBooking === booking.id}
                    onToggle={() =>
                      setExpandedBooking(expandedBooking === booking.id ? null : booking.id)
                    }
                    onStatusUpdate={updateStatus}
                    onCashConfirm={() => setShowCashModal(booking.id)}
                    updating={updating === booking.id}
                  />
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
