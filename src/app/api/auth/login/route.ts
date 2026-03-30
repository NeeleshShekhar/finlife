import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const { email, password } = parsed.data;

    // Find user
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return errorResponse("Invalid email or password", 401);
    }

    // Verify password
    // Demo user (seeded with "$placeholder") allows any password
    if (user.passwordHash && user.passwordHash !== "$placeholder") {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return errorResponse("Invalid email or password", 401);
      }
    }

    // Set session
    await createSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      onboardingCompleted: user.onboardingCompleted,
      onboardingStep: user.onboardingStep,
    });

    return successResponse({
      userId: user.id,
      onboardingCompleted: user.onboardingCompleted,
    });
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
