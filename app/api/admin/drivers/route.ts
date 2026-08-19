import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/admin-auth";

/**
 * GET /api/admin/drivers — List all drivers
 */
export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const drivers = await prisma.driver.findMany({
      orderBy: { createdAt: "desc" },
      include: { bookings: { take: 5, orderBy: { createdAt: "desc" } } },
    });

    // Remove password hashes from response
    const safeDrivers = drivers.map(d => {
      const { passwordHash, ...safe } = d;
      return safe;
    });

    return NextResponse.json({ drivers: safeDrivers });
  } catch (error) {
    console.error("❌ Admin drivers fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch drivers" }, { status: 500 });
  }
}

/**
 * POST /api/admin/drivers — Create a new driver (admin only)
 */
export async function POST(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const { fullName, phone, email, licenseNumber, vehicleType, vehiclePlate, password } = body;

    if (!fullName || !phone || !password) {
      return NextResponse.json(
        { error: "Name, phone, and password are required" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const driver = await prisma.driver.create({
      data: {
        fullName,
        phone,
        email: email || null,
        licenseNumber: licenseNumber || null,
        vehicleType: vehicleType || null,
        vehiclePlate: vehiclePlate || null,
        passwordHash,
        status: "ACTIVE",
      },
    });

    console.log(`🚗 New driver created: ${driver.fullName} (${driver.phone})`);

    const { passwordHash: _, ...safeDriver } = driver;

    return NextResponse.json({ success: true, driver: safeDriver }, { status: 201 });
  } catch (error) {
    console.error("❌ Admin driver creation error:", error);
    return NextResponse.json({ error: "Failed to create driver" }, { status: 500 });
  }
}

/**
 * PATCH — update driver status / details
 */
export async function PATCH(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const { id, status, fullName, phone, email, vehicleType, vehiclePlate } = body;
    if (!id) {
      return NextResponse.json({ error: "Driver id required" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (status) data.status = status;
    if (fullName) data.fullName = fullName;
    if (phone) data.phone = phone;
    if (email !== undefined) data.email = email || null;
    if (vehicleType !== undefined) data.vehicleType = vehicleType || null;
    if (vehiclePlate !== undefined) data.vehiclePlate = vehiclePlate || null;
    if (status === "INACTIVE") data.isOnline = false;

    const driver = await prisma.driver.update({
      where: { id },
      data,
    });
    const { passwordHash: _, ...safe } = driver;
    return NextResponse.json({ success: true, driver: safe });
  } catch (error) {
    console.error("Admin driver PATCH:", error);
    return NextResponse.json({ error: "Failed to update driver" }, { status: 500 });
  }
}