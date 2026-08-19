import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { updateDriverLocation } from "@/lib/tracking";
import { processDispatch } from "@/lib/dispatch";

/**
 * POST /api/driver/location - Update driver's current location
 * Accepts JWT (role=driver) or driverId in body (existing driver session).
 */
export async function POST(request: NextRequest) {
  try {
    const user = getAuthenticatedUser(request);
    const body = await request.json();
    const { lat, lng, speed, heading, isOnTrip, driverId: bodyDriverId, saveHistory } = body;

    const driverId =
      user?.role === "driver" ? String(user.userId) : bodyDriverId ? String(bodyDriverId) : null;

    if (!driverId) {
      return NextResponse.json(
        { error: "Unauthorized. Driver access required." },
        { status: 401 }
      );
    }

    if (typeof lat !== "number" || typeof lng !== "number") {
      return NextResponse.json(
        { error: "Latitude and longitude are required" },
        { status: 400 }
      );
    }

    // Update driver's current location
    await prisma.driver.update({
      where: { id: String(driverId) },
      data: {
        currentLat: lat,
        currentLng: lng,
        lastLocationUpdate: new Date(),
        isOnTrip: isOnTrip !== undefined ? isOnTrip : false,
      },
    });

    if (saveHistory) {
      await prisma.driverLocation.create({
        data: {
          driverId: String(driverId),
          lat,
          lng,
          speed: speed || null,
          heading: heading || null,
        },
      });
    }

    // Update in-memory tracking
    updateDriverLocation({
      driverId: String(driverId),
      lat,
      lng,
      speed,
      heading,
      timestamp: Date.now(),
    });

    if (saveHistory) {
      processDispatch().catch((err) => console.error("Dispatch on GPS:", err));
    }

    return NextResponse.json({
      success: true,
      message: "Location updated successfully",
    });
  } catch (error: any) {
    console.error("Driver location update error:", error.message);
    return NextResponse.json(
      { error: "Failed to update location" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/driver/location - Get driver's current location
 */
export async function GET(request: NextRequest) {
  try {
    const user = getAuthenticatedUser(request);
    
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // If driver, get own location
    // If admin, get specified driver's location
    const url = new URL(request.url);
    const driverId = user.role === "driver" ? user.userId : url.searchParams.get("driverId");

    if (!driverId) {
      return NextResponse.json(
        { error: "Driver ID required" },
        { status: 400 }
      );
    }

    const driver = await prisma.driver.findUnique({
      where: { id: String(driverId) },
      select: {
        id: true,
        fullName: true,
        currentLat: true,
        currentLng: true,
        lastLocationUpdate: true,
        isOnTrip: true,
        status: true,
      },
    });

    if (!driver) {
      return NextResponse.json(
        { error: "Driver not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      driver,
    });
  } catch (error: any) {
    console.error("Get driver location error:", error.message);
    return NextResponse.json(
      { error: "Failed to get location" },
      { status: 500 }
    );
  }
}
