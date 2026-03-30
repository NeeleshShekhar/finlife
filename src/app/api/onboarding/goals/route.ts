import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step6Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step6Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const { goals } = parsed.data;

    await db.$transaction(async (tx) => {
      // Clean-replace goals
      await tx.goal.deleteMany({ where: { userId: session.userId } });

      await tx.goal.createMany({
        data: goals.map((g, index) => ({
          userId: session.userId,
          type: g.type,
          title: g.title,
          targetAmount: g.targetAmount ?? 0,
          targetDate: g.targetDate ? new Date(g.targetDate) : null,
          priority: g.priority ?? 10 - index,
          status: "ACTIVE" as const,
        })),
      });

      await tx.user.update({
        where: { id: session.userId },
        data: { onboardingStep: 6 },
      });
    });

    await updateSession({ onboardingStep: 6 });

    return successResponse({ step: 6 });
  } catch (error) {
    console.error("Onboarding goals error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
