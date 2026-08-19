import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processDispatch } from "@/lib/dispatch";

/**
 * PATCH /api/driver/status — Driver trip steps
 * PENDING/VERIFIED/ASSIGNED/CONFIRMED → DRIVER_ENROUTE (to pickup)
 * DRIVER_ENROUTE → ARRIVED_PICKUP
 * ARRIVED_PICKUP → IN_PROGRESS (to destination; cash must be confirmed)
 * IN_PROGRESS → COMPLETED
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, driverId, newStatus, cashConfirmed } = body;

    if (!bookingId || !driverId || !newStatus) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.driverId !== driverId) {
      return NextResponse.json(
        { error: "You are not assigned to this booking" },
        { status: 403 }
      );
    }

    if (booking.status === newStatus) {
      return NextResponse.json({ success: true, booking });
    }

    const allowedTransitions: Record<string, string[]> = {
      PENDING: ["DRIVER_ENROUTE"],
      VERIFIED: ["DRIVER_ENROUTE"],
      ASSIGNED: ["DRIVER_ENROUTE"],
      CONFIRMED: ["DRIVER_ENROUTE"],
      DRIVER_ENROUTE: ["ARRIVED_PICKUP"],
      ARRIVED_PICKUP: ["IN_PROGRESS"],
      IN_PROGRESS: ["COMPLETED"],
    };

    const allowed = allowedTransitions[booking.status] || [];
    if (!allowed.includes(newStatus)) {
      return NextResponse.json(
        {
          error: `Cannot change from ${booking.status} to ${newStatus}`,
        },
        { status: 400 }
      );
    }

    if (
      newStatus === "IN_PROGRESS" &&
      booking.paymentMethod === "CASH" &&
      !cashConfirmed
    ) {
      return NextResponse.json(
        {
          error:
            "Musíte potvrdiť prijatie hotovosti pred začiatkom jazdy. / You must confirm cash received before starting the ride.",
        },
        { status: 400 }
      );
    }

    const updateData: { status: string; cashAgreed?: boolean } = { status: newStatus };
    if (cashConfirmed) {
      updateData.cashAgreed = true;
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
    });

    if (newStatus === "DRIVER_ENROUTE") {
      await prisma.driver.update({
        where: { id: driverId },
        data: { isOnTrip: true },
      });
    }

    if (newStatus === "COMPLETED") {
      await prisma.driver.update({
        where: { id: driverId },
        data: { isOnTrip: false },
      });
      processDispatch().catch((err) => console.error("Dispatch after complete:", err));

      const full = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { driver: true },
      });
      if (full?.customerEmail) {
        const { bookingToInvoiceData } = await import("@/lib/invoice");
        const { sendPassengerInvoice } = await import("@/lib/email");
        const invoice = bookingToInvoiceData(full, "final");
        if (invoice) {
          sendPassengerInvoice(invoice).catch((err) =>
            console.error("Failed to send final invoice after trip complete:", err)
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      booking: updated,
    });
  } catch (error) {
    console.error("❌ Driver status update error:", error);
    return NextResponse.json(
      { error: "Failed to update status" },
      { status: 500 }
    );
  }
}
