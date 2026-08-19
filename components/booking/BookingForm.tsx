"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ServiceType, LuggageType, PaymentMethod, BookingStep } from "@/types/booking";
import PassengerCounter from "./PassengerCounter";
import LuggageWarning from "./LuggageWarning";
import CashWarning from "./CashWarning";
import OTPVerification from "./OTPVerification";
import BookingConfirmation from "./BookingConfirmation";
import AddressAutocomplete from "./AddressAutocomplete";
import PriceEstimate from "./PriceEstimate";
import AiAssist from "./AiAssist";
import RouteMap from "./RouteMap";
import { BOOKING_SERVICES, serviceById } from "@/lib/booking-services";
import {
  extraFieldLabel,
  extraOptionLabel,
  extraPlaceholder,
  extrasTitle,
  formatServiceExtrasI18n,
} from "@/lib/booking-i18n";
import type { AssistFill } from "@/lib/booking-assist";
import { savePassengerTripSession } from "@/lib/passenger-trip";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function BookingForm({
  onPickupChange,
  onDropoffChange,
}: {
  onPickupChange?: (v: string) => void;
  onDropoffChange?: (v: string) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, locale } = useLanguage();
  const WIZARD = [
    { n: 1, l: t("book.stepService") },
    { n: 2, l: t("book.stepTrip") },
    { n: 3, l: t("book.stepOptions") },
    { n: 4, l: t("book.stepPay") },
  ];
  const [step, setStep] = useState<BookingStep>(1);
  const [wizard, setWizard] = useState(1);
  const [serviceType, setServiceType] = useState<ServiceType>("standard");
  const [passengers, setPassengers] = useState(2);
  const [luggage, setLuggage] = useState<LuggageType>("none");
  const [wheelchair, setWheelchair] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [cashAgreed, setCashAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>({});

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [tripMode, setTripMode] = useState<"NOW" | "SCHEDULED">("NOW");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("+421");
  const [languagePref, setLanguagePref] = useState("sk");
  const [specialNotes, setSpecialNotes] = useState("");

  const [bookingId, setBookingId] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [estimatedPrice, setEstimatedPrice] = useState<number | undefined>(undefined);
  const [dispatchMode, setDispatchMode] = useState<string>("");
  const [bookingStatus, setBookingStatus] = useState<string>("");

  const service = useMemo(() => serviceById(serviceType), [serviceType]);

  useEffect(() => {
    const s = searchParams.get("service") as ServiceType | null;
    if (s && BOOKING_SERVICES.some((x) => x.id === s)) setServiceType(s);
  }, [searchParams]);

  useEffect(() => {
    if (["sk", "en", "de", "uk"].includes(locale)) setLanguagePref(locale);
  }, [locale]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, wizard]);

  const serviceMap: Record<string, string> = {
    standard: "STANDARD",
    accessible: "ACCESSIBLE",
    senior: "SENIOR",
    children: "CHILDREN",
    airport: "AIRPORT",
  };
  const luggageMap: Record<string, string> = { none: "NONE", small: "SMALL", large: "LARGE" };
  const paymentMap: Record<string, string> = { card: "CARD", cash: "CASH", invoice: "INVOICE" };

  const applyAssist = (fill: AssistFill) => {
    if (fill.serviceType) setServiceType(fill.serviceType);
    if (fill.pickupAddress) {
      setPickupAddress(fill.pickupAddress);
      onPickupChange?.(fill.pickupAddress);
    }
    if (fill.dropoffAddress) {
      setDropoffAddress(fill.dropoffAddress);
      onDropoffChange?.(fill.dropoffAddress);
    }
    if (fill.tripMode) setTripMode(fill.tripMode);
    if (fill.scheduledDate) setScheduledDate(fill.scheduledDate);
    if (fill.scheduledTime) setScheduledTime(fill.scheduledTime);
    if (fill.passengerCount) setPassengers(fill.passengerCount);
    if (fill.extras) setExtras((prev) => ({ ...prev, ...fill.extras }));
    if (fill.specialNotes) setSpecialNotes(fill.specialNotes);
    if (fill.customerName) setCustomerName(fill.customerName);
    if (typeof fill.wheelchairNeeded === "boolean") setWheelchair(fill.wheelchairNeeded);
    if (fill.flightNumber) setExtras((prev) => ({ ...prev, flightNumber: fill.flightNumber as string }));
    if (fill.airline) setExtras((prev) => ({ ...prev, airline: fill.airline as string }));
    if (typeof fill.waitAndGreet === "boolean") {
      setExtras((prev) => ({ ...prev, waitAndGreet: fill.waitAndGreet ? "yes" : "no" }));
    }
    setError("");
  };

  const composedNotes = () => {
    const extraBlock = formatServiceExtrasI18n(service, extras, t);
    return [extraBlock, specialNotes].filter(Boolean).join("\n\n").slice(0, 2000);
  };

  const goNext = () => {
    setError("");
    if (wizard === 2) {
      if (!pickupAddress.trim() || !dropoffAddress.trim()) {
        setError(t("book.errPickup"));
        return;
      }
      if (tripMode === "SCHEDULED" && (!scheduledDate || !scheduledTime)) {
        setError(t("book.errSchedule"));
        return;
      }
    }
    setWizard((w) => Math.min(4, w + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (paymentMethod === "cash" && !cashAgreed) {
      setError(t("book.errCash"));
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setError(t("book.errNamePhone"));
      return;
    }
    if (paymentMethod === "invoice" && !customerEmail.trim()) {
      setError(t("book.emailRequiredInvoice"));
      return;
    }
    setLoading(true);
    try {
      const waitAndGreet = extras.waitAndGreet === "yes";
      const wheelchairNeeded =
        wheelchair ||
        extras.mobility === "wheelchair" ||
        extras.mobility === "manual_wc" ||
        extras.mobility === "power_wc" ||
        extras.wav === "wav";

      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: serviceMap[serviceType] || "STANDARD",
          pickupAddress,
          dropoffAddress,
          tripMode,
          scheduledDate: tripMode === "SCHEDULED" ? scheduledDate : "",
          scheduledTime: tripMode === "SCHEDULED" ? scheduledTime : "",
          passengerCount: passengers,
          luggageType: luggageMap[luggage] || "NONE",
          wheelchairNeeded,
          flightNumber: extras.flightNumber || null,
          airline: extras.airline || null,
          waitAndGreet,
          customerName,
          customerEmail: customerEmail || null,
          customerPhone,
          customerPhoneCode: phoneCode,
          languagePref,
          specialNotes: composedNotes() || null,
          paymentMethod: paymentMap[paymentMethod] || "CARD",
          cashAgreed,
        }),
      });
      const bookingData = await bookingRes.json();
      if (!bookingRes.ok) throw new Error(bookingData.error || t("book.errCreate"));
      setBookingId(bookingData.bookingId);
      setBookingRef(bookingData.bookingRef);
      if (bookingData.scheduledDate) setScheduledDate(bookingData.scheduledDate);
      if (bookingData.scheduledTime) setScheduledTime(bookingData.scheduledTime);

      const otpRes = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: bookingData.bookingId, phone: phoneCode + customerPhone }),
      });
      const otpData = await otpRes.json();
      if (!otpRes.ok) throw new Error(otpData.error || t("book.errOtpSend"));
      if (otpData.devOtp) setDevOtp(otpData.devOtp);
      setStep(2);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("book.errGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerify = async (otpCode: string) => {
    setError("");
    const res = await fetch("/api/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, otpCode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || t("otp.failed"));
    const phone = phoneCode + customerPhone;
    savePassengerTripSession({ bookingRef, bookingId, phone });
    setDispatchMode(data.dispatchMode || "");
    setBookingStatus(data.status || "VERIFIED");
    if (serviceType === "senior") {
      router.push(`/trip/${encodeURIComponent(bookingRef)}`);
      return;
    }
    setStep(3);
  };

  if (step === 2) {
    return (
      <OTPVerification
        onVerify={handleOTPVerify}
        bookingId={bookingId}
        phone={phoneCode + customerPhone}
        devOtp={devOtp}
      />
    );
  }

  if (step === 3) {
    return (
      <BookingConfirmation
        passengers={passengers}
        paymentMethod={paymentMethod}
        bookingRef={bookingRef}
        bookingId={bookingId}
        estimatedPrice={estimatedPrice}
        dispatchMode={dispatchMode}
        bookingStatus={bookingStatus}
        bookingData={{
          serviceType,
          pickupAddress,
          dropoffAddress,
          scheduledDate,
          scheduledTime,
          passengerCount: passengers,
          luggageType: luggage,
          wheelchairNeeded: wheelchair,
          flightNumber: extras.flightNumber,
          waitAndGreet: extras.waitAndGreet === "yes",
          customerName,
          customerPhone: phoneCode + customerPhone,
          customerEmail,
          paymentMethod,
          specialNotes: composedNotes(),
          bookingRef,
          status: bookingStatus || "VERIFIED",
          dispatchMode,
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-1">
        {WIZARD.map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => s.n < wizard && setWizard(s.n)}
            className={`flex-1 rounded-xl py-2 text-[11px] font-semibold ${
              wizard === s.n
                ? "bg-drivo-green text-white"
                : wizard > s.n
                  ? "bg-drivo-green-light text-drivo-green-dark"
                  : "bg-white text-drivo-text-muted border border-drivo-border"
            }`}
          >
            {s.n}. {s.l}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-drivo-red-light border border-red-300 rounded-xl">
          <p className="text-[13px] text-red-700 font-medium">{error}</p>
        </div>
      )}

      {wizard === 2 && (
        <AiAssist
          serviceType={serviceType}
          serviceName={t(`svc.${service.id}`)}
          languagePref={languagePref}
          onFill={applyAssist}
        />
      )}

      {wizard === 1 && (
        <div className="card space-y-3">
          <h3 className="font-bold text-drivo-text text-[16px]">{t("book.chooseService")}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BOOKING_SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setServiceType(s.id);
                  setExtras({});
                }}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left ${
                  serviceType === s.id ? "border-drivo-green bg-drivo-green-light" : "border-drivo-border"
                }`}
              >
                <span className="text-2xl">{s.icon}</span>
                <span>
                  <span className="block text-[14px] font-semibold">{t(`svc.${s.id}`)}</span>
                  <span className="block text-[11px] text-drivo-text-muted">{t(`svc.${s.id}B`)}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="text-[12px] text-drivo-text-secondary">
            {t(`svc.${service.id}B`)}. {t("book.serviceNext")}
          </p>
          <button type="button" className="btn-primary w-full" onClick={goNext}>
            {t("book.continue")} →
          </button>
        </div>
      )}

      {wizard === 2 && (
        <form
          className="card space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            goNext();
          }}
        >
          <h3 className="font-bold text-drivo-text text-[16px]">
            {service.icon} {t(`svc.${service.id}`)} — {t("book.whereWhen")}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTripMode("NOW")}
              className={`p-3 rounded-xl border-2 text-left ${
                tripMode === "NOW" ? "border-drivo-green bg-drivo-green-light" : "border-drivo-border"
              }`}
            >
              <span className="block text-[13px] font-semibold">⚡ {t("book.rideNow")}</span>
              <span className="text-[10px] text-drivo-text-muted">{t("book.rideNowSub")}</span>
            </button>
            <button
              type="button"
              onClick={() => setTripMode("SCHEDULED")}
              className={`p-3 rounded-xl border-2 text-left ${
                tripMode === "SCHEDULED" ? "border-drivo-green bg-drivo-green-light" : "border-drivo-border"
              }`}
            >
              <span className="block text-[13px] font-semibold">📅 {t("book.scheduled")}</span>
              <span className="text-[10px] text-drivo-text-muted">{t("book.scheduledSub")}</span>
            </button>
          </div>
          <AddressAutocomplete
            id="pickup"
            label={t("book.pickup")}
            value={pickupAddress}
            onChange={(v) => {
              setPickupAddress(v);
              onPickupChange?.(v);
            }}
            placeholder={t("book.pickupPh")}
          />
          <AddressAutocomplete
            id="dropoff"
            label={t("book.dropoff")}
            value={dropoffAddress}
            onChange={(v) => {
              setDropoffAddress(v);
              onDropoffChange?.(v);
            }}
            placeholder={t("book.dropoffPh")}
          />
          {pickupAddress && dropoffAddress && (
            <>
              <RouteMap compact pickupAddress={pickupAddress} dropoffAddress={dropoffAddress} />
              <PriceEstimate
                pickupAddress={pickupAddress}
                dropoffAddress={dropoffAddress}
                serviceType={serviceType}
                passengerCount={passengers}
                onPriceChange={setEstimatedPrice}
              />
              {serviceType === "senior" && (
                <p className="text-[12px] text-drivo-text-secondary bg-drivo-bg-soft rounded-xl px-3 py-2">
                  {t("book.seniorNote")}
                </p>
              )}
            </>
          )}
          {tripMode === "SCHEDULED" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1 block">{t("book.date")}</label>
                <input
                  type="date"
                  value={scheduledDate}
                  min={new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bratislava" }).format(new Date())}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="input text-[14px]"
                  required
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1 block">{t("book.time")}</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="input text-[14px]"
                  required
                />
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn-outline flex-1" onClick={() => setWizard(1)}>
              {t("book.back")}
            </button>
            <button type="submit" className="btn-primary flex-1">
              {t("book.next")}
            </button>
          </div>
        </form>
      )}

      {wizard === 3 && (
        <div className="card space-y-3">
          <h3 className="font-bold text-drivo-text text-[16px]">{extrasTitle(service, t)}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {service.extras.map((f) => (
              <div key={f.key} className={f.type === "text" ? "sm:col-span-2" : ""}>
                <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1 block">
                  {extraFieldLabel(service.id, f, t)}
                </label>
                {f.type === "select" ? (
                  <select
                    className="input text-[14px]"
                    value={extras[f.key] || ""}
                    onChange={(e) => setExtras((p) => ({ ...p, [f.key]: e.target.value }))}
                  >
                    {(f.options || []).map((o) => (
                      <option key={o.value + o.label} value={o.value}>
                        {extraOptionLabel(f.key, o.value, o.label, t)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="input text-[14px]"
                    value={extras[f.key] || ""}
                    placeholder={extraPlaceholder(f, t)}
                    onChange={(e) => setExtras((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>
          <PassengerCounter value={passengers} onChange={setPassengers} />
          <div>
            <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1 block">{t("book.luggage")}</label>
            <select
              className="input text-[14px]"
              value={luggage}
              onChange={(e) => setLuggage(e.target.value as LuggageType)}
            >
              <option value="none">{t("book.luggageNone")}</option>
              <option value="small">{t("book.luggageSmall")}</option>
              <option value="large">{t("book.luggageLarge")}</option>
            </select>
          </div>
          <LuggageWarning
            passengers={passengers}
            luggage={luggage}
            onSwitchService={() => {
              setServiceType("airport");
              setPassengers(Math.min(5, passengers));
            }}
          />
          {serviceType !== "accessible" && (
            <label className="flex items-center justify-between text-[13px]">
              <span>{t("book.wheelchair")}</span>
              <input type="checkbox" checked={wheelchair} onChange={(e) => setWheelchair(e.target.checked)} />
            </label>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn-outline flex-1" onClick={() => setWizard(2)}>
              {t("book.back")}
            </button>
            <button type="button" className="btn-primary flex-1" onClick={goNext}>
              {t("book.next")}
            </button>
          </div>
        </div>
      )}

      {wizard === 4 && (
        <form className="card space-y-3" onSubmit={handleSubmit}>
          <h3 className="font-bold text-drivo-text text-[16px]">{t("book.contactPay")}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-semibold mb-1 block">{t("book.name")}</label>
              <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
            </div>
            <div>
              <label className="text-[12px] font-semibold mb-1 block">
                {paymentMethod === "invoice" ? t("book.emailInvoice") : t("book.email")}
              </label>
              <input
                className="input"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required={paymentMethod === "invoice"}
              />
            </div>
          </div>
          <div>
            <label className="text-[12px] font-semibold mb-1 block">{t("book.phone")}</label>
            <div className="flex gap-2">
              <select value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)} className="input w-24">
                <option>+421</option>
                <option>+420</option>
                <option>+43</option>
                <option>+49</option>
                <option>+44</option>
              </select>
              <input className="input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
            </div>
          </div>
          <select className="input" value={languagePref} onChange={(e) => setLanguagePref(e.target.value)} aria-label={t("book.language")}>
            <option value="sk">{t("book.langSk")}</option>
            <option value="en">{t("book.langEn")}</option>
            <option value="de">{t("book.langDe")}</option>
            <option value="uk">{t("book.langUk")}</option>
            <option value="cs">{t("book.langCs")}</option>
          </select>
          <div className="grid grid-cols-3 gap-2">
            {(["card", "cash", "invoice"] as PaymentMethod[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setPaymentMethod(v);
                  setCashAgreed(false);
                }}
                className={`py-2 rounded-xl border-2 text-[12px] font-semibold ${
                  paymentMethod === v ? "border-drivo-green bg-drivo-green-light" : "border-drivo-border"
                }`}
              >
                {v === "card" ? t("book.payCard") : v === "cash" ? t("book.payCash") : t("book.payInvoice")}
              </button>
            ))}
          </div>
          {paymentMethod === "invoice" && (
            <p className="text-[12px] text-drivo-text-secondary bg-drivo-green-light rounded-xl px-3 py-2">
              {t("book.invoiceHint")}
            </p>
          )}
          {paymentMethod === "cash" && <CashWarning agreed={cashAgreed} onAgreeChange={setCashAgreed} />}
          <textarea
            className="input resize-none text-[13px]"
            rows={2}
            maxLength={500}
            placeholder={t("book.notes")}
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
          />
          <div className="flex gap-2">
            <button type="button" className="btn-outline flex-1" onClick={() => setWizard(3)}>
              {t("book.back")}
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading || (paymentMethod === "cash" && !cashAgreed)}
            >
              {loading ? t("book.creating") : t("book.verifyPhone")}
            </button>
          </div>
          <p className="text-center text-[11px] text-drivo-text-muted">
            {t("book.agreeTerms")}{" "}
            <Link href="/terms" className="underline">
              {t("book.termsLink")}
            </Link>{" "}
            {t("book.and")}{" "}
            <Link href="/privacy" className="underline">
              {t("book.privacyLink")}
            </Link>
            .
          </p>
        </form>
      )}
    </div>
  );
}
