import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from "lucide-react";
import { GoalCard } from "@/components/dashboard/goal-card";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import Link from "next/link";

export default async function PlanPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [goals, recommendations, financialProfile] = await Promise.all([
    db.goal.findMany({
      where: { userId: session.userId, status: "ACTIVE" },
      orderBy: { priority: "asc" },
    }),
    db.recommendation.findMany({
      where: { userId: session.userId, isActive: true },
      orderBy: { priority: "asc" },
    }),
    db.financialProfile.findUnique({ where: { userId: session.userId } }),
  ]);

  const hasGoals = goals.length > 0;
  const hasRecs = recommendations.length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Your Plan</h2>
        <p className="text-muted-foreground mt-1">
          Goals, recommendations, and your personalized action plan.
        </p>
      </div>

      {/* Goals Section */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Active Goals</h3>
        {hasGoals ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                title={goal.title}
                targetAmount={goal.targetAmount}
                currentAmount={goal.currentAmount}
                progressPercentage={goal.progressPercentage}
                monthlyAllocationNeeded={goal.monthlyAllocationNeeded}
                targetDate={goal.targetDate}
                type={goal.type}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="pt-6 text-center py-10">
              <Target className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No active goals. Goals from your onboarding will appear here once
                analysis is complete.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Monthly Summary */}
      {financialProfile?.monthlySurplus !== undefined &&
        financialProfile.monthlySurplus !== null && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Allocation Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Available Surplus</p>
                  <p className="text-xl font-bold mt-1">
                    {"\u20B9"}
                    {(financialProfile.monthlySurplus ?? 0).toLocaleString("en-IN")}
                    <span className="text-sm font-normal text-muted-foreground">
                      /month
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Goal Allocation Needed
                  </p>
                  <p className="text-xl font-bold mt-1">
                    {"\u20B9"}
                    {goals
                      .reduce(
                        (sum, g) => sum + (g.monthlyAllocationNeeded ?? 0),
                        0
                      )
                      .toLocaleString("en-IN")}
                    <span className="text-sm font-normal text-muted-foreground">
                      /month
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Goals Funded</p>
                  <p className="text-xl font-bold mt-1">
                    {goals.filter((g) => g.monthlyAllocationNeeded && g.monthlyAllocationNeeded > 0).length}
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      / {goals.length}
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Recommendations */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Recommendations</h3>
        {hasRecs ? (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec.id}
                title={rec.title}
                body={rec.body}
                category={rec.category}
                priority={rec.priority}
                amount={rec.amount}
                timeframe={rec.timeframe}
                planPeriod={rec.planPeriod}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="pt-6 text-center py-10">
              <p className="text-sm text-muted-foreground">
                Upload a bank statement to get personalized recommendations.{" "}
                <Link href="/upload" className="text-primary hover:underline">
                  Upload now
                </Link>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
