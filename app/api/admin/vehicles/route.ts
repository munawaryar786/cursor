import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const vehicles = await prisma.vehicle.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ vehicles });
  } catch (error) {
    console.error("Vehicles GET:", error);
    return NextResponse.json({ error: "Failed to fetch vehicles" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const {
      plateNumber,
      type,
      brand,
      model,
      year,
      maxPassengers,
      wheelchairAccessible,
      isRental,
      weeklyRate,
    } = body;

    if (!plateNumber || !type) {
      return NextResponse.json({ error: "Plate and type required" }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        plateNumber: String(plateNumber).toUpperCase(),
        type,
        brand: brand || null,
        model: model || null,
        year: year ? Number(year) : null,
        maxPassengers: maxPassengers ? Number(maxPassengers) : 4,
        wheelchairAccessible: Boolean(wheelchairAccessible),
        isRental: Boolean(isRental),
        weeklyRate: weeklyRate ? Number(weeklyRate) : null,
        status: "ACTIVE",
        rentalStatus: "AVAILABLE",
      },
    });

    return NextResponse.json({ success: true, vehicle }, { status: 201 });
  } catch (error) {
    console.error("Vehicles POST:", error);
    return NextResponse.json({ error: "Failed to create vehicle" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const data: Record<string, unknown> = {};
    for (const key of [
      "status",
      "rentalStatus",
      "type",
      "brand",
      "model",
      "plateNumber",
      "wheelchairAccessible",
      "isRental",
      "weeklyRate",
      "maxPassengers",
      "year",
    ]) {
      if (rest[key] !== undefined) data[key] = rest[key];
    }

    const vehicle = await prisma.vehicle.update({ where: { id }, data });
    return NextResponse.json({ success: true, vehicle });
  } catch (error) {
    console.error("Vehicles PATCH:", error);
    return NextResponse.json({ error: "Failed to update vehicle" }, { status: 500 });
  }
}
