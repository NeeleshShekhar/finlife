import {
  TrendingUp,
  Shield,
  Target,
  Wallet,
  ArrowUpRight,
  Upload,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ScoreRing } from "@/components/dashboard/score-ring";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SpendingBars } from "@/components/dashboard/spending-bars";
import { GoalCard } from "@/components/dashboard/goal-card";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import Link from "next/link";

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [profile, financialProfile, goals, recommendations, documents] =
    await Promise.all([
      db.userProfile.findUnique({ where: { userId: session.userId } }),
      db.financialProfile.findUnique({ where: { userId: session.userId } }),
      db.goal.findMany({
        where: { userId: session.userId, status: "ACTIVE" },
        orderBy: { priority: "asc" },
      }),
      db.recommendation.findMany({
        where: { userId: session.userId, isActive: true },
        orderBy: { priority: "asc" },
        take: 5,
      }),
      db.document.findMany({
        where: { userId: session.userId },
        take: 1,
      }),
    ]);

  const hasData = !!financialProfile?.lastComputedAt;
  const firstName = session.name?.split(" ")[0] ?? "there";

  const greeting = getGreeting();

  // Parse spending categories
  let spendingCategories: { category: string; amount: number; percentage: number }[] = [];
  if (financialProfile?.topSpendingCategories) {
    try {
      spendingCategories = JSON.parse(financialProfile.topSpendingCategories);
    } catch {
      // ignore
    }
  }

  // Parse blind spots
  let blindSpots: { area: string; description: string }[] = [];
  if (financialProfile?.blindSpots) {
    try {
      blindSpots = JSON.parse(financialProfile.blindSpots);
    } catch {
      // ignore
    }
  }

  if (!hasData) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {greeting}, {firstName}
          </h2>
          <p className="text-muted-foreground mt-1">
            Welcome to your financial command center.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="pt-6 text-center py-12">
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">
              Upload your first bank statement
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Upload a CSV bank statement to unlock your personalized financial
              dashboard with health score, spending insights, and smart
              recommendations.
            </p>
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <Upload className="h-4 w-4" />
              Upload Statement
            </Link>
          </CardContent>
        </Card>

        {goals.length > 0 && (
          <div>
            <h3 className="font-semibold mb-4">Your Goals</h3>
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
          </div>
        )}
      </div>
    );
  }

  const fp = financialProfile!;
  const riskLabel = fp.inferredRiskProfile
    ? fp.inferredRiskProfile.replace(/_/g, " ").toLowerCase()
    : "unknown";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {greeting}, {firstName}
        </h2>
        <p className="text-muted-foreground mt-1">
          Here&apos;s your financial snapshot.
        </p>
      </div>

      {/* Score + Summary Cards */}
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <Card className="flex items-center justify-center px-8">
          <CardContent className="pt-6">
            <ScoreRing score={fp.healthScore ?? 0} />
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Monthly Surplus"
            value={formatCurrency(fp.monthlySurplus ?? 0)}
            subtitle={`${Math.round((fp.savingsRate ?? 0) * 100)}% savings rate`}
            icon={TrendingUp}
            iconColor="text-emerald-600"
          />
          <MetricCard
            title="Risk Profile"
            value={riskLabel.charAt(0).toUpperCase() + riskLabel.slice(1)}
            subtitle={`Score: ${fp.riskScore ?? 0}/100`}
            icon={Shield}
            iconColor="text-blue-600"
          />
          <MetricCard
            title="Net Worth"
            value={formatCurrency(fp.netWorth ?? 0)}
            subtitle={`Assets ${formatCurrency(fp.totalAssets ?? 0)} | Debt ${formatCurrency(fp.totalLiabilities ?? 0)}`}
            icon={Wallet}
            iconColor="text-violet-600"
          />
        </div>
      </div>

      {/* Financial DNA + Blind Spots */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Financial DNA</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {fp.financialDnaSummary ?? "Upload a statement to see your financial DNA."}
            </p>
            {fp.behaviorProfileSummary && (
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                {fp.behaviorProfileSummary}
              </p>
            )}
          </CardContent>
        </Card>

        {blindSpots.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Blind Spots</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {blindSpots.map((spot) => (
                <div
                  key={spot.area}
                  className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/50 p-3"
                >
                  <div className="h-2 w-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{spot.area}</p>
                    <p className="text-xs text-muted-foreground">
                      {spot.description}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Spending + Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SpendingBars categories={spendingCategories} />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Top Recommendations</CardTitle>
            <Link
              href="/plan"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.length > 0 ? (
              recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{rec.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {rec.timeframe ?? ""}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {rec.planPeriod === "IMMEDIATE"
                      ? "Do now"
                      : rec.planPeriod === "SHORT_TERM"
                        ? "This quarter"
                        : "This year"}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Recommendations will appear after analysis.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Goals */}
      {goals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Active Goals</h3>
            <Link
              href="/plan"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.slice(0, 3).map((goal) => (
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
        </div>
      )}
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
