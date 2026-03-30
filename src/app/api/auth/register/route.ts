import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validations/auth";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const { name, email, password } = parsed.data;

    // Check if user exists
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse("An account with this email already exists", 409);
    }

    // Create user
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.user.create({
      data: {
        email,
        name,
        passwordHash,
        onboardingCompleted: false,
        onboardingStep: 0,
      },
    });

    // Initialize gamification state
    await db.gamificationState.create({
      data: { userId: user.id },
    });

    // Set session
    await createSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      onboardingCompleted: false,
      onboardingStep: 0,
    });

    return successResponse({ userId: user.id }, 201);
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
