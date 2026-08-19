import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateBookingRef, getSourceDomain } from "@/lib/utils";
import { estimateBookingPrice, splitFare, calculatePriceFromDistance } from "@/lib/pricing";
import { notifyAdminNewBooking, notifyAdminSeniorPair, sendCustomerConfirmation } from "@/lib/email";
import { calculateDistance } from "@/lib/google-maps";
import { bratislavaNowStamp, isScheduledBooking, minutesUntilPickup } from "@/lib/schedule";

// Validation schema
const BookingSchema = z.object({
  serviceType: z.enum(["STANDARD", "ACCESSIBLE", "SENIOR", "CHILDREN", "AIRPORT", "RENTAL"]),
  pickupAddress: z.string().min(3, "Pickup address required"),
  dropoffAddress: z.string().min(3, "Drop-off address required"),
  scheduledDate: z.string().optional().default(""),
  scheduledTime: z.string().optional().default(""),
  tripMode: z.enum(["NOW", "SCHEDULED"]).optional(),
  passengerCount: z.number().min(1).max(6),
  luggageType: z.enum(["NONE", "SMALL", "LARGE"]).default("NONE"),
  wheelchairNeeded: z.boolean().default(false),
  flightNumber: z.string().optional().nullable(),
  airline: z.string().optional().nullable(),
  waitAndGreet: z.boolean().default(false),
  customerName: z.string().min(2, "Name required"),
  customerEmail: z.string().email().optional().nullable(),
  customerPhone: z.string().min(6, "Phone required"),
  customerPhoneCode: z.string().default("+421"),
  languagePref: z.string().default("sk"),
  specialNotes: z.string().max(2000).optional().nullable(),
  paymentMethod: z.enum(["CARD", "CASH", "INVOICE"]),
  cashAgreed: z.boolean().default(false),
}).superRefine((val, ctx) => {
  if (val.paymentMethod === "INVOICE" && !val.customerEmail) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Email is required for invoice payment",
      path: ["customerEmail"],
    });
  }
});

