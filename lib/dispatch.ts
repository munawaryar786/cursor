import { prisma } from "@/lib/prisma";
import { minutesUntilPickup } from "@/lib/schedule";
import { notifyDriverJobOffer, notifyDriverJobAssigned, notifyAllDriversScheduled } from "@/lib/driver-notify";
import { splitFare } from "@/lib/pricing";
import { haversineMeters } from "@/lib/geo";
import { geocodeAddress } from "@/lib/google-maps";
import { BRATISLAVA_CENTER } from "@/lib/google-maps-loader";

export const OFFER_SECONDS = 40;

const ACTIVE_TRIP = [
  "OFFERED",
  "ASSIGNED",
  "CONFIRMED",
  "DRIVER_ENROUTE",
  "ARRIVED_PICKUP",
  "IN_PROGRESS",
];

const WAITING = ["SEEKING_DRIVER", "PENDING", "VERIFIED"];

type BookingRow = {
  id: string;
  status: string;
  driverId: string | null;
  offeredDriverIds: string[];
  offerExpiresAt: Date | null;
  pickupAddress: string;
  pickupLat: number | null;
  pickupLng: number | null;
  bookingRef: string;
  scheduledDate: string;
  scheduledTime: string;
  estimatedPrice: number | null;
  wheelchairNeeded: boolean;
  vehicleRequired: string | null;
  dispatchMode?: string | null;
};

async function ensurePickupCoords(booking: BookingRow) {
  if (booking.pickupLat != null && booking.pickupLng != null) {
    return { lat: booking.pickupLat, lng: booking.pickupLng };
  }
  try {
    const geo = await geocodeAddress(booking.pickupAddress);
    await prisma.booking.update({
      where: { id: booking.id },
      data: { pickupLat: geo.lat, pickupLng: geo.lng },
    });
    return { lat: geo.lat, lng: geo.lng };
  } catch {
    return BRATISLAVA_CENTER;
  }
}

function fareOf(booking: BookingRow) {
  return splitFare(booking.estimatedPrice || 0);
}

