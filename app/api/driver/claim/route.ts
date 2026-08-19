import { NextRequest, NextResponse } from "next/server";
import { claimScheduled, processDispatch } from "@/lib/dispatch";

/**
 * POST /api/driver/claim — driver picks a scheduled job from the open board
 */
export async function POST(request: NextRequest) {
  try {
    await processDispatch();
    const { bookingId, driverId } = await request.json();
    if (!bookingId || !driverId) {
      return NextResponse.json({ error: "bookingId and driverId required" }, { status: 400 });
    }

    const result = await claimScheduled(bookingId, driverId);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ success: true, booking: result.booking });
  } catch (error) {
    console.error("Driver claim:", error);
    return NextResponse.json({ error: "Failed to claim job" }, { status: 500 });
  }
}
