import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateDriverStatus } from "@/lib/tracking";
import { processDispatch } from "@/lib/dispatch";

/**
 * GET /api/driver/presence?driverId=
 */
export async function GET(request: NextRequest) {
  const driverId = request.nextUrl.searchParams.get("driverId");
  if (!driverId) {
    return NextResponse.json({ error: "Driver ID required" }, { status: 400 });
  }

  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    select: { isOnline: true, isOnTrip: true, status: true },
  });

  if (!driver) {
    return NextResponse.json({ error: "Driver not found" }, { status: 404 });
  }

  return NextResponse.json(driver);
}

/**
 * PATCH /api/driver/presence — { driverId, isOnline }
 */
export async function PATCH(request: NextRequest) {
  try {
    const { driverId, isOnline } = await request.json();
    if (!driverId || typeof isOnline !== "boolean") {
      return NextResponse.json({ error: "driverId and isOnline required" }, { status: 400 });
    }

    const driver = await prisma.driver.update({
      where: { id: driverId },
      data: { isOnline },
      select: { id: true, isOnline: true },
    });

    updateDriverStatus({
      driverId,
      status: isOnline ? "ACTIVE" : "OFFLINE",
      timestamp: Date.now(),
    });

    if (isOnline) {
      processDispatch().catch((err) => console.error("Dispatch on online:", err));
    }

    return NextResponse.json({ success: true, driver });
  } catch (error) {
    console.error("Driver presence:", error);
    return NextResponse.json({ error: "Failed to update presence" }, { status: 500 });
  }
}
