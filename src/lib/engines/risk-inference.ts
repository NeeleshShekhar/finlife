// ────────────────────────────────────────────────────────────────────────────
// Risk Inference Engine — multi-factor deterministic profiling
// ────────────────────────────────────────────────────────────────────────────

import { db } from "@/lib/db";
import type { ComputedMetrics } from "./metrics";

type RiskProfile =
  | "CONSERVATIVE"
  | "MODERATE_CONSERVATIVE"
  | "MODERATE"
  | "MODERATE_AGGRESSIVE"
  | "AGGRESSIVE";

export interface RiskResult {
  profile: RiskProfile;
  score: number; // 0–100
  factors: string[];
}

export async function computeRiskProfile(
  userId: string,
  metrics: ComputedMetrics
): Promise<RiskResult> {
  const [profile, familyMembers, goals] = await Promise.all([
    db.userProfile.findUnique({ where: { userId } }),
    db.familyMember.findMany({ where: { userId } }),
    db.goal.findMany({ where: { userId, status: "ACTIVE" } }),
  ]);

  const factors: string[] = [];
  const scores: number[] = [];

  // ── 1. Income stability (occupation type) ─────────────────────────────
  const occType = profile?.occupationType;
  let incomeScore = 3;
  if (occType === "SALARIED") { incomeScore = 5; factors.push("Stable salaried income"); }
  else if (occType === "BUSINESS") { incomeScore = 3; factors.push("Business income — moderate variability"); }
  else if (occType === "FREELANCE" || occType === "SELF_EMPLOYED") { incomeScore = 2; factors.push("Freelance/self-employed — variable income"); }
  else { incomeScore = 2; factors.push("Income stability uncertain"); }
  scores.push(incomeScore);

  // ── 2. Surplus capacity ───────────────────────────────────────────────
  const sr = metrics.savingsRate;
  let surplusScore = 1;
  if (sr > 0.3) { surplusScore = 5; factors.push("Strong surplus (>30%)"); }
  else if (sr > 0.2) { surplusScore = 4; factors.push("Good surplus (20-30%)"); }
  else if (sr > 0.1) { surplusScore = 3; factors.push("Moderate surplus (10-20%)"); }
  else { surplusScore = 1; factors.push("Low surplus limits risk-taking"); }
  scores.push(surplusScore);

  // ── 3. Liability burden ───────────────────────────────────────────────
  const dti = metrics.debtToIncomeRatio;
  let debtScore = 5;
  if (dti > 0.5) { debtScore = 1; factors.push("Very high debt burden"); }
  else if (dti > 0.3) { debtScore = 2; factors.push("Moderate debt burden"); }
  else if (dti > 0.1) { debtScore = 4; factors.push("Manageable debt"); }
  else { debtScore = 5; factors.push("Low or no debt"); }
  scores.push(debtScore);

  // ── 4. Dependent load ─────────────────────────────────────────────────
  const dependents = familyMembers.filter((f) => f.isDependent).length;
  let depScore = 5;
  if (dependents >= 3) { depScore = 1; factors.push(`${dependents} dependents — high obligation`); }
  else if (dependents >= 2) { depScore = 2; factors.push(`${dependents} dependents — moderate obligation`); }
  else if (dependents >= 1) { depScore = 3; factors.push(`${dependents} dependent`); }
  else { factors.push("No dependents"); }
  scores.push(depScore);

  // ── 5. Emergency buffer ───────────────────────────────────────────────
  const efm = metrics.emergencyFundMonths;
  let bufferScore = 1;
  if (efm >= 6) { bufferScore = 5; factors.push("Strong emergency buffer (6+ months)"); }
  else if (efm >= 3) { bufferScore = 3; factors.push("Partial emergency buffer"); }
  else { bufferScore = 1; factors.push("Insufficient emergency buffer"); }
  scores.push(bufferScore);

  // ── 6. Age / time horizon ─────────────────────────────────────────────
  let ageScore = 3;
  if (profile?.dateOfBirth) {
    const age = Math.floor(
      (Date.now() - new Date(profile.dateOfBirth).getTime()) / (365.25 * 86400000)
    );
    if (age < 30) { ageScore = 5; factors.push("Young — long investment horizon"); }
    else if (age < 40) { ageScore = 4; factors.push("Mid-career — good horizon"); }
    else if (age < 50) { ageScore = 3; factors.push("Approaching mid-life — moderate horizon"); }
    else { ageScore = 2; factors.push("Shorter investment horizon"); }
  }
  scores.push(ageScore);

  // ── 7. Knowledge + confidence ─────────────────────────────────────────
  const knowledge = profile?.investingKnowledge;
  const confidence = profile?.financialConfidence ?? 3;
  const knowledgeMap: Record<string, number> = { NONE: 1, BASIC: 2, INTERMEDIATE: 4, ADVANCED: 5 };
  const kScore = knowledgeMap[knowledge ?? "NONE"] ?? 1;
  const combined = Math.round((kScore + Math.min(confidence, 5)) / 2);
  if (combined >= 4) factors.push("Good financial knowledge & confidence");
  else if (combined <= 2) factors.push("Low financial knowledge limits aggressive allocation");
  scores.push(combined);

  // ── Aggregate ─────────────────────────────────────────────────────────
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const riskScore = Math.round(avg * 20); // 0–100

  let riskProfile: RiskProfile;
  if (avg <= 1.8) riskProfile = "CONSERVATIVE";
  else if (avg <= 2.4) riskProfile = "MODERATE_CONSERVATIVE";
  else if (avg <= 3.2) riskProfile = "MODERATE";
  else if (avg <= 4.0) riskProfile = "MODERATE_AGGRESSIVE";
  else riskProfile = "AGGRESSIVE";

  return { profile: riskProfile, score: riskScore, factors };
}

export async function persistRiskProfile(userId: string, result: RiskResult) {
  await db.financialProfile.update({
    where: { userId },
    data: {
      inferredRiskProfile: result.profile,
      riskScore: result.score,
      riskFactors: JSON.stringify(result.factors),
    },
  });
}
