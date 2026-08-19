export const TRIP_SESSION_KEY = "drivo-passenger-trip";

export function passengerTripUrl(bookingRef: string) {
  const base = (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}/trip/${encodeURIComponent(bookingRef)}`;
}

export function digitsOnly(value: string) {
  return (value || "").replace(/\D/g, "");
}

export function phonesMatch(stored: string, entered: string) {
  const a = digitsOnly(stored);
  const b = digitsOnly(entered);
  if (a.length < 6 || b.length < 6) return a.length > 0 && a === b;
  return a.endsWith(b) || b.endsWith(a);
}

export type PassengerTripSession = {
  bookingRef: string;
  bookingId: string;
  phone: string;
};

export function savePassengerTripSession(session: PassengerTripSession) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(TRIP_SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

export function readPassengerTripSession(bookingRef?: string): PassengerTripSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(TRIP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PassengerTripSession;
    if (bookingRef && parsed.bookingRef !== bookingRef) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function passengerStatusCopy(status: string, serviceType: string) {
  const senior = serviceType === "SENIOR";
  if (status === "ADMIN_REVIEW" || (senior && status === "PENDING")) {
    return {
      title: "Dispatch is reviewing your trip",
      body: "Stay on this page. When dispatch sets the fare, it will appear here — not only by email.",
    };
  }
  if (status === "SEEKING_DRIVER" || status === "OFFERED") {
    return {
      title: "Fare confirmed — finding your driver",
      body: "Dispatch approved your trip. We are offering it to the nearest available driver.",
    };
  }
  if (status === "ASSIGNED" || status === "CONFIRMED") {
    return { title: "Driver assigned", body: "Your driver has the trip. Please be ready at pickup." };
  }
  if (status === "DRIVER_ENROUTE") {
    return { title: "Driver is on the way", body: "Your driver is heading to pickup." };
  }
  if (status === "ARRIVED_PICKUP") {
    return { title: "Driver has arrived", body: "Your driver is at the pickup point." };
  }
  if (status === "IN_PROGRESS") {
    return { title: "Trip in progress", body: "You are on the way to drop-off." };
  }
  if (status === "COMPLETED") {
    return { title: "Trip completed", body: "Thank you for riding with Drivo." };
  }
  if (status === "CANCELLED") {
    return { title: "Trip cancelled", body: "This booking is no longer active." };
  }
  if (status === "OPEN_BOARD") {
    return { title: "On the driver board", body: "A driver will pick this scheduled ride." };
  }
  return { title: "Booking received", body: "We will update this page as dispatch reviews your trip." };
}
