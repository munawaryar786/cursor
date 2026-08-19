import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";

export function requireAdmin(request: NextRequest) {
  const user = getAuthenticatedUser(request);
  if (!user || user.role !== "admin") {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Admin access required" }, { status: 401 }),
    };
  }
  return { ok: true as const, user };
}
