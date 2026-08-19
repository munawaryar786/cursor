import { NextRequest, NextResponse } from "next/server";
import { acceptOffer, declineOffer, processDispatch } from "@/lib/dispatch";

/**
 * POST /api/driver/offer — accept or decline a nearest-driver offer
 */
export async function POST(request: NextRequest) {
  try {
    await processDispatch();
    const { bookingId, driverId, action } = await request.json();
    if (!bookingId || !driverId || (action !== "accept" && action !== "decline")) {
      return NextResponse.json({ error: "bookingId, driverId, action required" }, { status: 400 });
    }

    if (action === "accept") {
      const result = await acceptOffer(bookingId, driverId);
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 409 });
      }
      return NextResponse.json({ success: true, booking: result.booking });
    }

    const result = await declineOffer(bookingId, driverId);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Driver offer:", error);
    return NextResponse.json({ error: "Failed to update offer" }, { status: 500 });
  }
}
