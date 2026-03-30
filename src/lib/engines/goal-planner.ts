// ────────────────────────────────────────────────────────────────────────────
// Goal Planner Engine — deterministic target estimation + allocation
// ────────────────────────────────────────────────────────────────────────────

import { db } from "@/lib/db";
import type { ComputedMetrics } from "./metrics";
import type { RiskResult } from "./risk-inference";

export interface GoalPlan {
  goalId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  monthsRemaining: number;
  monthlyAllocationNeeded: number;
  progressPercentage: number;
  suggestedBucket: string;
  isOnTrack: boolean;
}

export async function computeGoalPlans(
  userId: string,
  metrics: ComputedMetrics,
  riskResult: RiskResult
): Promise<GoalPlan[]> {
  const goals = await db.goal.findMany({
    where: { userId, status: "ACTIVE" },
  });

  const plans: GoalPlan[] = [];
  const availableSurplus = metrics.monthlySurplus;

  for (const goal of goals) {
    const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
    const progress =
      goal.targetAmount > 0
        ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
        : 0;

    // Calculate months remaining to target date
    let monthsRemaining = 60; // default 5 years
    if (goal.targetDate) {
      const now = new Date();
      const target = new Date(goal.targetDate);
      monthsRemaining = Math.max(
        1,
        (target.getFullYear() - now.getFullYear()) * 12 +
          (target.getMonth() - now.getMonth())
      );
    }

    // Monthly allocation needed
    const monthlyNeeded =
      monthsRemaining > 0 ? Math.round(remaining / monthsRemaining) : remaining;

    // Suggest investment bucket based on time horizon + risk profile
    const bucket = suggestBucket(monthsRemaining, riskResult.profile);

    // Is the goal on track? (user can afford the monthly allocation)
    const isOnTrack = monthlyNeeded <= availableSurplus * 0.6; // 60% of surplus max per goal

    plans.push({
      goalId: goal.id,
      title: goal.title,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      monthsRemaining,
      monthlyAllocationNeeded: monthlyNeeded,
      progressPercentage: Math.min(100, progress),
      suggestedBucket: bucket,
      isOnTrack,
    });
  }

  return plans;
}

function suggestBucket(
  monthsRemaining: number,
  riskProfile: string
): string {
  if (monthsRemaining <= 12) return "Liquid Fund / FD";
  if (monthsRemaining <= 36) {
    if (riskProfile === "CONSERVATIVE" || riskProfile === "MODERATE_CONSERVATIVE")
      return "Short-term Debt Fund";
    return "Hybrid Fund / Balanced Advantage";
  }
  if (monthsRemaining <= 60) {
    if (riskProfile === "AGGRESSIVE" || riskProfile === "MODERATE_AGGRESSIVE")
      return "Equity Mutual Fund (Flexicap)";
    return "Balanced Hybrid Fund";
  }
  // > 5 years
  if (riskProfile === "AGGRESSIVE") return "Equity Mutual Fund (Small/Mid Cap)";
  if (riskProfile === "MODERATE_AGGRESSIVE") return "Equity Mutual Fund (Flexicap)";
  if (riskProfile === "MODERATE") return "Equity Mutual Fund (Large Cap)";
  return "Balanced Hybrid Fund";
}

export async function persistGoalPlans(plans: GoalPlan[]) {
  for (const plan of plans) {
    await db.goal.update({
      where: { id: plan.goalId },
      data: {
        monthlyAllocationNeeded: plan.monthlyAllocationNeeded,
        progressPercentage: plan.progressPercentage,
      },
    });
  }
}
