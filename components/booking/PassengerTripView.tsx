"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WHATSAPP_URL } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export type PassengerTrip = {
  bookingId: string;
  bookingRef: string;
  status: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  luggageType: string;
  wheelchairNeeded: boolean;
  specialNotes: string | null;
  paymentMethod: string;
  languagePref: string;
  fare: number | null;
  distanceKm: number | null;
  reviewed: boolean;
  driver: { name: string; phone: string; plate: string | null; vehicle: string | null } | null;
};

export default function PassengerTripView({
  trip,
  live,
}: {
  trip: PassengerTrip;
  live?: boolean;
}) {
  const { t } = useLanguage();
  const waitingReview = !trip.reviewed;
  const senior = trip.serviceType === "SENIOR";
  const copy = (() => {
    if (trip.status === "ADMIN_REVIEW" || (senior && trip.status === "PENDING")) {
      return { title: t("trip.reviewTitle"), body: t("trip.reviewBody") };
    }
    if (trip.status === "SEEKING_DRIVER" || trip.status === "OFFERED") {
      return { title: t("trip.findingTitle"), body: t("trip.findingBody") };
    }
    if (trip.status === "ASSIGNED" || trip.status === "CONFIRMED") {
      return { title: t("trip.assignedTitle"), body: t("trip.assignedBody") };
    }
    if (trip.status === "DRIVER_ENROUTE") {
      return { title: t("trip.enroute"), body: t("trip.enrouteBody") };
    }
    if (trip.status === "ARRIVED_PICKUP") {
      return { title: t("trip.arrived"), body: t("trip.arrivedBody") };
    }
    if (trip.status === "IN_PROGRESS") {
      return { title: t("trip.inProgress"), body: t("trip.inProgressBody") };
    }
    if (trip.status === "COMPLETED") {
      return { title: t("trip.done"), body: t("trip.doneBody") };
    }
    if (trip.status === "CANCELLED") {
      return { title: t("trip.cancelled"), body: t("trip.cancelledBody") };
    }
    if (trip.status === "OPEN_BOARD") {
      return { title: t("trip.board"), body: t("trip.boardBody") };
    }
    return { title: t("trip.received"), body: t("trip.receivedBody") };
  })();

  return (
    <div className="card text-center">
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 ${
          waitingReview ? "bg-indigo-50" : "bg-drivo-green-light"
        }`}
      >
        {waitingReview ? "⏳" : trip.driver ? "🚕" : "✅"}
      </div>
      <h2 className="text-[22px] font-bold text-drivo-text mb-2">{copy.title}</h2>
      <p className="text-[14px] text-drivo-text-secondary mb-2">{copy.body}</p>
      {live && waitingReview && (
        <p className="text-[12px] text-indigo-700 font-medium mb-6">{t("trip.autoUpdate")}</p>
      )}
      {!waitingReview && <div className="mb-6" />}

      {trip.reviewed && trip.fare != null && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
          <p className="text-[12px] text-green-800 font-semibold">{t("trip.fare")}</p>
          <p className="text-[28px] font-extrabold text-green-800">€{trip.fare.toFixed(2)}</p>
          {trip.distanceKm != null && (
            <p className="text-[13px] text-green-700">{trip.distanceKm} km</p>
          )}
        </div>
      )}

      {waitingReview && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-6 text-left">
          <p className="text-[13px] text-indigo-900 font-semibold">{t("trip.fareWaitTitle")}</p>
          <p className="text-[12px] text-indigo-800 mt-1">{t("trip.fareWaitBody")}</p>
        </div>
      )}

      {trip.driver && (
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6 text-left">
          <p className="text-[12px] text-amber-800 font-semibold mb-1">{t("trip.driver")}</p>
          <p className="text-[16px] font-bold text-drivo-text">{trip.driver.name}</p>
          {trip.driver.vehicle && (
            <p className="text-[13px] text-drivo-text-secondary">
              {trip.driver.vehicle}
              {trip.driver.plate ? ` · ${trip.driver.plate}` : ""}
            </p>
          )}
          {trip.driver.phone && (
            <a href={`tel:${trip.driver.phone}`} className="text-[13px] text-drivo-green font-semibold">
              {t("trip.call")} {trip.driver.phone}
            </a>
          )}
        </div>
      )}

      <div className="bg-drivo-bg-soft rounded-2xl p-5 text-left mb-6 space-y-3 text-[14px]">
        <Row label={t("trip.ref")} value={trip.bookingRef} strong />
        <Row label={t("confirm.status")} value={trip.status.replace(/_/g, " ")} />
        <Row label={t("trip.from")} value={trip.pickupAddress} />
        <Row label={t("trip.to")} value={trip.dropoffAddress} />
        <Row label={t("trip.when")} value={`${trip.scheduledDate} ${trip.scheduledTime}`} />
        <Row label={t("trip.passengers")} value={String(trip.passengerCount)} />
        <Row label={t("trip.payment")} value={trip.paymentMethod} />
        {trip.wheelchairNeeded && <Row label={t("trip.wheelchair")} value={t("trip.yes")} />}
        {trip.specialNotes && <Row label={t("trip.notes")} value={trip.specialNotes} />}
      </div>

      <div className="space-y-3">
        <a href={WHATSAPP_URL} className="btn-outline w-full">
          💬 {t("trip.whatsapp")}
        </a>
        <Link href="/" className="block text-[13px] text-drivo-green font-medium hover:underline mt-2">
          {t("trip.home")}
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3 items-start">
      <span className="text-drivo-text-secondary shrink-0">{label}</span>
      <span className={`text-right max-w-[65%] ${strong ? "font-bold text-drivo-green" : "font-semibold"}`}>
        {value}
      </span>
    </div>
  );
}

export function usePassengerTrip(bookingRef: string, phone: string | null, enabled: boolean) {
  const [trip, setTrip] = useState<PassengerTrip | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled || !bookingRef || !phone) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch("/api/bookings/passenger", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingRef, phone }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load trip");
        if (!cancelled) {
          setTrip(data.trip);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load trip");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    const t = setInterval(load, 4000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [bookingRef, phone, enabled]);

  return { trip, error, loading };
}
