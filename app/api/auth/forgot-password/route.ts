import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateRandomToken } from "@/lib/jwt";
import { hashToken } from "@/lib/utils";
import { sendPasswordResetEmail } from "@/lib/email";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";

const RESET_MINUTES = 20;

/**
 * POST /api/auth/forgot-password
 * Email only — no OTP / no SMS. Always returns success.
 */
async function POSTHandler(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const rawToken = generateRandomToken(32);
      const tokenHash = hashToken(rawToken);
      const expires = new Date(Date.now() + RESET_MINUTES * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: tokenHash,
          passwordResetExpires: expires,
        },
      });

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail(email, resetUrl);
    }

    return NextResponse.json({
      success: true,
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Request failed. Please try again." }, { status: 500 });
  }
}

export const POST = withRateLimit(POSTHandler, rateLimits.auth);
