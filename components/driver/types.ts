export interface DriverBooking {
  id: string;
  bookingRef: string;
  status: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  wheelchairNeeded: boolean;
  customerName: string;
  customerPhone: string;
  customerPhoneCode: string;
  paymentMethod: string;
  cashAgreed: boolean;
  specialNotes: string | null;
  flightNumber: string | null;
  waitAndGreet: boolean;
  luggageType: string;
  languagePref?: string | null;
  estimatedPrice?: number | null;
  platformFee?: number | null;
  driverPayout?: number | null;
  distanceKm?: number | null;
  offerExpiresAt?: string | null;
  dispatchMode?: string | null;
}

export const PICKUP_PHASE = new Set([
  "PENDING",
  "VERIFIED",
  "ASSIGNED",
  "CONFIRMED",
  "DRIVER_ENROUTE",
]);

export const DROPOFF_PHASE = new Set(["ARRIVED_PICKUP", "IN_PROGRESS"]);

export type TripPhase = "idle" | "to_pickup" | "at_pickup" | "to_dropoff" | "done";

export function tripPhase(status: string): TripPhase {
  if (status === "COMPLETED") return "done";
  if (status === "IN_PROGRESS") return "to_dropoff";
  if (status === "ARRIVED_PICKUP") return "at_pickup";
  if (PICKUP_PHASE.has(status)) return "to_pickup";
  return "idle";
}

export function activeTrip(bookings: DriverBooking[]): DriverBooking | null {
  const order = ["IN_PROGRESS", "ARRIVED_PICKUP", "DRIVER_ENROUTE", "ASSIGNED", "CONFIRMED", "VERIFIED", "PENDING"];
  for (const s of order) {
    const hit = bookings.find((b) => b.status === s);
    if (hit) return hit;
  }
  return null;
}