export async function processDispatch() {
  const now = new Date();
  const expired = await prisma.booking.findMany({
    where: {
      status: "OFFERED",
      offerExpiresAt: { lte: now },
    },
  });

  for (const b of expired) {
    const moved = await prisma.booking.updateMany({
      where: { id: b.id, status: "OFFERED" },
      data: { status: "SEEKING_DRIVER" },
    });
    if (moved.count === 1) {
      const fresh = await prisma.booking.findUnique({ where: { id: b.id } });
      if (fresh) await offerToNextDriver(fresh as BookingRow);
    }
  }

  // Scheduled jobs stay on the open board until a driver claims them or admin assigns.
  // If pickup time already passed and still unclaimed, send to admin queue.
  const board = await prisma.booking.findMany({
    where: { status: "OPEN_BOARD", driverId: null },
    take: 40,
  });
  for (const b of board) {
    if (minutesUntilPickup(b.scheduledDate, b.scheduledTime) < -10) {
      await prisma.booking.updateMany({
        where: { id: b.id, status: "OPEN_BOARD", driverId: null },
        data: { status: "SEEKING_DRIVER" },
      });
    }
  }

  const waiting = await prisma.booking.findMany({
    where: {
      status: { in: WAITING },
      phoneVerified: true,
      dispatchMode: { not: "SCHEDULED" },
      OR: [{ driverId: null }, { status: "SEEKING_DRIVER" }],
    },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  for (const b of waiting) {
    if (b.status === "OFFERED") continue;
    await offerToNextDriver(b as BookingRow);
  }
}

export async function dispatchBooking(bookingId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return;
  if (!booking.phoneVerified) return;
  if (booking.status === "ADMIN_REVIEW") return;
  if (booking.status === "OPEN_BOARD") return;
  if (ACTIVE_TRIP.includes(booking.status) && booking.status !== "OFFERED") return;
  if (booking.status === "OFFERED" && booking.offerExpiresAt && booking.offerExpiresAt > new Date()) {
    return;
  }
  await offerToNextDriver(booking as BookingRow);
}

/** After OTP (or card payment): put on scheduled board or start nearest-driver dispatch. */
export async function activateVerifiedBooking(bookingId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return { ok: false as const, error: "Booking not found" };

  if (
    ["ADMIN_REVIEW", "OPEN_BOARD", "OFFERED", "ASSIGNED", "CONFIRMED", "DRIVER_ENROUTE", "ARRIVED_PICKUP", "IN_PROGRESS", "COMPLETED"].includes(
      booking.status
    )
  ) {
    return {
      ok: true as const,
      status: booking.status,
      dispatchMode: booking.dispatchMode,
      skipped: true,
    };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { phoneVerified: true },
  });

  if (booking.serviceType === "SENIOR") {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "ADMIN_REVIEW" },
    });
    return { ok: true as const, status: updated.status, dispatchMode: updated.dispatchMode };
  }

  const mins = minutesUntilPickup(booking.scheduledDate, booking.scheduledTime);
  const isScheduled = booking.dispatchMode === "SCHEDULED";

  if (isScheduled) {
    if (mins < -10) {
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "SEEKING_DRIVER" },
      });
      return { ok: true as const, status: updated.status, dispatchMode: "SCHEDULED" };
    }
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "OPEN_BOARD", dispatchMode: "SCHEDULED" },
    });
    await notifyAllDriversScheduled({
      bookingId: updated.id,
      bookingRef: updated.bookingRef,
      pickupAddress: updated.pickupAddress,
      dropoffAddress: updated.dropoffAddress,
      scheduledDate: updated.scheduledDate,
      scheduledTime: updated.scheduledTime,
      fare: updated.estimatedPrice || 0,
    });
    return { ok: true as const, status: updated.status, dispatchMode: updated.dispatchMode };
  }

  if (mins < 0) {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "SEEKING_DRIVER", dispatchMode: "NOW" },
    });
    return { ok: true as const, status: updated.status, dispatchMode: updated.dispatchMode };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { dispatchMode: "NOW" },
  });
  await dispatchBooking(bookingId);
  const fresh = await prisma.booking.findUnique({ where: { id: bookingId } });
  return {
    ok: true as const,
    status: fresh?.status || "PENDING",
    dispatchMode: fresh?.dispatchMode || "NOW",
  };
}

async function offerToNextDriver(booking: BookingRow) {
  if (["ASSIGNED", "CONFIRMED", "DRIVER_ENROUTE", "ARRIVED_PICKUP", "IN_PROGRESS", "COMPLETED", "CANCELLED", "ADMIN_REVIEW"].includes(booking.status)) {
    return;
  }

  // Never auto-offer a scheduled board job — drivers pick it themselves.
  if (booking.status === "OPEN_BOARD" || booking.dispatchMode === "SCHEDULED") {
    return;
  }

  const pickup = await ensurePickupCoords(booking);
  const skipped = booking.offeredDriverIds || [];

  const busy = await prisma.booking.findMany({
    where: {
      status: { in: ACTIVE_TRIP },
      driverId: { not: null },
      id: { not: booking.id },
    },
    select: { driverId: true },
  });
  const busyIds = new Set(busy.map((x) => x.driverId).filter(Boolean) as string[]);

  const online = await prisma.driver.findMany({
    where: {
      isOnline: true,
      status: "ACTIVE",
      isOnTrip: false,
      ...(skipped.length ? { id: { notIn: skipped } } : {}),
    },
  });

  const ranked = online
    .filter((d) => d.currentLat != null && d.currentLng != null && !busyIds.has(d.id))
    .map((d) => ({
      driver: d,
      dist: haversineMeters(
        { lat: d.currentLat!, lng: d.currentLng! },
        pickup
      ),
      wav:
        booking.wheelchairNeeded || booking.vehicleRequired === "WAV"
          ? /wav|access|wheelchair/i.test(d.vehicleType || "")
          : true,
    }))
    .sort((a, b) => {
      if (a.wav !== b.wav) return a.wav ? -1 : 1;
      return a.dist - b.dist;
    });

  const next = ranked[0];
  if (!next) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "SEEKING_DRIVER",
        driverId: null,
        offerExpiresAt: null,
      },
    });
    return;
  }

  const offeredDriverIds = Array.from(new Set([...skipped, next.driver.id]));
  const offerExpiresAt = new Date(Date.now() + OFFER_SECONDS * 1000);
  const split = fareOf(booking);

  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: "OFFERED",
      driverId: next.driver.id,
      offeredDriverIds,
      offerExpiresAt,
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      platformFee: split.platformFee,
      driverPayout: split.driverPayout,
    },
  });

  await notifyDriverJobOffer({
    driverId: next.driver.id,
    bookingId: booking.id,
    bookingRef: booking.bookingRef,
    pickupAddress: booking.pickupAddress,
    scheduledDate: booking.scheduledDate,
    scheduledTime: booking.scheduledTime,
    fare: split.fareTotal,
    secondsToAccept: OFFER_SECONDS,
  });
}

