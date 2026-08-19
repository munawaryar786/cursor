import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-middleware";
import { toPublicCustomer } from "@/lib/customer";

/**
 * GET /api/auth/me — current customer profile
 */
export const GET = withAuth(async (_request: NextRequest, user) => {
  if (user.role !== "customer") {
    return NextResponse.json({ error: "Customer access required." }, { status: 403 });
  }

  const record = await prisma.user.findUnique({
    where: { id: String(user.userId) },
  });

  if (!record) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, user: toPublicCustomer(record) });
}, { roles: ["customer"] });
