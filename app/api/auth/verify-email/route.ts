import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/utils";

/**
 * GET /api/auth/verify-email?token=
 * Confirms pending email from the verification link.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  if (!token) {
    return NextResponse.redirect(`${baseUrl}/account?email=invalid`);
  }

  const tokenHash = hashToken(token);
  const user = await prisma.user.findFirst({
    where: {
      emailVerifyToken: tokenHash,
      emailVerifyExpires: { gte: new Date() },
    },
  });

  if (!user || !user.pendingEmail) {
    return NextResponse.redirect(`${baseUrl}/account?email=invalid`);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      email: user.pendingEmail,
      emailVerified: true,
      pendingEmail: null,
      emailVerifyToken: null,
      emailVerifyExpires: null,
    },
  });

  return NextResponse.redirect(`${baseUrl}/account?email=verified`);
}
