"use client";
import { useState } from "react";
import Link from "next/link";
import type { PaymentMethod } from "@/types/booking";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface Props {
  passengers: number;
  paymentMethod: PaymentMethod;
  bookingRef: string;
  bookingId: string;
  estimatedPrice?: number;
  dispatchMode?: string;
  bookingStatus?: string;
  bookingData: Record<string, unknown> | null;
}

export default function BookingConfirmation({ passengers, paymentMethod, bookingRef, bookingId, estimatedPrice, dispatchMode, bookingStatus, bookingData }: Props) {
  const { t } = useLanguage();
  const [paying, setPaying] = useState(false);
  const isSenior = bookingData?.serviceType === "SENIOR" || bookingData?.serviceType === "senior";

  const handlePrint = () => {
    window.print();
  };

  const handleStripePayment = async () => {
    setPaying(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          amount: estimatedPrice || 0,
          currency: "EUR",
        }),
      });

      const data = await res.json();

      if (data.success && data.sessionUrl) {
        // Redirect to Stripe Checkout
        window.location.href = data.sessionUrl;
      } else {
        alert(t("confirm.payFail") + ": " + (data.error || t("book.errGeneric")));
        setPaying(false);
      }
    } catch (error) {
        alert(t("confirm.payError"));
      setPaying(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8 md:py-16">
      <div className="card text-center">
        <div className="w-20 h-20 bg-drivo-green-light rounded-full flex items-center justify-center text-4xl mx-auto mb-6 animate-scale-in">✅</div>
        <h2 className="text-[22px] font-bold text-drivo-text mb-2">
          {isSenior ? t("confirm.seniorTitle") : t("confirm.title")}
        </h2>
        <p className="text-[14px] text-drivo-text-secondary mb-8">
          {isSenior
            ? t("confirm.seniorSub")
            : dispatchMode === "SCHEDULED"
            ? t("confirm.board")
            : t("confirm.finding")}
        </p>

        {/* Printable Section */}
        <div className="printable-booking">
          {/* Print Header */}
          <div className="print-header hidden print:block">
            <div className="print-logo">Drivo s.r.o.</div>
            <div className="print-subtitle">Bratislava, Slovakia | VAT: SK2122572452</div>
            <div className="print-subtitle">info@drivo.sk | +421 908 467 335</div>
            <h1 className="print-title mt-4">{t("confirm.printTitle")}</h1>
          </div>

          <div className="bg-drivo-bg-soft rounded-2xl p-5 text-left mb-6 space-y-3 text-[14px]">
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.ref")}</span>
              <span className="font-bold text-drivo-green">{bookingRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.service")}</span>
              <span className="font-semibold">
                {t(`svc.${String(bookingData?.serviceType || "standard").toLowerCase()}`, t("confirm.standard"))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.type")}</span>
              <span className="font-semibold">
                {dispatchMode === "SCHEDULED" ? t("confirm.scheduled") : t("confirm.rideNow")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.date")}</span>
              <span className="font-semibold">
                {dispatchMode === "SCHEDULED"
                  ? `${bookingData?.scheduledDate as string || ""} ${bookingData?.scheduledTime as string || ""}`
                  : t("confirm.asap")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.from")}</span>
              <span className="font-semibold text-right max-w-[200px] truncate">{bookingData?.pickupAddress as string || ""}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.to")}</span>
              <span className="font-semibold text-right max-w-[200px] truncate">{bookingData?.dropoffAddress as string || ""}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.passengers")}</span>
              <span className="font-semibold">{passengers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.luggage")}</span>
              <span className="font-semibold capitalize">{bookingData?.luggageType as string || t("book.luggageNone")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.wheelchair")}</span>
              <span className="font-semibold">{bookingData?.wheelchairNeeded ? t("confirm.yes") : t("confirm.no")}</span>
            </div>
            {Boolean(bookingData?.flightNumber) && (
              <div className="flex justify-between">
                <span className="text-drivo-text-secondary">{t("confirm.flight")}</span>
                <span className="font-semibold">{String(bookingData?.flightNumber)}</span>
              </div>
            )}
            {Boolean(bookingData?.waitAndGreet) && (
              <div className="flex justify-between">
                <span className="text-drivo-text-secondary">{t("confirm.waitGreet")}</span>
                <span className="font-semibold text-drivo-green">{t("confirm.yes")} ✓</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.customer")}</span>
              <span className="font-semibold">{bookingData?.customerName as string || ""}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.phone")}</span>
              <span className="font-semibold">{bookingData?.customerPhone as string || ""}</span>
            </div>
            {Boolean(bookingData?.customerEmail) && (
              <div className="flex justify-between">
                <span className="text-drivo-text-secondary">{t("confirm.email")}</span>
                <span className="font-semibold">{String(bookingData?.customerEmail)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.lang")}</span>
              <span className="font-semibold">{bookingData?.languagePref as string || t("book.langSk")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.payment")}</span>
              <span className="font-semibold">
                {paymentMethod === "cash" ? t("book.payCash") : paymentMethod === "invoice" ? t("book.payInvoice") : t("book.payCard")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-drivo-text-secondary">{t("confirm.status")}</span>
              <span className="font-semibold text-drivo-green">
                {isSenior || bookingStatus === "ADMIN_REVIEW"
                  ? t("confirm.waitingReview")
                  : bookingStatus === "OPEN_BOARD"
                  ? t("confirm.onBoard")
                  : bookingStatus === "OFFERED" || bookingStatus === "SEEKING_DRIVER"
                    ? t("confirm.findingDriver")
                    : t("confirm.verified")}
              </span>
            </div>
            {Boolean(bookingData?.specialNotes) && (
              <div className="pt-3 border-t border-drivo-border">
                <span className="text-drivo-text-secondary block mb-1">{t("confirm.notes")}:</span>
                <span className="font-semibold">{String(bookingData?.specialNotes)}</span>
              </div>
            )}
          </div>

          {/* Print-Only Footer */}
          <div className="hidden print:block print-footer">
            <p>{t("confirm.printDate")}: {new Date().toLocaleDateString()}</p>
            <p>{t("confirm.thanks")}</p>
            <p>{t("confirm.support")}</p>
          </div>

          {paymentMethod === "cash" && (
            <div className={`p-4 bg-drivo-amber-light rounded-2xl mb-6 text-left ${paymentMethod === "cash" ? "print:block" : ""}`}>
              <p className="text-[13px] text-amber-700 font-semibold">💰 {t("confirm.cashNote")}</p>
            </div>
          )}
          {paymentMethod === "invoice" && Boolean(bookingData?.customerEmail) && (
            <div className="p-4 bg-drivo-green-light rounded-2xl mb-6 text-left">
              <p className="text-[13px] text-drivo-green font-semibold">
                📧 {isSenior ? t("confirm.invoiceAfterReview") : t("confirm.invoiceSent")}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3 no-print">
          {paymentMethod === "card" && !isSenior && (
            <button
              onClick={handleStripePayment}
              disabled={paying}
              className="btn-primary w-full"
            >
              {paying ? t("confirm.paying") : t("confirm.payStripe")}
            </button>
          )}
          <a href="https://wa.me/421908467335" className="btn-outline w-full">💬 {t("confirm.whatsapp")}</a>
          <button onClick={handlePrint} className="btn-outline w-full">🖨️ {t("confirm.print")}</button>
          <Link href="/" className="block text-[13px] text-drivo-green font-medium hover:underline mt-4">{t("confirm.home")}</Link>
        </div>
      </div>
    </div>
  );
}