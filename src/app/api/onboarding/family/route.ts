import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { step2Schema } from "@/lib/validations/onboarding";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const parsed = step2Schema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "Invalid input";
      return errorResponse(firstError, 400);
    }

    const {
      maritalStatus,
      spouseWorking,
      spouseMonthlyIncome,
      children,
      dependentParents,
      parentsMonthlyObligation,
      familyNotes,
    } = parsed.data;

    await db.$transaction(async (tx) => {
      // Upsert marital status + family notes into UserProfile
      await tx.userProfile.upsert({
        where: { userId: session.userId },
        create: { userId: session.userId, maritalStatus, familyNotes },
        update: { maritalStatus, familyNotes },
      });

      // Clean-replace FamilyMember records (safe during onboarding)
      await tx.familyMember.deleteMany({ where: { userId: session.userId } });

      const membersToCreate = [];

      // Spouse
      if (maritalStatus === "MARRIED") {
        membersToCreate.push({
          userId: session.userId,
          type: "SPOUSE" as const,
          name: "Spouse",
          isDependent: false,
          isWorking: spouseWorking ?? false,
          monthlyObligation: spouseMonthlyIncome ?? null,
        });
      }

      // Children
      for (const child of children) {
        membersToCreate.push({
          userId: session.userId,
          type: "CHILD" as const,
          name: child.name,
          age: child.age,
          isDependent: true,
          isWorking: false,
          monthlyObligation: null,
        });
      }

      // Parents
      if (dependentParents) {
        membersToCreate.push({
          userId: session.userId,
          type: "PARENT" as const,
          name: "Parents",
          isDependent: true,
          isWorking: false,
          monthlyObligation: parentsMonthlyObligation ?? null,
        });
      }

      if (membersToCreate.length > 0) {
        await tx.familyMember.createMany({ data: membersToCreate });
      }

      // Advance step
      await tx.user.update({
        where: { id: session.userId },
        data: { onboardingStep: 2 },
      });
    });

    await updateSession({ onboardingStep: 2 });

    return successResponse({ step: 2 });
  } catch (error) {
    console.error("Onboarding family error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
