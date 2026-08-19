import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateTokenPair } from "@/lib/jwt";
import bcrypt from "bcryptjs";
import { withRateLimit, rateLimits } from "@/lib/rate-limit";

/**
 * POST /api/admin/auth - Admin login
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find admin user in database
    const adminUser = await prisma.adminUser.findUnique({
      where: { email },
    });

    if (!adminUser) {
      // In development, create default admin on first login
      if (process.env.NODE_ENV === "development") {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = await prisma.adminUser.create({
          data: {
            email,
            passwordHash: hashedPassword,
            fullName: "Admin User",
            role: "SUPER_ADMIN",
          },
        });

        // Generate JWT tokens
        const tokens = generateTokenPair({
          userId: newAdmin.id,
          role: "admin",
          email: newAdmin.email,
        });

        return NextResponse.json({
          success: true,
          user: {
            id: newAdmin.id,
            email: newAdmin.email,
            role: newAdmin.role,
          },
          ...tokens,
        });
      }

      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, adminUser.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate JWT tokens
    const tokens = generateTokenPair({
      userId: adminUser.id,
      role: "admin",
      email: adminUser.email,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role,
      },
      ...tokens,
    });
  } catch (error: any) {
    console.error("Admin login error:", error.message);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