/**
 * POST /api/bookings — Create new booking
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate
    const parsed = BookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Phase 4: Calculate price & vehicle requirements server-side
    const baseEstimate = estimateBookingPrice({
      serviceType: data.serviceType,
      pickupAddress: data.pickupAddress,
      dropoffAddress: data.dropoffAddress,
      passengerCount: data.passengerCount,
      luggageType: data.luggageType as any,
      wheelchairNeeded: data.wheelchairNeeded,
    });

    let estimate = baseEstimate;
    let liveDistance = false;
    try {
      const live = await calculateDistance(data.pickupAddress, data.dropoffAddress);
      liveDistance = true;
      estimate = {
        ...baseEstimate,
        distanceKm: live.distanceKm,
        estimatedPrice: calculatePriceFromDistance(
          live.distanceKm,
          data.serviceType,
          data.passengerCount,
          baseEstimate.vehicleRequired
        ),
      };
    } catch (err) {
      console.error("Live distance failed — using fallback km:", err);
    }

    if (data.serviceType === "SENIOR" && !liveDistance) {
      estimate = { ...baseEstimate, distanceKm: 0, estimatedPrice: 0 };
    }

    // Check strict capacity constraint (fail if more than 6 passengers max minivan capacity)
    if (data.passengerCount > 6) {
      return NextResponse.json(
        { error: "Passenger capacity exceeded limit of 6." },
        { status: 400 }
      );
    }

    // Cash payment rule
    if (data.paymentMethod === "CASH" && !data.cashAgreed) {
      return NextResponse.json(
        { error: "Cash payment requires agreement to pay before journey starts." },
        { status: 400 }
      );
    }

    // Luggage warning
    if (data.passengerCount >= 5 && data.luggageType !== "NONE") {
      console.log(
        `⚠️ Luggage warning: ${data.passengerCount} passengers with ${data.luggageType} luggage`
      );
    }

    const bookingRef = generateBookingRef();
    const sourceDomain = getSourceDomain(request);

    // Save to SQLite database
    const split = splitFare(estimate.estimatedPrice);

    const tripMode: "NOW" | "SCHEDULED" =
      data.tripMode ||
      (data.scheduledDate && data.scheduledTime && isScheduledBooking(data.scheduledDate, data.scheduledTime)
        ? "SCHEDULED"
        : "NOW");

    let scheduledDate = data.scheduledDate;
    let scheduledTime = data.scheduledTime;

    if (tripMode === "NOW") {
      const stamp = bratislavaNowStamp();
      scheduledDate = stamp.date;
      scheduledTime = stamp.time;
    } else {
      if (!scheduledDate || !scheduledTime) {
        return NextResponse.json(
          { error: "Date and time are required for a scheduled ride." },
          { status: 400 }
        );
      }
      if (minutesUntilPickup(scheduledDate, scheduledTime) < 0) {
        return NextResponse.json(
          { error: "Pickup time is in the past. Please choose a future time." },
          { status: 400 }
        );
      }
    }

    const booking = await prisma.booking.create({
      data: {
        bookingRef,
        status: "PENDING",
        dispatchMode: tripMode,
        serviceType: data.serviceType,
        pickupAddress: data.pickupAddress,
        dropoffAddress: data.dropoffAddress,
        scheduledDate,
        scheduledTime,
        passengerCount: data.passengerCount,
        luggageType: data.luggageType,
        wheelchairNeeded: data.wheelchairNeeded,
        flightNumber: data.flightNumber || null,
        airline: data.airline || null,
        waitAndGreet: data.waitAndGreet,
        customerName: data.customerName,
        customerEmail: data.customerEmail || null,
        customerPhone: data.customerPhone,
        customerPhoneCode: data.customerPhoneCode,
        languagePref: data.languagePref === "sk" ? "slovak" : data.languagePref,
        specialNotes: data.specialNotes || null,
        paymentMethod: data.paymentMethod,
        cashAgreed: data.cashAgreed,
        sourceDomain,
        estimatedPrice: data.serviceType === "SENIOR" && !liveDistance ? null : estimate.estimatedPrice,
        distanceKm: data.serviceType === "SENIOR" && !liveDistance ? null : estimate.distanceKm,
        vehicleRequired: estimate.vehicleRequired,
        platformFee: split.platformFee,
        driverPayout: split.driverPayout,
      },
    });

    // Log booking
    console.log("═══════════════════════════════════════");
    console.log("🆕 NEW BOOKING — SAVED TO DATABASE ✅");
    console.log("═══════════════════════════════════════");
    console.log(`📋 Ref:        ${bookingRef}`);
    console.log(`🆔 DB ID:      ${booking.id}`);
    console.log(`🚕 Service:    ${data.serviceType}`);
    console.log(`📍 From:       ${data.pickupAddress}`);
    console.log(`📍 To:         ${data.dropoffAddress}`);
    console.log(`📏 Distance:   ${estimate.distanceKm} km`);
    console.log(`💰 Est. Price: €${estimate.estimatedPrice}`);
    console.log(`🚗 Vehicle Req:${estimate.vehicleRequired}`);
    console.log(`📅 Date:       ${scheduledDate} ${scheduledTime}`);
    console.log(`👥 Passengers: ${data.passengerCount}`);
    console.log(`👤 Name:       ${data.customerName}`);
    console.log(`📱 Phone:      ${data.customerPhoneCode}${data.customerPhone}`);
    console.log(`💳 Payment:    ${data.paymentMethod}`);
    if (data.wheelchairNeeded) console.log(`♿ Wheelchair:  YES`);
    if (data.flightNumber) console.log(`✈️ Flight:     ${data.flightNumber}`);
    if (data.specialNotes) console.log(`📝 Notes:      ${data.specialNotes}`);
    console.log(`💾 Saved to:   DATABASE ✅`);
    console.log("═══════════════════════════════════════");

    // Send email notifications
    const emailData = {
      bookingRef,
      serviceType: data.serviceType,
      pickupAddress: data.pickupAddress,
      dropoffAddress: data.dropoffAddress,
      scheduledDate,
      scheduledTime,
      passengerCount: data.passengerCount,
      customerName: data.customerName,
      customerPhone: `${data.customerPhoneCode}${data.customerPhone}`,
      customerEmail: data.customerEmail,
      languagePref: data.languagePref,
      paymentMethod: data.paymentMethod,
      wheelchairNeeded: data.wheelchairNeeded,
      luggageType: data.luggageType,
      specialNotes: data.specialNotes,
      sourceDomain,
      estimatedPrice: estimate.estimatedPrice,
      distanceKm: estimate.distanceKm,
    };

    if (data.serviceType === "SENIOR") {
      notifyAdminSeniorPair(emailData).catch((err) =>
        console.error("Failed to send senior admin emails:", err)
      );
    } else {
      notifyAdminNewBooking(emailData).catch((err) =>
        console.error("Failed to send admin notification:", err)
      );
    }

    // Senior: customer gets price only after admin review.
    // Card: confirmation after Stripe. Invoice: full invoice after OTP (not here).
    if (
      data.serviceType !== "SENIOR" &&
      data.paymentMethod !== "CARD" &&
      data.paymentMethod !== "INVOICE" &&
      data.customerEmail
    ) {
      sendCustomerConfirmation(emailData).catch((err) =>
        console.error("Failed to send customer confirmation:", err)
      );
    }

    return NextResponse.json(
      {
        success: true,
        bookingId: booking.id,
        bookingRef: booking.bookingRef,
        status: booking.status,
        dispatchMode: booking.dispatchMode,
        serviceType: booking.serviceType,
        pickupAddress: booking.pickupAddress,
        dropoffAddress: booking.dropoffAddress,
        scheduledDate: booking.scheduledDate,
        scheduledTime: booking.scheduledTime,
        passengerCount: booking.passengerCount,
        luggageType: booking.luggageType,
        wheelchairNeeded: booking.wheelchairNeeded,
        flightNumber: booking.flightNumber,
        waitAndGreet: booking.waitAndGreet,
        customerName: booking.customerName,
        customerPhone: `${booking.customerPhoneCode}${booking.customerPhone}`,
        customerEmail: booking.customerEmail,
        languagePref: booking.languagePref,
        paymentMethod: booking.paymentMethod,
        specialNotes: booking.specialNotes,
        estimatedPrice: booking.estimatedPrice,
        distanceKm: booking.distanceKm,
        vehicleRequired: booking.vehicleRequired,
        emailSent: {
          admin: true,
          customer:
            data.serviceType !== "SENIOR" &&
            data.paymentMethod !== "CARD" &&
            data.paymentMethod !== "INVOICE" &&
            !!data.customerEmail,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Booking creation error:", error);
    return NextResponse.json(
      { error: "Failed to create booking. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/bookings — List all bookings
 */
export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    console.log(`📋 Fetched ${bookings.length} bookings from database`);

    return NextResponse.json({ bookings, source: "database" });
  } catch (error) {
    console.error("❌ Bookings fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}