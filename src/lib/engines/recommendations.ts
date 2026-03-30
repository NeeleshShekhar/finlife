// ────────────────────────────────────────────────────────────────────────────
// Recommendation Engine — rule-based, safety-first sequencing
// ────────────────────────────────────────────────────────────────────────────

import { db } from "@/lib/db";
import type { ComputedMetrics } from "./metrics";
import type { HealthScoreResult } from "./health-score";
import type { RiskResult } from "./risk-inference";
import type { GoalPlan } from "./goal-planner";

interface RecommendationInput {
  category: string;
  priority: number;
  planPeriod: string;
  title: string;
  body: string;
  rationale: string;
  amount?: number;
  timeframe?: string;
  actionType?: string;
}

export function generateRecommendations(
  metrics: ComputedMetrics,
  health: HealthScoreResult,
  risk: RiskResult,
  goalPlans: GoalPlan[]
): RecommendationInput[] {
  const recs: RecommendationInput[] = [];
  let priority = 1;

  // ── Rule 1: Emergency fund gap ──────────────────────────────────────────
  if (metrics.emergencyFundMonths < 6) {
    const monthsShort = 6 - metrics.emergencyFundMonths;
    const amountNeeded = Math.round(monthsShort * metrics.monthlyExpenses);
    recs.push({
      category: "EMERGENCY_FUND",
      priority: priority++,
      planPeriod: "IMMEDIATE",
      title: "Build your emergency fund",
      body: `You have ${metrics.emergencyFundMonths.toFixed(1)} months of expenses saved. Aim for 6 months (${formatCurrency(amountNeeded)} more needed). Park this in a liquid fund or high-yield savings account.`,
      rationale: "Emergency fund is the foundation of financial safety.",
      amount: amountNeeded,
      timeframe: `${Math.ceil(monthsShort * 2)} months`,
      actionType: "OPEN_FD",
    });
  }

  // ── Rule 2: Insurance gap ───────────────────────────────────────────────
  const hasInsurance = health.blindSpots.some((b) => b.area === "Insurance");
  if (hasInsurance) {
    recs.push({
      category: "INSURANCE",
      priority: priority++,
      planPeriod: "IMMEDIATE",
      title: "Get term life insurance",
      body: "No insurance coverage detected. A term plan covering 10-15x your annual income protects your family against the unexpected.",
      rationale: "Insurance is a non-negotiable safety net, especially with dependents.",
      amount: Math.round(metrics.monthlyIncome * 0.03),
      timeframe: "This month",
      actionType: "BUY_INSURANCE",
    });
  }

  // ── Rule 3: High debt burden ────────────────────────────────────────────
  if (metrics.debtToIncomeRatio > 0.4) {
    recs.push({
      category: "DEBT_REDUCTION",
      priority: priority++,
      planPeriod: "IMMEDIATE",
      title: "Reduce your debt burden",
      body: `Your EMI-to-income ratio is ${Math.round(metrics.debtToIncomeRatio * 100)}%. Consider prepaying highest-interest debt first. Target getting below 30%.`,
      rationale: "High debt limits your ability to invest and build wealth.",
      actionType: "PREPAY_LOAN",
    });
  } else if (metrics.debtToIncomeRatio > 0.3) {
    recs.push({
      category: "DEBT_REDUCTION",
      priority: priority++,
      planPeriod: "SHORT_TERM",
      title: "Plan debt prepayment",
      body: `Your EMI-to-income ratio is ${Math.round(metrics.debtToIncomeRatio * 100)}%. Consider making occasional prepayments on your highest-interest loan to free up cash flow.`,
      rationale: "Reducing debt improves your financial flexibility.",
      actionType: "PREPAY_LOAN",
    });
  }

  // ── Rule 4: Low savings rate ────────────────────────────────────────────
  if (metrics.savingsRate < 0.1) {
    recs.push({
      category: "BEHAVIORAL",
      priority: priority++,
      planPeriod: "IMMEDIATE",
      title: "Boost your savings rate",
      body: `You're saving only ${Math.round(metrics.savingsRate * 100)}% of income. Try the 50-30-20 rule: 50% needs, 30% wants, 20% savings. Even a 5% increase makes a big difference over time.`,
      rationale: "A healthy savings rate (20%+) is the engine of wealth creation.",
    });
  }

  // ── Rule 5: Start SIP for goals ─────────────────────────────────────────
  const unfundedGoals = goalPlans.filter(
    (g) => g.monthlyAllocationNeeded > 0 && g.progressPercentage < 50
  );
  if (unfundedGoals.length > 0) {
    const topGoal = unfundedGoals[0];
    recs.push({
      category: "GOAL_INVESTMENT",
      priority: priority++,
      planPeriod: "SHORT_TERM",
      title: `Start SIP for "${topGoal.title}"`,
      body: `You need ${formatCurrency(topGoal.monthlyAllocationNeeded)}/month to reach your ${topGoal.title} goal. A ${topGoal.suggestedBucket} SIP is recommended based on your timeline and risk profile.`,
      rationale: "Systematic investing through SIPs builds discipline and uses rupee-cost averaging.",
      amount: topGoal.monthlyAllocationNeeded,
      timeframe: `${topGoal.monthsRemaining} months`,
      actionType: "START_SIP",
    });
  }

  // ── Rule 6: Retirement planning ─────────────────────────────────────────
  const retirementGoal = goalPlans.find(
    (g) => g.title.toLowerCase().includes("retirement")
  );
  if (!retirementGoal) {
    recs.push({
      category: "RETIREMENT",
      priority: priority++,
      planPeriod: "MEDIUM_TERM",
      title: "Start retirement planning",
      body: "No retirement goal detected. Even starting with a small monthly SIP in an equity fund now can grow significantly over decades thanks to compounding.",
      rationale: "The earlier you start, the less you need to save each month.",
      actionType: "START_SIP",
    });
  }

  // ── Rule 7: Tax planning ────────────────────────────────────────────────
  if (metrics.monthlyIncome >= 50000) {
    recs.push({
      category: "TAX_PLANNING",
      priority: priority++,
      planPeriod: "SHORT_TERM",
      title: "Optimize your tax savings",
      body: "Maximize 80C deductions through ELSS, PPF, or NPS. ELSS gives tax savings with potential market returns and only a 3-year lock-in.",
      rationale: "Tax-efficient investing increases your effective returns.",
      actionType: "START_SIP",
    });
  }

  // ── Rule 8: Review investments ──────────────────────────────────────────
  if (metrics.totalAssets > 0) {
    recs.push({
      category: "REVIEW",
      priority: priority++,
      planPeriod: "MEDIUM_TERM",
      title: "Review and rebalance portfolio",
      body: `You have ${formatCurrency(metrics.totalAssets)} in assets. Review your asset allocation annually to ensure it matches your risk profile (${risk.profile.replace(/_/g, " ").toLowerCase()}).`,
      rationale: "Regular rebalancing keeps your portfolio aligned with your goals.",
      actionType: "REBALANCE",
    });
  }

  return recs;
}

export async function persistRecommendations(
  userId: string,
  recs: RecommendationInput[]
) {
  // Deactivate old recommendations
  await db.recommendation.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false },
  });

  // Create new ones
  for (const rec of recs) {
    await db.recommendation.create({
      data: {
        userId,
        category: rec.category as never,
        priority: rec.priority,
        planPeriod: rec.planPeriod as never,
        title: rec.title,
        body: rec.body,
        rationale: rec.rationale,
        amount: rec.amount,
        timeframe: rec.timeframe,
        actionType: rec.actionType as never,
        isActive: true,
        status: "PENDING",
      },
    });
  }
}

function formatCurrency(amount: number): string {
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}
