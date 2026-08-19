import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateTokenPair } from "@/lib/jwt";
import { normalizePhone } from "@/lib/utils";
import { toPublicCustomer } from "@/lib/customer";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";

/**
 * POST /api/auth/login
 * { phone } → { exists }
 * { phone, password } → JWT (no OTP)
 */
async function POSTHandler(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone || "", body.phoneCode);
    const password = typeof body.password === "string" ? body.password : "";

    if (!phone || phone.length < 8) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { phone } });

    if (!password) {
      return NextResponse.json({ success: true, exists: !!user });
    }

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const tokens = generateTokenPair({
      userId: user.id,
      role: "customer",
      phone: user.phone,
      email: user.email || undefined,
    });

    return NextResponse.json({
      success: true,
      user: toPublicCustomer(user),
      ...tokens,
    });
  } catch (error) {
    console.error("Customer login error:", error);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}

export const POST = withRateLimit(POSTHandler, rateLimits.auth);
