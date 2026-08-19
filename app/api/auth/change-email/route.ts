import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-middleware";
import { generateRandomToken } from "@/lib/jwt";
import { hashToken } from "@/lib/utils";
import { sendEmailVerificationEmail } from "@/lib/email";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";
import type { JWTPayload } from "@/lib/jwt";

/**
 * POST /api/auth/change-email
 * Sends a verification link to the new email. No SMS.
 */
async function POSTHandler(request: NextRequest, user: JWTPayload) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }

    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken && taken.id !== String(user.userId)) {
      return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
    }

    const rawToken = generateRandomToken(32);
    const tokenHash = hashToken(rawToken);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: String(user.userId) },
      data: {
        pendingEmail: email,
        emailVerifyToken: tokenHash,
        emailVerifyExpires: expires,
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${rawToken}`;
    await sendEmailVerificationEmail(email, verifyUrl);

    return NextResponse.json({
      success: true,
      message: "Verification email sent. Check your inbox to confirm the new address.",
    });
  } catch (error) {
    console.error("Change email error:", error);
    return NextResponse.json({ error: "Could not start email change." }, { status: 500 });
  }
}

export const POST = withRateLimit(
  withAuth(POSTHandler, { roles: ["customer"] }),
  rateLimits.auth
);
