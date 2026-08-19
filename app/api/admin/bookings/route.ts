import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyDriverJobAssigned } from "@/lib/driver-notify";
import { requireAdmin } from "@/lib/admin-auth";
import { splitFare } from "@/lib/pricing";
import { calculateDistance } from "@/lib/google-maps";
import { sendCustomerConfirmation, sendPassengerInvoice } from "@/lib/email";
import { bookingToInvoiceData } from "@/lib/invoice";
import { releaseSeniorToNearestDriver } from "@/lib/dispatch";
import { passengerTripUrl } from "@/lib/passenger-trip";

function seniorEmailPayload(booking: {
  bookingRef: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  customerName: string;
  customerPhone: string;
  customerPhoneCode: string;
  customerEmail: string | null;
  languagePref: string;
  paymentMethod: string;
  wheelchairNeeded: boolean;
  luggageType: string;
  specialNotes: string | null;
  estimatedPrice: number | null;
  distanceKm: number | null;
  flightNumber: string | null;
  airline: string | null;
  waitAndGreet: boolean;
}) {
  return {
    bookingRef: booking.bookingRef,
    serviceType: booking.serviceType,
    pickupAddress: booking.pickupAddress,
    dropoffAddress: booking.dropoffAddress,
    scheduledDate: booking.scheduledDate,
    scheduledTime: booking.scheduledTime,
    passengerCount: booking.passengerCount,
    customerName: booking.customerName,
    customerPhone: `${booking.customerPhoneCode}${booking.customerPhone}`,
    customerEmail: booking.customerEmail,
    languagePref: booking.languagePref,
    paymentMethod: booking.paymentMethod,
    wheelchairNeeded: booking.wheelchairNeeded,
    luggageType: booking.luggageType,
    specialNotes: booking.specialNotes,
    estimatedPrice: booking.estimatedPrice || undefined,
    distanceKm: booking.distanceKm || undefined,
    flightNumber: booking.flightNumber,
    airline: booking.airline,
    waitAndGreet: booking.waitAndGreet,
    customerHeadline: "Your senior ride is confirmed",
    customerIntro:
      "Dispatch has reviewed your booking and set the fare below. The same details are on your trip page on the Drivo website. We are now matching the nearest available driver.",
    tripUrl: passengerTripUrl(booking.bookingRef),
  };
}

/**
 * GET /api/admin/bookings — List all bookings
 */
