import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateTokenPair } from "@/lib/jwt";
import { normalizePhone, validatePassword } from "@/lib/utils";
import { consumeAuthOTP } from "@/lib/otp";
import { toPublicCustomer } from "@/lib/customer";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";

/**
 * POST /api/auth/register
 * After OTP: create account, hash password, issue JWT.
 */
async function POSTHandler(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone || "", body.phoneCode);
    const code = String(body.code || body.otp || body.otpCode || "");
    const password = typeof body.password === "string" ? body.password : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email =
      typeof body.email === "string" && body.email.trim()
        ? body.email.trim().toLowerCase()
        : null;
    const phoneCode =
      typeof body.phoneCode === "string" && body.phoneCode
        ? body.phoneCode
        : "+421";

    if (!phone || phone.length < 8) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    if (!code || code.length < 4) {
      return NextResponse.json({ error: "Verification code is required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json(
        { error: "An account already exists for this number. Please log in." },
        { status: 409 }
      );
    }

    const otp = await consumeAuthOTP(phone, code, "register");
    if (!otp.success) {
      return NextResponse.json({ error: otp.error }, { status: 400 });
    }

    if (email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        phone,
        phoneCode,
        email,
        fullName: fullName || null,
        passwordHash,
        phoneVerified: true,
        emailVerified: false,
      },
    });

    const tokens = generateTokenPair({
      userId: user.id,
      role: "customer",
      phone: user.phone,
      email: user.email || undefined,
    });

    return NextResponse.json(
      {
        success: true,
        user: toPublicCustomer(user),
        ...tokens,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Customer register error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}

export const POST = withRateLimit(POSTHandler, rateLimits.auth);
