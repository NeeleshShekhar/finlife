import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step5Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step5Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const {
      financialConfidence,
      investingKnowledge,
      topicKnowledge,
      hasProcrastinationTendency,
      fearOfLoss,
      fearOfComplexity,
      lackOfTime,
      lackOfTrust,
    } = parsed.data;

    await db.$transaction([
      db.userProfile.upsert({
        where: { userId: session.userId },
        create: {
          userId: session.userId,
          financialConfidence,
          investingKnowledge,
          topicKnowledge: JSON.stringify(topicKnowledge),
          hasProcrastinationTendency,
          fearOfLoss,
          fearOfComplexity,
          lackOfTime,
          lackOfTrust,
        },
        update: {
          financialConfidence,
          investingKnowledge,
          topicKnowledge: JSON.stringify(topicKnowledge),
          hasProcrastinationTendency,
          fearOfLoss,
          fearOfComplexity,
          lackOfTime,
          lackOfTrust,
        },
      }),
      db.user.update({
        where: { id: session.userId },
        data: { onboardingStep: 5 },
      }),
    ]);

    await updateSession({ onboardingStep: 5 });

    return successResponse({ step: 5 });
  } catch (error) {
    console.error("Onboarding confidence error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
