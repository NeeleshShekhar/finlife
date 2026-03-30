import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api";

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/user/profile — fetch current user + profile
// ──────────────────────────────────────────────────────────────────────────────

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const user = await db.user.findUnique({
      where: { id: session.userId },
      include: { profile: true },
    });

    if (!user) {
      return errorResponse("User not found", 404);
    }

    return successResponse({
      id: user.id,
      email: user.email,
      name: user.name,
      onboardingCompleted: user.onboardingCompleted,
      onboardingStep: user.onboardingStep,
      profile: user.profile,
    });
  } catch (error) {
    console.error("GET /api/user/profile error:", error);
    return errorResponse("Something went wrong", 500);
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/user/profile — update profile fields
// ──────────────────────────────────────────────────────────────────────────────

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const body = await request.json();

    const profile = await db.userProfile.upsert({
      where: { userId: session.userId },
      update: body,
      create: { userId: session.userId, ...body },
    });

    return successResponse(profile);
  } catch (error) {
    console.error("PATCH /api/user/profile error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
