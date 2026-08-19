import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { phonesMatch } from "@/lib/passenger-trip";

const ASSIGNED = [
  "ASSIGNED",
  "CONFIRMED",
  "DRIVER_ENROUTE",
  "ARRIVED_PICKUP",
  "IN_PROGRESS",
  "COMPLETED",
];

/**
 * POST /api/bookings/passenger — Passenger trip view (ref + phone).
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bookingRef = String(body.bookingRef || "").trim();
    const phone = String(body.phone || "").trim();

    if (!bookingRef || !phone) {
      return NextResponse.json({ error: "Booking reference and phone are required" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { bookingRef },
      include: {
        driver: {
          select: { fullName: true, phone: true, vehiclePlate: true, vehicleType: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const storedPhone = `${booking.customerPhoneCode || ""}${booking.customerPhone || ""}`;
    if (!phonesMatch(storedPhone, phone) && !phonesMatch(booking.customerPhone, phone)) {
      return NextResponse.json({ error: "Phone does not match this booking" }, { status: 403 });
    }

    const reviewed = booking.status !== "ADMIN_REVIEW" && booking.status !== "PENDING";
    const showDriver = ASSIGNED.includes(booking.status) && booking.driver;

    return NextResponse.json({
      trip: {
        bookingId: booking.id,
        bookingRef: booking.bookingRef,
        status: booking.status,
        serviceType: booking.serviceType,
        pickupAddress: booking.pickupAddress,
        dropoffAddress: booking.dropoffAddress,
        scheduledDate: booking.scheduledDate,
        scheduledTime: booking.scheduledTime,
        passengerCount: booking.passengerCount,
        luggageType: booking.luggageType,
        wheelchairNeeded: booking.wheelchairNeeded,
        specialNotes: booking.specialNotes,
        paymentMethod: booking.paymentMethod,
        languagePref: booking.languagePref,
        fare: reviewed ? booking.estimatedPrice : null,
        distanceKm: reviewed ? booking.distanceKm : null,
        reviewed,
        driver: showDriver
          ? {
              name: booking.driver!.fullName,
              phone: booking.driver!.phone,
              plate: booking.driver!.vehiclePlate,
              vehicle: booking.driver!.vehicleType,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Passenger trip fetch error:", error);
    return NextResponse.json({ error: "Failed to load trip" }, { status: 500 });
  }
}
