import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step1Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step1Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const {
      name,
      age,
      city,
      occupation,
      occupationType,
      monthlyIncome,
      sideIncome,
    } = parsed.data;

    // Convert age to dateOfBirth (use Jan 1 of birth year for simplicity)
    const birthYear = new Date().getFullYear() - age;
    const dateOfBirth = new Date(`${birthYear}-01-01`);

    // Update User.name and upsert UserProfile in a transaction
    await db.$transaction([
      db.user.update({
        where: { id: session.userId },
        data: { name, onboardingStep: 1 },
      }),
      db.userProfile.upsert({
        where: { userId: session.userId },
        create: {
          userId: session.userId,
          dateOfBirth,
          city,
          occupation,
          occupationType,
          monthlyIncome,
          sideIncome: sideIncome ?? null,
        },
        update: {
          dateOfBirth,
          city,
          occupation,
          occupationType,
          monthlyIncome,
          sideIncome: sideIncome ?? null,
        },
      }),
    ]);

    await updateSession({ name, onboardingStep: 1 });

    return successResponse({ step: 1 });
  } catch (error) {
    console.error("Onboarding personal error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
