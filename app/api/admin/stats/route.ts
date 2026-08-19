import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { splitFare } from "@/lib/pricing";

function bratislavaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bratislava",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const today = bratislavaToday();
    const month = today.slice(0, 7);

    const [
      totalBookings,
      pendingBookings,
      seekingDriver,
      offered,
      openBoard,
      assigned,
      inProgress,
      completedBookings,
      cancelledBookings,
      todayCount,
      totalDrivers,
      onlineDrivers,
      onTrip,
      recentBookings,
      needsAssign,
      seniorReview,
      scheduledBoard,
      completedToday,
      completedMonth,
      liveDrivers,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.count({ where: { status: "SEEKING_DRIVER" } }),
      prisma.booking.count({ where: { status: "OFFERED" } }),
      prisma.booking.count({ where: { status: "OPEN_BOARD" } }),
      prisma.booking.count({ where: { status: { in: ["ASSIGNED", "CONFIRMED"] } } }),
      prisma.booking.count({
        where: { status: { in: ["DRIVER_ENROUTE", "ARRIVED_PICKUP", "IN_PROGRESS"] } },
      }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
      prisma.booking.count({ where: { scheduledDate: today } }),
      prisma.driver.count(),
      prisma.driver.count({ where: { isOnline: true, status: "ACTIVE" } }),
      prisma.driver.count({ where: { isOnTrip: true } }),
      prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        take: 12,
        include: { driver: { select: { id: true, fullName: true, phone: true, isOnline: true } } },
      }),
      prisma.booking.findMany({
        where: { status: { in: ["SEEKING_DRIVER", "OFFERED"] } },
        orderBy: { createdAt: "asc" },
        take: 20,
        include: { driver: { select: { id: true, fullName: true } } },
      }),
      prisma.booking.findMany({
        where: { status: "ADMIN_REVIEW", serviceType: "SENIOR" },
        orderBy: { createdAt: "asc" },
        take: 20,
      }),
      prisma.booking.findMany({
        where: { status: "OPEN_BOARD" },
        orderBy: [{ scheduledDate: "asc" }, { scheduledTime: "asc" }],
        take: 20,
      }),
      prisma.booking.findMany({
        where: { status: "COMPLETED", scheduledDate: today },
        select: { estimatedPrice: true, platformFee: true, driverPayout: true },
      }),
      prisma.booking.findMany({
        where: { status: "COMPLETED", scheduledDate: { startsWith: month } },
        select: { estimatedPrice: true, platformFee: true, driverPayout: true },
      }),
      prisma.driver.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          fullName: true,
          phone: true,
          vehicleType: true,
          vehiclePlate: true,
          isOnline: true,
          isOnTrip: true,
          currentLat: true,
          currentLng: true,
          lastLocationUpdate: true,
        },
        orderBy: { isOnline: "desc" },
      }),
    ]);

    const sumSplit = (
      rows: { estimatedPrice: number | null; platformFee: number | null; driverPayout: number | null }[]
    ) => {
      return rows.reduce<{ trips: number; fare: number; platform: number; driver: number }>(
        (acc, r) => {
          const s =
            r.platformFee != null && r.driverPayout != null
              ? { fareTotal: (r.estimatedPrice || 0), platformFee: r.platformFee, driverPayout: r.driverPayout }
              : splitFare(r.estimatedPrice || 0);
          acc.fare += s.fareTotal;
          acc.platform += s.platformFee;
          acc.driver += s.driverPayout;
          acc.trips += 1;
          return acc;
        },
        { trips: 0, fare: 0, platform: 0, driver: 0 }
      );
    };

    const money = (n: number) => Math.round(n * 100) / 100;
    const todayRev = sumSplit(completedToday);
    const monthRev = sumSplit(completedMonth);

    return NextResponse.json({
      today,
      totalBookings,
      pendingBookings,
      seekingDriver,
      offered,
      openBoard,
      assigned,
      inProgress,
      completedBookings,
      cancelledBookings,
      todayBookings: todayCount,
      totalDrivers,
      onlineDrivers,
      onTrip,
      recentBookings,
      needsAssign,
      seniorReview,
      scheduledBoard,
      liveDrivers,
      revenueToday: {
        trips: todayRev.trips,
        fare: money(todayRev.fare),
        platform: money(todayRev.platform),
        driver: money(todayRev.driver),
      },
      revenueMonth: {
        trips: monthRev.trips,
        fare: money(monthRev.fare),
        platform: money(monthRev.platform),
        driver: money(monthRev.driver),
      },
    });
  } catch (error) {
    console.error("❌ Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
