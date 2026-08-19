import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendOTPWithFallback } from "@/lib/twilio";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { normalizePhone } from "@/lib/utils";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";

const OTPSchema = z.object({
  bookingId: z.string().min(1).optional(),
  phone: z.string().min(6),
  purpose: z.enum(["register", "change_phone"]).optional(),
});

async function deliverOtp(phone: string, otp: string, bookingId?: string) {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.NODE_ENV === "production") {
    const deliveryResult = await sendOTPWithFallback(phone, otp);
    if (!deliveryResult.success) {
      console.error("❌ OTP delivery failed:", deliveryResult.error);
    }
    return deliveryResult;
  }

  console.log("═══════════════════════════════════════");
  console.log("📱 OTP CODE — SAVED TO DATABASE ✅");
  console.log("═══════════════════════════════════════");
  if (bookingId) console.log(`📋 Booking:  ${bookingId}`);
  console.log(`📱 Phone:    ${phone}`);
  console.log(`🔢 OTP Code: ${otp}`);
  console.log(`⏰ Expires:  5 minutes`);
  console.log("═══════════════════════════════════════");

  return { success: true, method: "console" };
}

/**
 * POST /api/otp/send — Send OTP to verify phone
 * Booking path (unchanged): { bookingId, phone }
 * Auth path: { phone, purpose: "register" | "change_phone" }
 */
async function POSTHandler(request: NextRequest) {
  try {
    const body = await request.json();

    const parsed = OTPSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { bookingId, phone, purpose } = parsed.data;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Existing booking verification — keep original behaviour
    if (bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }

      await prisma.oTP.create({
        data: {
          code: otp,
          phone,
          bookingId,
          purpose: "booking",
          expiresAt,
        },
      });

      const deliveryResult = await deliverOtp(phone, otp, bookingId);

      return NextResponse.json(
        {
          success: true,
          message: "OTP sent successfully",
          method: deliveryResult.method,
          devOtp: process.env.NODE_ENV === "development" ? otp : undefined,
        },
        { status: 200 }
      );
    }

    if (!purpose) {
      return NextResponse.json(
        { error: "bookingId or purpose is required" },
        { status: 400 }
      );
    }

    const normalized = normalizePhone(phone);

    if (purpose === "register") {
      const existing = await prisma.user.findUnique({ where: { phone: normalized } });
      if (existing) {
        return NextResponse.json(
          { error: "An account already exists for this number. Please log in." },
          { status: 409 }
        );
      }
    }

    if (purpose === "change_phone") {
      const user = getAuthenticatedUser(request);
      if (!user || user.role !== "customer") {
        return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      }
      const taken = await prisma.user.findUnique({ where: { phone: normalized } });
      if (taken && taken.id !== String(user.userId)) {
        return NextResponse.json(
          { error: "This phone number is already in use." },
          { status: 409 }
        );
      }
    }

    await prisma.oTP.create({
      data: {
        code: otp,
        phone: normalized,
        purpose,
        expiresAt,
      },
    });

    const deliveryResult = await deliverOtp(normalized, otp);

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully",
        method: deliveryResult.method,
        devOtp: process.env.NODE_ENV === "development" ? otp : undefined,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ OTP send error:", error);
    return NextResponse.json(
      { error: "Failed to send OTP. Please try again." },
      { status: 500 }
    );
  }
}

export const POST = withRateLimit(POSTHandler, rateLimits.otp);
