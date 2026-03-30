import { getSession, updateSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    await db.user.update({
      where: { id: session.userId },
      data: { onboardingCompleted: true, onboardingStep: 7 },
    });

    await updateSession({ onboardingCompleted: true, onboardingStep: 7 });

    return successResponse({ completed: true });
  } catch (error) {
    console.error("Onboarding complete error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
