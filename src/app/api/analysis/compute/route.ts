import { getSession } from "@/lib/auth";
import { runAnalysisPipeline } from "@/lib/engines/analysis-pipeline";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const result = await runAnalysisPipeline(session.userId);

    return successResponse({
      healthScore: result.health.score,
      riskProfile: result.risk.profile,
      recommendations: result.recommendations.length,
      goalPlans: result.goalPlans.length,
    });
  } catch (error) {
    console.error("Analysis compute error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
