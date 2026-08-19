"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface Booking {
  id: string;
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
  customerName: string;
  customerPhone: string;
  customerPhoneCode: string;
  customerEmail: string | null;
  languagePref?: string;
  paymentMethod: string;
  cashAgreed: boolean;
  specialNotes: string | null;
  phoneVerified: boolean;
  flightNumber: string | null;
  driverId: string | null;
  driver: any | null;
  estimatedPrice: number | null;
  distanceKm: number | null;
  createdAt: string;
}

const STATUSES = [
  "ADMIN_REVIEW",
  "PENDING",
  "OPEN_BOARD",
  "SEEKING_DRIVER",
  "OFFERED",
  "CONFIRMED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];

export default function AdminBookingsPage() {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetchBookings();
    fetchDrivers();
    const t = setInterval(fetchBookings, 10000);
    return () => clearInterval(t);
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await adminFetch("/api/admin/bookings");
      const data = await res.json();
      const list: Booking[] = data.bookings || [];
      setBookings(list);
      setSelectedBooking((prev) => {
        if (!prev) return prev;
        return list.find((b) => b.id === prev.id) || prev;
      });
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const res = await adminFetch("/api/admin/drivers");
      const data = await res.json();
      setDrivers(data.drivers || []);
    } catch (err) {
      console.error("Failed to fetch drivers:", err);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    setUpdating(true);
    try {
      const res = await adminFetch("/api/admin/bookings", {
        method: "PATCH",
        body: JSON.stringify({ bookingId, status: newStatus }),
      });

      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: newStatus } : b
          )
        );
        if (selectedBooking?.id === bookingId) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
        }
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(false);
    }
  };

  const assignDriver = async (bookingId: string, driverId: string) => {
    setUpdating(true);
    try {
      const res = await adminFetch("/api/admin/bookings", {
        method: "PATCH",
        body: JSON.stringify({
          bookingId,
          driverId,
          status: "ASSIGNED",
        }),
      });

      if (res.ok) {
        await fetchBookings(); // Refresh to get driver info
      }
    } catch (err) {
      console.error("Failed to assign driver:", err);
    } finally {
      setUpdating(false);
    }
  };

  const applyBooking = (booking: Booking) => {
    setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, ...booking } : b)));
    setSelectedBooking((prev) => (prev?.id === booking.id ? { ...prev, ...booking } : prev));
  };

  const saveSenior = async (payload: Record<string, unknown>, action: "save" | "approve_senior") => {
    if (!selectedBooking) return;
    setUpdating(true);
    setNotice("");
    try {
      const res = await adminFetch("/api/admin/bookings", {
        method: "PATCH",
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          action,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Update failed");
        return;
      }
      if (data.booking) applyBooking(data.booking);
      setNotice(
        action === "approve_senior"
          ? data.emailedPassenger
            ? "Passenger emailed and trip page on the website updated. Offering to nearest driver."
            : "No passenger email on file. Trip page on the website updated. Offering to nearest driver."
          : "Senior booking saved."
      );
      await fetchBookings();
    } catch (err) {
      console.error("Failed to update senior booking:", err);
      setNotice("Update failed");
    } finally {
      setUpdating(false);
    }
  };

  const filteredBookings =
    filter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">📋 {t("admin.bookings")}</h1>
          <p className="text-sm text-gray-500">
            {bookings.length} total bookings
          </p>
        </div>
        <button
          onClick={fetchBookings}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <FilterButton
          label="All"
          count={bookings.length}
          active={filter === "ALL"}
          onClick={() => setFilter("ALL")}
        />
        {STATUSES.map((s) => {
          const count = bookings.filter((b) => b.status === s).length;
          if (count === 0) return null;
          return (
            <FilterButton
              key={s}
              label={s}
              count={count}
              active={filter === s}
              onClick={() => setFilter(s)}
            />
          );
        })}
      </div>

      <div className="grid lg:grid-cols-[1fr,400px] gap-6">
        {/* Bookings Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {filteredBookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left p-3 font-semibold text-gray-600">Ref</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Status</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Service</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Customer</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Date</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Route</th>
                    <th className="text-left p-3 font-semibold text-gray-600">km / €</th>
                    <th className="text-left p-3 font-semibold text-gray-600">💳</th>
                    <th className="text-left p-3 font-semibold text-gray-600">♿</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      onClick={() => {
                        setNotice("");
                        setSelectedBooking(booking);
                      }}
                      className={`border-b border-gray-50 cursor-pointer transition-colors ${
                        selectedBooking?.id === booking.id
                          ? "bg-green-50"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="p-3 font-mono text-xs text-green-700">
                        {booking.bookingRef}
                      </td>
                      <td className="p-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="p-3">{getServiceIcon(booking.serviceType)}</td>
                      <td className="p-3">
                        <div className="font-medium">{booking.customerName}</div>
                        <div className="text-xs text-gray-400">
                          {booking.customerPhoneCode}{booking.customerPhone}
                        </div>
                      </td>
                      <td className="p-3 text-gray-600 whitespace-nowrap">
                        {booking.scheduledDate}<br/>
                        <span className="text-xs text-gray-400">{booking.scheduledTime}</span>
                      </td>
                      <td className="p-3 text-xs text-gray-600 max-w-[150px] truncate">
                        {booking.pickupAddress} → {booking.dropoffAddress}
                      </td>
                      <td className="p-3 text-xs whitespace-nowrap">
                        {booking.distanceKm != null ? `${booking.distanceKm} km` : "—"}
                        <br />
                        <span className="font-semibold text-green-800">
                          {booking.estimatedPrice != null ? `€${booking.estimatedPrice.toFixed(2)}` : "—"}
                        </span>
                      </td>
                      <td className="p-3">{getPaymentIcon(booking.paymentMethod)}</td>
                      <td className="p-3">{booking.wheelchairNeeded ? "♿" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="text-gray-500">No bookings found.</p>
            </div>
          )}
        </div>

        {/* Booking Detail Panel */}
        {selectedBooking ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 h-fit sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <DetailRow label="Ref" value={selectedBooking.bookingRef} />
              <DetailRow label="Status">
                <StatusBadge status={selectedBooking.status} />
              </DetailRow>
              <DetailRow label="Service" value={`${getServiceIcon(selectedBooking.serviceType)} ${selectedBooking.serviceType}`} />
              <DetailRow label="Customer" value={selectedBooking.customerName} />
              <DetailRow label="Phone" value={`${selectedBooking.customerPhoneCode}${selectedBooking.customerPhone}`} />
              {selectedBooking.customerEmail && (
                <DetailRow label="Email" value={selectedBooking.customerEmail} />
              )}
              <DetailRow label="Date" value={`${selectedBooking.scheduledDate} ${selectedBooking.scheduledTime}`} />
              <DetailRow label="From" value={selectedBooking.pickupAddress} />
              <DetailRow label="To" value={selectedBooking.dropoffAddress} />
              <DetailRow
                label="Distance"
                value={selectedBooking.distanceKm != null ? `${selectedBooking.distanceKm} km` : "Not set"}
              />
              <DetailRow
                label="Fare"
                value={
                  selectedBooking.estimatedPrice != null
                    ? `€${selectedBooking.estimatedPrice.toFixed(2)}`
                    : "Not set"
                }
              />
              <DetailRow label="Passengers" value={String(selectedBooking.passengerCount)} />
              <DetailRow label="Language" value={selectedBooking.languagePref || "slovak"} />
              <DetailRow label="Payment" value={`${getPaymentIcon(selectedBooking.paymentMethod)} ${selectedBooking.paymentMethod}`} />
              {selectedBooking.wheelchairNeeded && (
                <DetailRow label="Wheelchair" value="♿ YES" />
              )}
              {selectedBooking.flightNumber && (
                <DetailRow label="Flight" value={`✈️ ${selectedBooking.flightNumber}`} />
              )}
              {selectedBooking.specialNotes && (
                <DetailRow label="Notes" value={selectedBooking.specialNotes} />
              )}
              <DetailRow label="Phone Verified" value={selectedBooking.phoneVerified ? "✅ Yes" : "❌ No"} />
              <DetailRow label="Created" value={new Date(selectedBooking.createdAt).toLocaleString()} />
            </div>

            {selectedBooking.serviceType === "SENIOR" && (
              <SeniorReviewForm
                booking={selectedBooking}
                updating={updating}
                notice={notice}
                onSave={(payload) => saveSenior(payload, "save")}
                onApprove={(payload) => saveSenior(payload, "approve_senior")}
              />
            )}

            {/* Change Status */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-2">
                CHANGE STATUS
              </p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateBookingStatus(selectedBooking.id, s)}
                    disabled={updating || selectedBooking.status === s}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedBooking.status === s
                        ? "bg-green-100 text-green-700 ring-2 ring-green-300"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    } disabled:opacity-50`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Assign Driver */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-2">
                ASSIGN DRIVER
              </p>
              <p className="text-xs text-gray-400 mb-2">
                Use this if no online driver accepted, or to assign a scheduled job.
              </p>
              {drivers.length > 0 ? (
                <select
                  value={selectedBooking.driverId || ""}
                  onChange={(e) =>
                    assignDriver(selectedBooking.id, e.target.value)
                  }
                  disabled={updating}
                  className="w-full h-10 px-3 border border-gray-200 rounded-xl text-sm"
                >
                  <option value="">-- Select driver --</option>
                  {drivers.map((d: any) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName} ({d.phone})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-gray-400">
                  No drivers yet. Add drivers in the Drivers section.
                </p>
              )}
            </div>

            {/* Quick Actions */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
              <a
                href={`https://wa.me/${selectedBooking.customerPhoneCode.replace("+", "")}${selectedBooking.customerPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-3 py-2 bg-green-50 text-green-700 rounded-xl text-xs font-semibold hover:bg-green-100 transition-colors"
              >
                💬 WhatsApp
              </a>
              <a
                href={`tel:${selectedBooking.customerPhoneCode}${selectedBooking.customerPhone}`}
                className="flex-1 text-center px-3 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                📞 Call
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center h-fit">
            <div className="text-3xl mb-3">👆</div>
            <p className="text-gray-500 text-sm">
              Click a booking to see details
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper components
function FilterButton({ label, count, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
        active
          ? "bg-green-700 text-white"
          : "bg-white text-gray-600 border border-gray-200 hover:border-green-300"
      }`}
    >
      {label} ({count})
    </button>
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
    IN_PROGRESS: "bg-cyan-100 text-cyan-700",
    COMPLETED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    NO_SHOW: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100"}`}>
      {status}
    </span>
  );
}

function DetailRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start">
      <span className="text-gray-500 text-xs font-medium">{label}</span>
      {children || <span className="text-gray-900 font-medium text-right max-w-[60%]">{value}</span>}
    </div>
  );
}

function getServiceIcon(type: string) {
  const icons: Record<string, string> = { STANDARD: "🚕", ACCESSIBLE: "♿", SENIOR: "👴", CHILDREN: "👶", AIRPORT: "✈️" };
  return icons[type] || "🚗";
}

function getPaymentIcon(method: string) {
  const icons: Record<string, string> = { CARD: "💳", CASH: "💵", INVOICE: "🏢" };
  return icons[method] || "💰";
}

function SeniorReviewForm({
  booking,
  updating,
  notice,
  onSave,
  onApprove,
}: {
  booking: Booking;
  updating: boolean;
  notice: string;
  onSave: (payload: Record<string, unknown>) => void;
  onApprove: (payload: Record<string, unknown>) => void;
}) {
  const [pickupAddress, setPickupAddress] = useState(booking.pickupAddress);
  const [dropoffAddress, setDropoffAddress] = useState(booking.dropoffAddress);
  const [scheduledDate, setScheduledDate] = useState(booking.scheduledDate);
  const [scheduledTime, setScheduledTime] = useState(booking.scheduledTime);
  const [distanceKm, setDistanceKm] = useState(
    booking.distanceKm != null ? String(booking.distanceKm) : ""
  );
  const [estimatedPrice, setEstimatedPrice] = useState(
    booking.estimatedPrice != null ? String(booking.estimatedPrice) : ""
  );
  const [specialNotes, setSpecialNotes] = useState(booking.specialNotes || "");
  const [passengerCount, setPassengerCount] = useState(String(booking.passengerCount));

  useEffect(() => {
    setPickupAddress(booking.pickupAddress);
    setDropoffAddress(booking.dropoffAddress);
    setScheduledDate(booking.scheduledDate);
    setScheduledTime(booking.scheduledTime);
    setDistanceKm(booking.distanceKm != null ? String(booking.distanceKm) : "");
    setEstimatedPrice(booking.estimatedPrice != null ? String(booking.estimatedPrice) : "");
    setSpecialNotes(booking.specialNotes || "");
    setPassengerCount(String(booking.passengerCount));
  }, [booking.id, booking.status, booking.estimatedPrice, booking.distanceKm, booking.pickupAddress, booking.dropoffAddress]);

  const payload = () => ({
    pickupAddress,
    dropoffAddress,
    scheduledDate,
    scheduledTime,
    distanceKm: distanceKm === "" ? null : Number(distanceKm),
    estimatedPrice: estimatedPrice === "" ? null : Number(estimatedPrice),
    specialNotes,
    passengerCount: Number(passengerCount) || booking.passengerCount,
  });

  const canApprove =
    booking.phoneVerified &&
    Number(estimatedPrice) > 0 &&
    !["ASSIGNED", "CONFIRMED", "DRIVER_ENROUTE", "ARRIVED_PICKUP", "IN_PROGRESS", "COMPLETED", "CANCELLED", "OFFERED"].includes(
      booking.status
    );

  return (
    <div className="mt-5 pt-4 border-t border-indigo-100">
      <p className="text-xs font-semibold text-indigo-700 mb-1">SENIOR REVIEW</p>
      <p className="text-xs text-gray-500 mb-3">
        Edit the trip, set the fare, then send it to the passenger website trip page (and email if they gave one) plus the nearest online driver.
      </p>
      {notice && <p className="text-xs text-indigo-800 bg-indigo-50 rounded-lg px-3 py-2 mb-3">{notice}</p>}
      <div className="space-y-2">
        <label className="block text-[11px] font-medium text-gray-500">Pickup</label>
        <textarea
          value={pickupAddress}
          onChange={(e) => setPickupAddress(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2"
          rows={2}
        />
        <label className="block text-[11px] font-medium text-gray-500">Drop-off</label>
        <textarea
          value={dropoffAddress}
          onChange={(e) => setDropoffAddress(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2"
          rows={2}
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-gray-500">Date</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full h-10 text-sm border border-gray-200 rounded-xl px-3"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-500">Time</label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full h-10 text-sm border border-gray-200 rounded-xl px-3"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-gray-500">Km</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              className="w-full h-10 text-sm border border-gray-200 rounded-xl px-3"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-500">Fare €</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
              className="w-full h-10 text-sm border border-gray-200 rounded-xl px-3"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-500">Pax</label>
            <input
              type="number"
              min="1"
              max="6"
              value={passengerCount}
              onChange={(e) => setPassengerCount(e.target.value)}
              className="w-full h-10 text-sm border border-gray-200 rounded-xl px-3"
            />
          </div>
        </div>
        <label className="block text-[11px] font-medium text-gray-500">Notes / assistance</label>
        <textarea
          value={specialNotes}
          onChange={(e) => setSpecialNotes(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2"
          rows={3}
        />
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            disabled={updating}
            onClick={() => onSave(payload())}
            className="w-full h-10 rounded-xl bg-gray-100 text-gray-800 text-sm font-semibold hover:bg-gray-200 disabled:opacity-50"
          >
            Save edits
          </button>
          <button
            type="button"
            disabled={updating || !canApprove}
            onClick={() => onApprove(payload())}
            className="w-full h-11 rounded-xl bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 disabled:opacity-50"
          >
            Send to passenger & nearest driver
          </button>
          {!booking.phoneVerified && (
            <p className="text-[11px] text-amber-700">Wait until the passenger verifies their phone (OTP).</p>
          )}
          {booking.phoneVerified && !(Number(estimatedPrice) > 0) && (
            <p className="text-[11px] text-amber-700">Enter a fare before sending this ride out.</p>
          )}
        </div>
      </div>
    </div>
  );
}