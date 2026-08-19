import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/utils";

/**
 * POST /api/otp/verify — Verify OTP code
 * Booking path (unchanged): bookingId + code
 * Auth path: phone + code + purpose (register | change_phone) — checks only, does not consume
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("🔍 OTP VERIFY — RECEIVED:", JSON.stringify(body, null, 2));

    const bookingId = body.bookingId || body.booking_id || body.bookingRef || "";
    const phone = body.phone || body.customerPhone || "";
    const code = (body.code || body.otp || body.otpCode || "").toString();
    const purpose = body.purpose as string | undefined;

    if (!code || code.length < 4) {
      return NextResponse.json(
        { error: "Please enter the verification code" },
        { status: 400 }
      );
    }

    // Existing booking verification — keep original behaviour
    if (bookingId) {
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          bookingId: bookingId,
          code: code,
          expiresAt: { gte: new Date() },
          used: false,
        },
      });

      if (!otpRecord) {
        console.log(`❌ OTP VERIFY FAILED — No matching OTP for code: ${code}`);
        return NextResponse.json(
          { error: "Invalid or expired verification code" },
          { status: 400 }
        );
      }

      await prisma.oTP.update({
        where: { id: otpRecord.id },
        data: { used: true },
      });

      const { activateVerifiedBooking } = await import("@/lib/dispatch");
      const activated = await activateVerifiedBooking(bookingId);
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { driver: true },
      });

      if (
        booking?.customerEmail &&
        booking.paymentMethod === "INVOICE" &&
        booking.serviceType !== "SENIOR"
      ) {
        const { bookingToInvoiceData } = await import("@/lib/invoice");
        const { sendPassengerInvoice } = await import("@/lib/email");
        const invoice = bookingToInvoiceData(booking, "booking");
        if (invoice) {
          sendPassengerInvoice(invoice).catch((err) =>
            console.error("Failed to send passenger invoice after OTP:", err)
          );
        }
      }

      console.log("═══════════════════════════════════════");
      console.log("✅ OTP VERIFIED — DATABASE UPDATED ✅");
      console.log(`📋 Booking: ${bookingId}`);
      console.log(`📱 Phone:   ${phone}`);
      console.log(`🔢 Code:    ${code}`);
      console.log(`🚕 Status:  ${booking?.status}`);
      console.log(`📡 Mode:    ${booking?.dispatchMode}`);
      console.log("═══════════════════════════════════════");

      return NextResponse.json(
        {
          success: true,
          verified: true,
          message: "Phone verified successfully",
          status: booking?.status,
          dispatchMode: booking?.dispatchMode || (activated.ok ? activated.dispatchMode : undefined),
          booking,
        },
        { status: 200 }
      );
    }

    if (purpose !== "register" && purpose !== "change_phone") {
      return NextResponse.json(
        { error: "Please enter the verification code" },
        { status: 400 }
      );
    }

    const normalized = normalizePhone(phone);
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        phone: normalized,
        code,
        purpose,
        used: false,
        expiresAt: { gte: new Date() },
        bookingId: null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        verified: true,
        message: "Phone verified successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ OTP verify error:", error);
    return NextResponse.json(
      { error: "Verification failed. Please try again." },
      { status: 500 }
    );
  }
}