export async function acceptOffer(bookingId: string, driverId: string) {
  const now = new Date();
  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      driverId,
      status: "OFFERED",
      offerExpiresAt: { gt: now },
    },
    data: {
      status: "ASSIGNED",
      offerExpiresAt: null,
    },
  });

  if (updated.count === 0) {
    return { ok: false as const, error: "Ponuka už vypršala alebo ju prevzal iný vodič." };
  }

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  return { ok: true as const, booking };
}

export async function declineOffer(bookingId: string, driverId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.driverId !== driverId || booking.status !== "OFFERED") {
    return { ok: false as const, error: "Táto ponuka už nie je aktívna." };
  }

  const skipped = Array.from(new Set([...(booking.offeredDriverIds || []), driverId]));
  await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "SEEKING_DRIVER",
      driverId: null,
      offeredDriverIds: skipped,
      offerExpiresAt: null,
    },
  });

  const fresh = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (fresh) await offerToNextDriver(fresh as BookingRow);
  return { ok: true as const };
}

export async function claimScheduled(bookingId: string, driverId: string) {
  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    select: { id: true, status: true },
  });
  if (!driver || driver.status !== "ACTIVE") {
    return { ok: false as const, error: "Vodič nie je aktívny." };
  }

  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: "OPEN_BOARD",
      driverId: null,
    },
    data: {
      status: "ASSIGNED",
      driverId,
      offerExpiresAt: null,
    },
  });

  if (updated.count === 0) {
    return { ok: false as const, error: "Túto jazdu už prevzal iný vodič alebo ju priradil admin." };
  }

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (booking) {
    await notifyDriverJobAssigned({
      driverId,
      bookingId: booking.id,
      bookingRef: booking.bookingRef,
      pickupAddress: booking.pickupAddress,
      scheduledDate: booking.scheduledDate,
      scheduledTime: booking.scheduledTime,
      fare: booking.estimatedPrice || 0,
    });
  }
  return { ok: true as const, booking };
}

/** After admin sets price on a senior ride: caller emails the passenger, then nearest-driver offer. */
export async function releaseSeniorToNearestDriver(bookingId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return { ok: false as const, error: "Booking not found" };

  await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "SEEKING_DRIVER",
      dispatchMode: "NOW",
      offeredDriverIds: [],
      offerExpiresAt: null,
      driverId: null,
    },
  });

  await dispatchBooking(bookingId);
  const fresh = await prisma.booking.findUnique({ where: { id: bookingId } });
  return { ok: true as const, booking: fresh };
}
