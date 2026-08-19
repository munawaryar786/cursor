import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-middleware";
import { consumeAuthOTP } from "@/lib/otp";
import { normalizePhone } from "@/lib/utils";
import { toPublicCustomer } from "@/lib/customer";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";
import type { JWTPayload } from "@/lib/jwt";

async function POSTHandler(request: NextRequest, user: JWTPayload) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone || "", body.phoneCode);
    const code = String(body.code || body.otp || body.otpCode || "");
    const phoneCode =
      typeof body.phoneCode === "string" && body.phoneCode ? body.phoneCode : "+421";

    if (!phone || phone.length < 8) {
      return NextResponse.json({ error: "New phone number is required" }, { status: 400 });
    }
    if (!code || code.length < 4) {
      return NextResponse.json({ error: "Verification code is required" }, { status: 400 });
    }

    const taken = await prisma.user.findUnique({ where: { phone } });
    if (taken && taken.id !== String(user.userId)) {
      return NextResponse.json({ error: "This phone number is already in use." }, { status: 409 });
    }

    const otp = await consumeAuthOTP(phone, code, "change_phone");
    if (!otp.success) {
      return NextResponse.json({ error: otp.error }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: String(user.userId) },
      data: {
        phone,
        phoneCode,
        phoneVerified: true,
      },
    });

    return NextResponse.json({
      success: true,
      user: toPublicCustomer(updated),
    });
  } catch (error) {
    console.error("Change phone error:", error);
    return NextResponse.json({ error: "Could not update phone number." }, { status: 500 });
  }
}

export const POST = withRateLimit(
  withAuth(POSTHandler, { roles: ["customer"] }),
  rateLimits.otp
);
