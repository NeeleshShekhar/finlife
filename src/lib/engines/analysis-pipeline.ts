// ────────────────────────────────────────────────────────────────────────────
// Analysis Pipeline — orchestrates all engines in sequence
// ────────────────────────────────────────────────────────────────────────────

import { computeMetrics, persistMetrics } from "./metrics";
import { computeHealthScore, persistHealthScore } from "./health-score";
import { computeRiskProfile, persistRiskProfile } from "./risk-inference";
import { computeGoalPlans, persistGoalPlans } from "./goal-planner";
import {
  generateRecommendations,
  persistRecommendations,
} from "./recommendations";

export async function runAnalysisPipeline(userId: string) {
  // 1. Compute base metrics from transactions + profile
  const metrics = await computeMetrics(userId);
  await persistMetrics(userId, metrics);

  // 2. Health score
  const health = await computeHealthScore(userId, metrics);
  await persistHealthScore(userId, health);

  // 3. Risk profile
  const risk = await computeRiskProfile(userId, metrics);
  await persistRiskProfile(userId, risk);

  // 4. Goal plans
  const goalPlans = await computeGoalPlans(userId, metrics, risk);
  await persistGoalPlans(goalPlans);

  // 5. Recommendations (depends on all above)
  const recs = generateRecommendations(metrics, health, risk, goalPlans);
  await persistRecommendations(userId, recs);

  return { metrics, health, risk, goalPlans, recommendations: recs };
}