export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      include: { driver: true },
      take: 100,
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("❌ Admin bookings fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/bookings — Update booking, assign driver, or approve a senior ride
 */
export async function PATCH(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const {
      bookingId,
      status,
      driverId,
      action,
      pickupAddress,
      dropoffAddress,
      scheduledDate,
      scheduledTime,
      specialNotes,
      estimatedPrice,
      distanceKm,
      passengerCount,
      languagePref,
    } = body;

    if (!bookingId) {
      return NextResponse.json({ error: "Booking ID required" }, { status: 400 });
    }

    const current = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!current) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (action === "save" || action === "approve_senior") {
      const updateData: Record<string, unknown> = {};

      if (typeof pickupAddress === "string" && pickupAddress.trim()) {
        updateData.pickupAddress = pickupAddress.trim();
        if (pickupAddress.trim() !== current.pickupAddress) {
          updateData.pickupLat = null;
          updateData.pickupLng = null;
        }
      }
      if (typeof dropoffAddress === "string" && dropoffAddress.trim()) {
        updateData.dropoffAddress = dropoffAddress.trim();
      }
      if (typeof scheduledDate === "string") updateData.scheduledDate = scheduledDate;
      if (typeof scheduledTime === "string") updateData.scheduledTime = scheduledTime;
      if (specialNotes !== undefined) updateData.specialNotes = specialNotes || null;
      if (typeof languagePref === "string") updateData.languagePref = languagePref;
      if (typeof passengerCount === "number" && passengerCount >= 1 && passengerCount <= 6) {
        updateData.passengerCount = passengerCount;
      }

      let nextDistance =
        distanceKm === "" || distanceKm === null || distanceKm === undefined
          ? undefined
          : Number(distanceKm);
      let nextPrice =
        estimatedPrice === "" || estimatedPrice === null || estimatedPrice === undefined
          ? undefined
          : Number(estimatedPrice);

      const nextPickup = (updateData.pickupAddress as string) || current.pickupAddress;
      const nextDropoff = (updateData.dropoffAddress as string) || current.dropoffAddress;
      const addressesChanged =
        nextPickup !== current.pickupAddress || nextDropoff !== current.dropoffAddress;

      if (addressesChanged && (nextDistance === undefined || Number.isNaN(nextDistance))) {
        try {
          const live = await calculateDistance(nextPickup, nextDropoff);
          nextDistance = live.distanceKm;
        } catch (err) {
          console.error("Admin live distance failed:", err);
        }
      }

      if (nextDistance !== undefined && !Number.isNaN(nextDistance)) {
        updateData.distanceKm = nextDistance;
      }
      if (nextPrice !== undefined && !Number.isNaN(nextPrice)) {
        const split = splitFare(nextPrice);
        updateData.estimatedPrice = split.fareTotal;
        updateData.platformFee = split.platformFee;
        updateData.driverPayout = split.driverPayout;
      }

      if (Object.keys(updateData).length > 0) {
        await prisma.booking.update({
          where: { id: bookingId },
          data: updateData,
        });
      }
    }

    if (action === "approve_senior") {
      const ready = await prisma.booking.findUnique({ where: { id: bookingId } });
      if (!ready) {
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }
      if (ready.serviceType !== "SENIOR") {
        return NextResponse.json({ error: "This action is only for senior rides" }, { status: 400 });
      }
      if (!ready.phoneVerified) {
        return NextResponse.json({ error: "Passenger phone is not verified yet" }, { status: 400 });
      }
      if (!ready.estimatedPrice || ready.estimatedPrice <= 0) {
        return NextResponse.json({ error: "Set a fare before sending this ride out" }, { status: 400 });
      }

      if (ready.customerEmail) {
        if (ready.paymentMethod === "INVOICE") {
          const invoice = bookingToInvoiceData(ready, "booking");
          if (invoice) await sendPassengerInvoice(invoice);
        } else {
          await sendCustomerConfirmation(seniorEmailPayload(ready));
        }
      }

      const released = await releaseSeniorToNearestDriver(bookingId);
      if (!released.ok) {
        return NextResponse.json({ error: released.error }, { status: 400 });
      }

      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { driver: true },
      });
      return NextResponse.json({ success: true, booking, emailedPassenger: !!ready.customerEmail });
    }

    if (action === "save") {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { driver: true },
      });
      return NextResponse.json({ success: true, booking });
    }

    if (driverId && current.status === "OPEN_BOARD") {
      const claimed = await prisma.booking.updateMany({
        where: { id: bookingId, status: "OPEN_BOARD", driverId: null },
        data: {
          status: status || "ASSIGNED",
          driverId,
          offerExpiresAt: null,
        },
      });
      if (claimed.count === 0) {
        return NextResponse.json(
          { error: "Túto jazdu už prevzal vodič." },
          { status: 409 }
        );
      }
    } else {
      const updateData: Record<string, unknown> = {};
      if (status) updateData.status = status;
      if (driverId) {
        updateData.driverId = driverId;
        updateData.offerExpiresAt = null;
        const assignable = [
          "PENDING",
          "VERIFIED",
          "ADMIN_REVIEW",
          "SEEKING_DRIVER",
          "OFFERED",
          "OPEN_BOARD",
        ];
        if (!status && assignable.includes(current.status)) {
          updateData.status = "ASSIGNED";
        }
        if (status === "ASSIGNED" || updateData.status === "ASSIGNED") {
          updateData.offerExpiresAt = null;
        }
      }

      await prisma.booking.update({
        where: { id: bookingId },
        data: updateData,
      });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { driver: true },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (driverId && booking.driverId) {
      await notifyDriverJobAssigned({
        driverId: booking.driverId,
        bookingId: booking.id,
        bookingRef: booking.bookingRef,
        pickupAddress: booking.pickupAddress,
        scheduledDate: booking.scheduledDate,
        scheduledTime: booking.scheduledTime,
        fare: booking.estimatedPrice || 0,
      });
    }

    console.log(`📋 Booking ${booking.bookingRef} updated: status=${booking.status}, driver=${booking.driver?.fullName || "none"}`);

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("❌ Admin booking update error:", error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
