import { prisma } from "@/lib/prisma";
import { sendDriverJobEmail } from "@/lib/email";
import { splitFare } from "@/lib/pricing";

export type DriverNotifyType = "JOB_ASSIGNED" | "JOB_OFFER" | "TRIP_REMINDER" | "SCHEDULED_JOB" | "SYSTEM";

export async function createDriverNotification(input: {
  driverId: string;
  type: DriverNotifyType;
  title: string;
  body: string;
  bookingId?: string | null;
  uniqueForBooking?: boolean;
}) {
  if (input.uniqueForBooking && input.bookingId) {
    const existing = await prisma.driverNotification.findFirst({
      where: {
        driverId: input.driverId,
        bookingId: input.bookingId,
        type: input.type,
      },
    });
    if (existing) return existing;
  }

  return prisma.driverNotification.create({
    data: {
      driverId: input.driverId,
      type: input.type,
      title: input.title,
      body: input.body,
      bookingId: input.bookingId || null,
    },
  });
}

async function emailDriverOffer(opts: {
  driverId: string;
  bookingRef: string;
  pickupAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  bookingId: string;
  fare: number;
  secondsToAccept?: number;
  title: string;
  notifyType: DriverNotifyType;
}) {
  const split = splitFare(opts.fare);
  const body = `${opts.bookingRef} · ${opts.scheduledTime} ${opts.scheduledDate}\n${opts.pickupAddress}\nFare €${split.fareTotal.toFixed(2)} · Vy €${split.driverPayout.toFixed(2)} · Drivo €${split.platformFee.toFixed(2)}`;

  const notification = await createDriverNotification({
    driverId: opts.driverId,
    type: opts.notifyType,
    title: opts.title,
    body,
    bookingId: opts.bookingId,
    uniqueForBooking: opts.notifyType === "JOB_ASSIGNED",
  });

  try {
    const driver = await prisma.driver.findUnique({
      where: { id: opts.driverId },
      select: { email: true, fullName: true },
    });
    if (driver?.email) {
      await sendDriverJobEmail({
        to: driver.email,
        driverName: driver.fullName,
        bookingRef: opts.bookingRef,
        pickupAddress: opts.pickupAddress,
        scheduledDate: opts.scheduledDate,
        scheduledTime: opts.scheduledTime,
        fareTotal: split.fareTotal,
        platformFee: split.platformFee,
        driverPayout: split.driverPayout,
        secondsToAccept: opts.secondsToAccept,
      });
    } else {
      console.log("⚠️ Driver has no email — in-app notification only");
    }
  } catch (err) {
    console.error("Driver email notify failed:", err);
  }

  return notification;
}

export async function notifyDriverJobOffer(opts: {
  driverId: string;
  bookingRef: string;
  pickupAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  bookingId: string;
  fare: number;
  secondsToAccept: number;
}) {
  return emailDriverOffer({
    ...opts,
    title: "Nová ponuka jazdy",
    notifyType: "JOB_OFFER",
  });
}

export async function notifyDriverJobAssigned(opts: {
  driverId: string;
  bookingRef: string;
  pickupAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  bookingId: string;
  fare?: number;
}) {
  return emailDriverOffer({
    ...opts,
    fare: opts.fare || 0,
    title: "Jazda priradená",
    notifyType: "JOB_ASSIGNED",
  });
}

export async function notifyAllDriversScheduled(opts: {
  bookingId: string;
  bookingRef: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  fare: number;
}) {
  const drivers = await prisma.driver.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, email: true, fullName: true },
  });

  const split = splitFare(opts.fare);
  const body = `Plánovaná ${opts.bookingRef} · ${opts.scheduledDate} ${opts.scheduledTime}\n${opts.pickupAddress} → ${opts.dropoffAddress}\nFare €${split.fareTotal.toFixed(2)} · Vy €${split.driverPayout.toFixed(2)}`;

  await Promise.allSettled(
    drivers.map(async (driver) => {
      await createDriverNotification({
        driverId: driver.id,
        type: "SCHEDULED_JOB",
        title: "Nová plánovaná jazda",
        body,
        bookingId: opts.bookingId,
        uniqueForBooking: true,
      });
      if (driver.email) {
        await sendDriverJobEmail({
          to: driver.email,
          driverName: driver.fullName,
          bookingRef: opts.bookingRef,
          pickupAddress: `${opts.pickupAddress} → ${opts.dropoffAddress}`,
          scheduledDate: opts.scheduledDate,
          scheduledTime: opts.scheduledTime,
          fareTotal: split.fareTotal,
          platformFee: split.platformFee,
          driverPayout: split.driverPayout,
        });
      }
    })
  );
}
