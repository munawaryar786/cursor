import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processDispatch } from "@/lib/dispatch";
import { minutesUntilPickup } from "@/lib/schedule";

function bratislavaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bratislava",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const ACTIVE = new Set([
  "ASSIGNED",
  "CONFIRMED",
  "DRIVER_ENROUTE",
  "ARRIVED_PICKUP",
  "IN_PROGRESS",
]);

/**
 * GET /api/driver/bookings?driverId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const driverId = request.nextUrl.searchParams.get("driverId");

    if (!driverId) {
      return NextResponse.json(
        { error: "Driver ID required" },
        { status: 400 }
      );
    }

    await processDispatch();

    const bookings = await prisma.booking.findMany({
      where: { driverId },
      orderBy: [{ scheduledDate: "asc" }, { scheduledTime: "asc" }],
    });

    const today = bratislavaToday();
    const now = Date.now();

    const pendingOffer =
      bookings.find(
        (b) =>
          b.status === "OFFERED" &&
          b.offerExpiresAt &&
          new Date(b.offerExpiresAt).getTime() > now
      ) || null;

    const todayBookings = bookings.filter(
      (b) => b.scheduledDate === today && ACTIVE.has(b.status)
    );

    const upcomingBookings = bookings.filter(
      (b) => b.scheduledDate > today && ACTIVE.has(b.status)
    );

    const completedBookings = bookings.filter(
      (b) => b.status === "COMPLETED" || b.status === "CANCELLED"
    );

    const scheduledAll = await prisma.booking.findMany({
      where: { status: "OPEN_BOARD", driverId: null },
      orderBy: [{ scheduledDate: "asc" }, { scheduledTime: "asc" }],
      take: 80,
    });

    const scheduledBoard = scheduledAll
      .filter((b) => minutesUntilPickup(b.scheduledDate, b.scheduledTime) >= -5)
      .map((b) => ({
        ...b,
        customerName: "",
        customerPhone: "",
        customerPhoneCode: "",
        customerEmail: null,
        specialNotes: null,
      }));

    return NextResponse.json({
      todayBookings,
      upcomingBookings,
      completedBookings,
      pendingOffer,
      scheduledBoard,
      scheduledCount: scheduledBoard.length,
      totalAssigned: bookings.length,
      today,
    });
  } catch (error) {
    console.error("❌ Driver bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
