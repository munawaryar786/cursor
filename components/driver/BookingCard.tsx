"use client";

import { mapsDir } from "@/lib/geo";
import {
  DROPOFF_PHASE,
  PICKUP_PHASE,
  type DriverBooking,
} from "@/components/driver/types";
import FareBreakdown from "@/components/driver/FareBreakdown";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function BookingCard({
  booking,
  coords,
  expanded,
  onToggle,
  onStatusUpdate,
  onCashConfirm,
  updating,
  onClaim,
}: {
  booking: DriverBooking;
  coords: { lat: number; lng: number } | null;
  expanded: boolean;
  onToggle: () => void;
  onStatusUpdate: (id: string, status: string, cash?: boolean) => void;
  onCashConfirm: () => void;
  updating: boolean;
  onClaim?: (id: string) => void;
}) {
  const { t } = useLanguage();
  const isBoard = booking.status === "OPEN_BOARD";
  const showDropoff =
    DROPOFF_PHASE.has(booking.status) ||
    booking.status === "COMPLETED" ||
    isBoard ||
    booking.dispatchMode === "SCHEDULED";
  const goingToPickup = PICKUP_PHASE.has(booking.status);

  const serviceIcons: Record<string, string> = {
    STANDARD: "🚕",
    ACCESSIBLE: "♿",
    SENIOR: "👴",
    CHILDREN: "👶",
    AIRPORT: "✈️",
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-gray-100 text-gray-700 border-gray-200",
    VERIFIED: "bg-gray-100 text-gray-700 border-gray-200",
    ASSIGNED: "bg-purple-100 text-purple-700 border-purple-200",
    CONFIRMED: "bg-blue-100 text-blue-700 border-blue-200",
    DRIVER_ENROUTE: "bg-cyan-100 text-cyan-700 border-cyan-200",
    ARRIVED_PICKUP: "bg-indigo-100 text-indigo-700 border-indigo-200",
    IN_PROGRESS: "bg-amber-100 text-amber-700 border-amber-200",
    OPEN_BOARD: "bg-teal-100 text-teal-800 border-teal-200",
    SEEKING_DRIVER: "bg-orange-100 text-orange-800 border-orange-200",
    OFFERED: "bg-pink-100 text-pink-800 border-pink-200",
  };

  const statusLabel: Record<string, string> = {
    PENDING: t("driver.statusPending"),
    VERIFIED: t("driver.statusVerified"),
    ASSIGNED: t("driver.statusAssigned"),
    CONFIRMED: t("driver.statusConfirmed"),
    DRIVER_ENROUTE: t("driver.statusEnroute"),
    ARRIVED_PICKUP: t("driver.statusArrived"),
    IN_PROGRESS: t("driver.statusProgress"),
    COMPLETED: t("driver.statusDone"),
    OPEN_BOARD: t("driver.statusBoard"),
    SEEKING_DRIVER: t("driver.statusSeeking"),
    OFFERED: t("driver.statusOffered"),
  };

  const getNextAction = () => {
    switch (booking.status) {
      case "PENDING":
      case "VERIFIED":
      case "ASSIGNED":
      case "CONFIRMED":
        return { label: t("driver.actEnroute"), nextStatus: "DRIVER_ENROUTE" };
      case "DRIVER_ENROUTE":
        return { label: t("driver.actArrived"), nextStatus: "ARRIVED_PICKUP" };
      case "ARRIVED_PICKUP":
        if (booking.paymentMethod === "CASH") {
          return { label: t("driver.actCashGo"), nextStatus: "CASH_CONFIRM" };
        }
        return { label: t("driver.actGo"), nextStatus: "IN_PROGRESS" };
      case "IN_PROGRESS":
        return { label: t("driver.actDone"), nextStatus: "COMPLETED" };
      default:
        return null;
    }
  };

  const nextAction = getNextAction();

  return (
    <div
      className={`bg-white border-2 rounded-2xl overflow-hidden ${
        statusColors[booking.status] || "border-gray-200"
      }`}
    >
      <button type="button" onClick={onToggle} className="w-full p-4 text-left">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{serviceIcons[booking.serviceType] || "🚗"}</span>
            <span className="text-xs font-mono text-gray-400">{booking.bookingRef}</span>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full font-semibold ${
              statusColors[booking.status] || "bg-gray-100 text-gray-600"
            }`}
          >
            {statusLabel[booking.status] || booking.status}
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-green-600 text-sm">1.</span>
            <span className="text-sm font-medium text-gray-900 truncate">{booking.pickupAddress}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-red-500 text-sm">2.</span>
            <span className="text-sm font-medium text-gray-900 truncate">
              {showDropoff ? booking.dropoffAddress : t("driver.dropHidden")}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          <span>{booking.scheduledDate}</span>
          <span className="font-semibold text-gray-800">{booking.scheduledTime}</span>
          <span>{booking.passengerCount} pax</span>
          {booking.wheelchairNeeded && <span>♿</span>}
          {booking.paymentMethod === "CASH" && (
            <span className="text-amber-600 font-semibold">CASH</span>
          )}
          {booking.driverPayout != null && (
            <span className="text-green-700 font-semibold">€{Number(booking.driverPayout).toFixed(2)}</span>
          )}
        </div>
      </button>

      {isBoard && onClaim && (
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={() => onClaim(booking.id)}
            disabled={updating}
            className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-sm disabled:opacity-50"
          >
            {updating ? "…" : t("driver.claim")}
          </button>
        </div>
      )}

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
          <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-semibold">
            {[t("driver.statusEnroute"), t("driver.statusArrived"), t("driver.actGo"), t("driver.statusDone")].map((label, i) => {
              const step =
                booking.status === "COMPLETED"
                  ? 3
                  : booking.status === "IN_PROGRESS"
                    ? 2
                    : booking.status === "ARRIVED_PICKUP"
                      ? 1
                      : booking.status === "DRIVER_ENROUTE"
                        ? 0
                        : -1;
              const on = i <= step;
              return (
                <div
                  key={label}
                  className={`rounded-lg py-1 ${on ? "bg-green-100 text-green-800" : "bg-gray-50 text-gray-400"}`}
                >
                  {label}
                </div>
              );
            })}
          </div>

          {!isBoard && (
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs font-semibold text-gray-500 mb-1">ZÁKAZNÍK</p>
            <p className="text-sm font-medium">{booking.customerName}</p>
            {booking.languagePref && (
              <p className="text-xs text-gray-500 mt-0.5">Jazyk: {booking.languagePref}</p>
            )}
            <div className="flex gap-2 mt-2">
              <a
                href={`tel:${booking.customerPhoneCode}${booking.customerPhone}`}
                className="flex-1 text-center py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold"
              >
                Zavolať
              </a>
              <a
                href={`https://wa.me/${booking.customerPhoneCode.replace("+", "")}${booking.customerPhone.replace(/\s/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center py-2 bg-green-50 text-green-700 rounded-lg text-xs font-semibold"
              >
                WhatsApp
              </a>
            </div>
          </div>
          )}

          <div className="text-xs space-y-1 text-gray-600">
            <div className="flex justify-between">
              <span>Batožina:</span>
              <span className="font-medium">{booking.luggageType}</span>
            </div>
            <div className="flex justify-between">
              <span>Platba:</span>
              <span className="font-medium">{booking.paymentMethod}</span>
            </div>
            <FareBreakdown
              estimatedPrice={booking.estimatedPrice}
              platformFee={booking.platformFee}
              driverPayout={booking.driverPayout}
            />
            {booking.flightNumber && (
              <div className="flex justify-between">
                <span>Let:</span>
                <span className="font-medium">{booking.flightNumber}</span>
              </div>
            )}
            {booking.waitAndGreet && (
              <div className="flex justify-between">
                <span>Wait & Greet:</span>
                <span className="font-medium text-green-600">Áno</span>
              </div>
            )}
            {booking.specialNotes && (
              <div className="mt-2 p-2 bg-amber-50 rounded-lg">
                <span className="font-semibold">Poznámky: </span>
                {booking.specialNotes}
              </div>
            )}
          </div>

          {goingToPickup && (
            <a
              href={mapsDir(booking.pickupAddress, coords)}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-3 bg-blue-600 text-white font-bold rounded-xl text-sm text-center"
            >
              Navigovať k zákazníkovi
            </a>
          )}

          {showDropoff && booking.status !== "COMPLETED" && (
            <a
              href={mapsDir(booking.dropoffAddress, coords)}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-3 bg-red-600 text-white font-bold rounded-xl text-sm text-center"
            >
              Navigovať do cieľa
            </a>
          )}

          {booking.paymentMethod === "CASH" && booking.status === "ARRIVED_PICKUP" && (
            <div className="p-3 bg-amber-50 border-2 border-amber-300 rounded-xl">
              <p className="text-sm font-bold text-amber-800">HOTOVOSŤ</p>
              <p className="text-xs text-amber-700 mt-1">
                Platba pred odchodom do cieľa. Potvrďte tlačidlom nižšie.
              </p>
            </div>
          )}

          {nextAction && (
            <button
              type="button"
              onClick={() => {
                if (nextAction.nextStatus === "CASH_CONFIRM") onCashConfirm();
                else onStatusUpdate(booking.id, nextAction.nextStatus);
              }}
              disabled={updating}
              className="w-full py-3 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl text-sm disabled:opacity-50"
            >
              {updating ? "Aktualizujem..." : nextAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
