import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDriverNotification } from "@/lib/driver-notify";

function bratislavaNowParts() {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bratislava",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes:
      Number(parts.hour) * 60 + Number(parts.minute === "24" ? "0" : parts.minute),
  };
}

function timeToMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (m || 0);
}

/**
 * GET /api/driver/notifications?driverId=
 */
export async function GET(request: NextRequest) {
  try {
    const driverId = request.nextUrl.searchParams.get("driverId");
    if (!driverId) {
      return NextResponse.json({ error: "Driver ID required" }, { status: 400 });
    }

    const now = bratislavaNowParts();
    const assigned = await prisma.booking.findMany({
      where: {
        driverId,
        scheduledDate: now.date,
        status: { in: ["ASSIGNED", "CONFIRMED"] },
      },
      select: {
        id: true,
        bookingRef: true,
        pickupAddress: true,
        scheduledTime: true,
      },
    });

    for (const b of assigned) {
      const t = timeToMinutes(b.scheduledTime);
      if (t == null) continue;
      const diff = t - now.minutes;
      if (diff >= 0 && diff <= 45) {
        await createDriverNotification({
          driverId,
          type: "TRIP_REMINDER",
          title: "Jazda čoskoro",
          body: `${b.bookingRef} o ${b.scheduledTime} · ${b.pickupAddress}`,
          bookingId: b.id,
          uniqueForBooking: true,
        });
      }
    }

    const notifications = await prisma.driverNotification.findMany({
      where: { driverId },
      orderBy: { createdAt: "desc" },
      take: 40,
    });

    const unread = notifications.filter((n) => !n.read).length;

    return NextResponse.json({ notifications, unread });
  } catch (error) {
    console.error("Driver notifications GET:", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

/**
 * PATCH — mark one or all as read
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { driverId, id, all } = body as {
      driverId?: string;
      id?: string;
      all?: boolean;
    };

    if (!driverId) {
      return NextResponse.json({ error: "Driver ID required" }, { status: 400 });
    }

    if (all) {
      await prisma.driverNotification.updateMany({
        where: { driverId, read: false },
        data: { read: true },
      });
    } else if (id) {
      await prisma.driverNotification.updateMany({
        where: { id, driverId },
        data: { read: true },
      });
    } else {
      return NextResponse.json({ error: "id or all required" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Driver notifications PATCH:", error);
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
  }
}
