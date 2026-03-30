import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step4Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step4Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const { assets } = parsed.data;

    await db.$transaction(async (tx) => {
      // Clean-replace assets
      await tx.asset.deleteMany({ where: { userId: session.userId } });

      if (assets.length > 0) {
        await tx.asset.createMany({
          data: assets.map((a) => ({
            userId: session.userId,
            type: a.type,
            name: a.name,
            currentValue: a.currentValue,
            monthlyContribution: a.monthlyContribution ?? null,
            institutionName: a.institutionName ?? null,
          })),
        });
      }

      await tx.user.update({
        where: { id: session.userId },
        data: { onboardingStep: 4 },
      });
    });

    await updateSession({ onboardingStep: 4 });

    return successResponse({ step: 4 });
  } catch (error) {
    console.error("Onboarding assets error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
