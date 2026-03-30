// ────────────────────────────────────────────────────────────────────────────
// Health Score Engine — deterministic 6-component scoring (0–100)
// ────────────────────────────────────────────────────────────────────────────

import { db } from "@/lib/db";
import type { ComputedMetrics } from "./metrics";

interface ScoreBreakdown {
  safety: number;
  debtHealth: number;
  growthReadiness: number;
  protection: number;
  goalReadiness: number;
  behavioral: number;
}

export interface HealthScoreResult {
  score: number;
  breakdown: ScoreBreakdown;
  financialDnaSummary: string;
  behaviorProfileSummary: string;
  blindSpots: { area: string; description: string }[];
}

export async function computeHealthScore(
  userId: string,
  metrics: ComputedMetrics
): Promise<HealthScoreResult> {
  const [profile, assets, goals] = await Promise.all([
    db.userProfile.findUnique({ where: { userId } }),
    db.asset.findMany({ where: { userId } }),
    db.goal.findMany({ where: { userId, status: "ACTIVE" } }),
  ]);

  // ── 1. Safety (25%) — emergency fund months ───────────────────────────
  let safety = 20;
  const efm = metrics.emergencyFundMonths;
  if (efm >= 6) safety = 100;
  else if (efm >= 3) safety = 80;
  else if (efm >= 2) safety = 60;
  else if (efm >= 1) safety = 40;

  // ── 2. Debt Health (20%) — DTI ratio ──────────────────────────────────
  let debtHealth = 100;
  const dti = metrics.debtToIncomeRatio;
  if (dti > 0.5) debtHealth = 20;
  else if (dti > 0.4) debtHealth = 40;
  else if (dti > 0.3) debtHealth = 60;
  else if (dti > 0.2) debtHealth = 80;

  // ── 3. Growth Readiness (20%) — savings rate ──────────────────────────
  let growthReadiness = 20;
  const sr = metrics.savingsRate;
  if (sr > 0.3) growthReadiness = 100;
  else if (sr > 0.2) growthReadiness = 80;
  else if (sr > 0.1) growthReadiness = 60;
  else if (sr > 0.05) growthReadiness = 40;

  // ── 4. Protection (15%) — insurance check ─────────────────────────────
  const hasInsurance = assets.some((a) => a.type === "INSURANCE");
  const protection = hasInsurance ? 60 : 20;

  // ── 5. Goal Readiness (10%) ───────────────────────────────────────────
  let goalReadiness = 20;
  if (goals.length > 0) {
    const funded = goals.filter(
      (g) => g.monthlyAllocationNeeded && g.monthlyAllocationNeeded > 0
    );
    if (funded.length === goals.length) goalReadiness = 80;
    else if (funded.length > 0) goalReadiness = 60;
    else goalReadiness = 40;
  }

  // ── 6. Behavioral (10%) ───────────────────────────────────────────────
  let behavioral = 60;
  if (profile) {
    if (profile.hasProcrastinationTendency) behavioral -= 15;
    if (profile.fearOfLoss) behavioral -= 10;
    if (metrics.savingsConsistency > 0.7) behavioral += 20;
    behavioral = Math.max(10, Math.min(100, behavioral));
  }

  const breakdown: ScoreBreakdown = {
    safety,
    debtHealth,
    growthReadiness,
    protection,
    goalReadiness,
    behavioral,
  };

  const score = Math.round(
    safety * 0.25 +
    debtHealth * 0.2 +
    growthReadiness * 0.2 +
    protection * 0.15 +
    goalReadiness * 0.1 +
    behavioral * 0.1
  );

  // ── Summaries ─────────────────────────────────────────────────────────
  const incomeLabel = metrics.monthlyIncome >= 100000 ? "strong" : metrics.monthlyIncome >= 50000 ? "steady" : "growing";
  const riskLabel = dti > 0.3 ? "constrained" : "moderate";
  const savingsLabel = sr > 0.2 ? "disciplined" : sr > 0.1 ? "moderate" : "needs improvement";

  const financialDnaSummary = `You are a ${incomeLabel} earner with ${riskLabel} risk capacity. Your savings behavior is ${savingsLabel}. ${
    efm < 3 ? "Building your emergency fund should be your top priority." : "Your emergency buffer provides a solid safety net."
  } ${
    hasInsurance ? "You have some insurance coverage in place." : "You currently lack adequate insurance protection."
  } ${
    goals.length > 0 ? `You have ${goals.length} active financial goals.` : "Setting clear financial goals would strengthen your plan."
  }`;

  const behaviorProfileSummary = `${
    profile?.hasProcrastinationTendency ? "You tend to delay financial decisions. " : ""
  }${
    profile?.fearOfLoss ? "You're cautious about potential losses. " : ""
  }Your savings consistency is ${Math.round(metrics.savingsConsistency * 100)}% — ${
    metrics.savingsConsistency > 0.7 ? "strong discipline." : "room for improvement."
  }`;

  const blindSpots: { area: string; description: string }[] = [];
  if (!hasInsurance)
    blindSpots.push({ area: "Insurance", description: "No insurance assets found — family protection gap" });
  if (efm < 3)
    blindSpots.push({ area: "Emergency Fund", description: `Only ${efm.toFixed(1)} months of buffer vs recommended 6` });
  if (sr < 0.1)
    blindSpots.push({ area: "Savings Rate", description: "Below 10% savings rate limits wealth building" });
  if (dti > 0.3)
    blindSpots.push({ area: "Debt Burden", description: `EMI-to-income ratio at ${Math.round(dti * 100)}% is high` });

  return { score, breakdown, financialDnaSummary, behaviorProfileSummary, blindSpots };
}

export async function persistHealthScore(
  userId: string,
  result: HealthScoreResult
) {
  await db.financialProfile.update({
    where: { userId },
    data: {
      healthScore: result.score,
      healthScoreBreakdown: JSON.stringify(result.breakdown),
      financialDnaSummary: result.financialDnaSummary,
      behaviorProfileSummary: result.behaviorProfileSummary,
      blindSpots: JSON.stringify(result.blindSpots),
    },
  });

  await db.healthScoreSnapshot.create({
    data: { userId, score: result.score, breakdown: JSON.stringify(result.breakdown) },
  });
}
