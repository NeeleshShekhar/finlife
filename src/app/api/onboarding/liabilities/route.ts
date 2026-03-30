import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step3Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step3Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const { monthlyRent, monthlyHouseholdObligations, liabilities } =
      parsed.data;

    await db.$transaction(async (tx) => {
      // Store rent + household obligations in UserProfile
      await tx.userProfile.upsert({
        where: { userId: session.userId },
        create: {
          userId: session.userId,
          monthlyRent,
          monthlyHouseholdObligations,
        },
        update: { monthlyRent, monthlyHouseholdObligations },
      });

      // Clean-replace liabilities
      await tx.liability.deleteMany({ where: { userId: session.userId } });

      if (liabilities.length > 0) {
        await tx.liability.createMany({
          data: liabilities.map((l) => ({
            userId: session.userId,
            type: l.type,
            name: l.name,
            principalAmount: l.principalAmount,
            outstandingAmount: l.outstandingAmount,
            emiAmount: l.emiAmount,
            interestRate: l.interestRate ?? null,
            tenureMonthsRemaining: l.tenureMonthsRemaining ?? null,
            institutionName: l.institutionName ?? null,
          })),
        });
      }

      await tx.user.update({
        where: { id: session.userId },
        data: { onboardingStep: 3 },
      });
    });

    await updateSession({ onboardingStep: 3 });

    return successResponse({ step: 3 });
  } catch (error) {
    console.error("Onboarding liabilities error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
