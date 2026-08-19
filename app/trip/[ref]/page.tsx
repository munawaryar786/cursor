"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import PassengerTripView, { usePassengerTrip } from "@/components/booking/PassengerTripView";
import { readPassengerTripSession, savePassengerTripSession } from "@/lib/passenger-trip";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function PassengerTripPage() {
  const { t } = useLanguage();
  const params = useParams();
  const bookingRef = decodeURIComponent(String(params.ref || ""));
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [formPhone, setFormPhone] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const session = readPassengerTripSession(bookingRef);
    if (session?.phone) {
      setPhone(session.phone);
      setUnlocked(true);
    }
    setReady(true);
  }, [bookingRef]);

  const { trip, error, loading } = usePassengerTrip(bookingRef, phone, unlocked);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const entered = formPhone.trim();
    if (entered.length < 6) {
      setFormError(t("trip.enterPhone"));
      return;
    }
    const res = await fetch("/api/bookings/passenger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingRef, phone: entered }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || t("trip.couldNotOpen"));
      return;
    }
    savePassengerTripSession({
      bookingRef,
      bookingId: data.trip.bookingId,
      phone: entered,
    });
    setPhone(entered);
    setUnlocked(true);
  };

  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-24 pb-8">
          <div className="container-main max-w-lg">
            <p className="text-[12px] text-white/40 mb-2">{t("trip.kicker")}</p>
            <h1 className="text-[26px] font-extrabold text-white">{bookingRef || t("trip.kicker")}</h1>
            <p className="text-[13px] text-white/50 mt-1">{t("trip.live")}</p>
          </div>
        </div>
        <div className="container-main py-8 max-w-lg">
          {!ready ? (
            <p className="text-sm text-drivo-text-muted text-center py-12">{t("trip.loading")}</p>
          ) : !unlocked ? (
            <form onSubmit={unlock} className="card">
              <h2 className="text-[18px] font-bold text-drivo-text mb-2">{t("trip.openTitle")}</h2>
              <p className="text-[13px] text-drivo-text-secondary mb-4">{t("trip.openBody")}</p>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder={t("trip.phonePh")}
                className="input w-full mb-3"
                autoComplete="tel"
              />
              {formError && <p className="text-[13px] text-red-600 mb-3">{formError}</p>}
              <button type="submit" className="btn-primary w-full">
                {t("trip.view")}
              </button>
            </form>
          ) : loading && !trip ? (
            <p className="text-sm text-drivo-text-muted text-center py-12">{t("trip.loading")}</p>
          ) : error && !trip ? (
            <p className="text-sm text-red-600 text-center py-12">{error}</p>
          ) : trip ? (
            <PassengerTripView trip={trip} live />
          ) : null}
        </div>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
