import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { splitFare } from "@/lib/pricing";

function bratislavaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bratislava",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function mondayOf(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() - (day - 1));
  return dt.toISOString().slice(0, 10);
}

function payoutOf(b: { estimatedPrice: number | null; driverPayout: number | null; platformFee: number | null }) {
  if (b.driverPayout != null && b.platformFee != null) {
    return {
      fareTotal: splitFare(b.estimatedPrice || b.driverPayout + b.platformFee).fareTotal,
      platformFee: b.platformFee,
      driverPayout: b.driverPayout,
    };
  }
  return splitFare(b.estimatedPrice || 0);
}

type EarningsTotals = {
  trips: number;
  fareTotal: number;
  platformFee: number;
  driverPayout: number;
};

function sum(rows: { fareTotal: number; platformFee: number; driverPayout: number }[]): EarningsTotals {
  const initial: EarningsTotals = { trips: 0, fareTotal: 0, platformFee: 0, driverPayout: 0 };
  return rows.reduce<EarningsTotals>(
    (acc, r) => ({
      trips: acc.trips + 1,
      fareTotal: acc.fareTotal + r.fareTotal,
      platformFee: acc.platformFee + r.platformFee,
      driverPayout: acc.driverPayout + r.driverPayout,
    }),
    initial
  );
}

function money(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * GET /api/driver/earnings?driverId=
 */
export async function GET(request: NextRequest) {
  try {
    const driverId = request.nextUrl.searchParams.get("driverId");
    if (!driverId) {
      return NextResponse.json({ error: "Driver ID required" }, { status: 400 });
    }

    const completed = await prisma.booking.findMany({
      where: { driverId, status: "COMPLETED" },
      orderBy: [{ scheduledDate: "desc" }, { scheduledTime: "desc" }],
    });

    const today = bratislavaToday();
    const weekStart = mondayOf(today);
    const monthPrefix = today.slice(0, 7);

    const withSplit = completed.map((b) => ({
      id: b.id,
      bookingRef: b.bookingRef,
      scheduledDate: b.scheduledDate,
      scheduledTime: b.scheduledTime,
      pickupAddress: b.pickupAddress,
      dropoffAddress: b.dropoffAddress,
      paymentMethod: b.paymentMethod,
      ...payoutOf(b),
    }));

    const roundPeriod = (p: { trips: number; fareTotal: number; platformFee: number; driverPayout: number }) => ({
      trips: p.trips,
      fareTotal: money(p.fareTotal),
      platformFee: money(p.platformFee),
      driverPayout: money(p.driverPayout),
    });

    return NextResponse.json({
      today: roundPeriod(sum(withSplit.filter((b) => b.scheduledDate === today))),
      week: roundPeriod(sum(withSplit.filter((b) => b.scheduledDate >= weekStart))),
      month: roundPeriod(sum(withSplit.filter((b) => b.scheduledDate.startsWith(monthPrefix)))),
      total: roundPeriod(sum(withSplit)),
      recent: withSplit.slice(0, 25),
      weekStart,
      today,
    });
  } catch (error) {
    console.error("Driver earnings:", error);
    return NextResponse.json({ error: "Failed to fetch earnings" }, { status: 500 });
  }
}
