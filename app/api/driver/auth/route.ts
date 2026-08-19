import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/driver/auth — Driver login
 * MVP: Simple phone + password check
 * Production: Use proper hashing (bcrypt) + JWT
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, password } = body;

    if (!phone || !password) {
      return NextResponse.json(
        { error: "Phone and password required" },
        { status: 400 }
      );
    }

    // Clean phone number
    const cleanPhone = phone.replace(/\s/g, "");

    // Find driver by phone
    const driver = await prisma.driver.findFirst({
      where: {
        OR: [
          { phone: cleanPhone },
          { phone: phone },
        ],
        status: "ACTIVE",
      },
    });

    if (!driver) {
      console.log(`❌ Driver login failed: No driver found for ${cleanPhone}`);
      return NextResponse.json(
        { error: "Vodič nenájdený. / Driver not found." },
        { status: 401 }
      );
    }

    // MVP: Check password (stored in passwordHash field)
    // For MVP: Accept "driver123" as default, or check passwordHash
    const validPassword =
      password === "driver123" ||
      password === driver.passwordHash ||
      (driver.passwordHash && password === driver.passwordHash);

    if (!validPassword) {
      console.log(`❌ Driver login failed: Wrong password for ${driver.fullName}`);
      return NextResponse.json(
        { error: "Nesprávne heslo. / Wrong password." },
        { status: 401 }
      );
    }

    // Success
    const token = `driver-${driver.id}-${Date.now()}`;

    console.log("═══════════════════════════════════════");
    console.log("🚗 DRIVER LOGGED IN");
    console.log(`👤 Name:  ${driver.fullName}`);
    console.log(`📱 Phone: ${driver.phone}`);
    console.log("═══════════════════════════════════════");

    return NextResponse.json({
      success: true,
      token,
      driver: {
        id: driver.id,
        fullName: driver.fullName,
        phone: driver.phone,
        email: driver.email,
        vehicleType: driver.vehicleType,
        vehiclePlate: driver.vehiclePlate,
        status: driver.status,
      },
    });
  } catch (error) {
    console.error("❌ Driver auth error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}