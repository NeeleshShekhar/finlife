import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  TrendingUp,
  Bell,
  Trophy,
  Target,
  Flame,
  AlertTriangle,
  Info,
  AlertCircle,
  Star,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { ScoreRing } from "@/components/dashboard/score-ring";

function formatCurrency(amount: number): string {
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

const severityConfig: Record<string, { icon: typeof Info; color: string; bg: string }> = {
  INFO: { icon: Info, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
  WARNING: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  CRITICAL: { icon: AlertCircle, color: "text-red-600", bg: "bg-red-50 border-red-200" },
};

const badgeLabels: Record<string, { label: string; icon: typeof Star }> = {
  "first-login": { label: "First Login", icon: Star },
  "profile-complete": { label: "Profile Complete", icon: CheckCircle2 },
  "first-upload": { label: "First Upload", icon: Zap },
  "learning-started": { label: "Learner", icon: Target },
  "consistent-saver": { label: "Consistent Saver", icon: TrendingUp },
  "goal-planner": { label: "Goal Planner", icon: Target },
};

export default async function MonitorPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [
    financialProfile,
    healthSnapshots,
    monitoringEvents,
    gamification,
    goals,
  ] = await Promise.all([
    db.financialProfile.findUnique({ where: { userId: session.userId } }),
    db.healthScoreSnapshot.findMany({
      where: { userId: session.userId },
      orderBy: { snapshotAt: "asc" },
    }),
    db.monitoringEvent.findMany({
      where: { userId: session.userId },
      orderBy: { triggeredAt: "desc" },
      take: 10,
    }),
    db.gamificationState.findUnique({ where: { userId: session.userId } }),
    db.goal.findMany({
      where: { userId: session.userId, status: "ACTIVE" },
      orderBy: { priority: "asc" },
    }),
  ]);

  // Parse gamification data
  let badges: string[] = [];
  let activeMissions: string[] = [];
  let completedMissions: string[] = [];
  if (gamification) {
    try { badges = JSON.parse(gamification.badges); } catch { /* ignore */ }
    try { activeMissions = JSON.parse(gamification.activeMissions); } catch { /* ignore */ }
    try { completedMissions = JSON.parse(gamification.completedMissions); } catch { /* ignore */ }
  }

  const currentScore = financialProfile?.healthScore ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Monitor</h2>
        <p className="text-muted-foreground mt-1">
          Track your financial progress, receive alerts, and stay on course.
        </p>
      </div>

      {/* Health Score Trend */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Financial Health Trend</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <ScoreRing score={currentScore} />
            <div className="flex-1 w-full">
              {healthSnapshots.length > 0 ? (
                <div className="space-y-3">
                  {/* Visual trend bars */}
                  <div className="flex items-end gap-2 h-24">
                    {healthSnapshots.map((snap, i) => {
                      const height = Math.max(10, (snap.score / 100) * 96);
                      const isLast = i === healthSnapshots.length - 1;
                      return (
                        <div key={snap.id} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs font-medium">{snap.score}</span>
                          <div
                            className={`w-full rounded-t-md transition-all ${
                              isLast ? "bg-primary" : "bg-primary/30"
                            }`}
                            style={{ height: `${height}px` }}
                          />
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(snap.snapshotAt).toLocaleDateString("en-IN", {
                              month: "short",
                            })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {healthSnapshots.length >= 2 && (
                    <p className="text-sm text-muted-foreground text-center">
                      {(() => {
                        const first = healthSnapshots[0].score;
                        const last = healthSnapshots[healthSnapshots.length - 1].score;
                        const diff = last - first;
                        return diff > 0
                          ? `+${diff} points over ${healthSnapshots.length} months`
                          : `${diff} points over ${healthSnapshots.length} months`;
                      })()}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center">
                  Score history will appear as you track over time.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Goal Progress */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-base">Goal Progress</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.length > 0 ? (
              goals.map((goal) => {
                const pct = Math.min(100, goal.progressPercentage);
                const color =
                  pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-blue-500" : "bg-amber-500";
                return (
                  <div key={goal.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{goal.title}</span>
                      <span className="text-muted-foreground">{Math.round(pct)}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>
                        {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                      </span>
                      {goal.monthlyAllocationNeeded && (
                        <span>{formatCurrency(goal.monthlyAllocationNeeded)}/mo needed</span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No active goals.</p>
            )}
          </CardContent>
        </Card>

        {/* Alerts & Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-base">Alerts & Notifications</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {monitoringEvents.length > 0 ? (
              monitoringEvents.map((event) => {
                const config = severityConfig[event.severity] ?? severityConfig.INFO;
                const Icon = config.icon;
                return (
                  <div
                    key={event.id}
                    className={`flex items-start gap-3 rounded-lg border p-3 ${config.bg}`}
                  >
                    <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${config.color}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {event.body}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {new Date(event.triggeredAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </div>
                    {!event.isRead && (
                      <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1" />
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No alerts yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gamification */}
      {gamification && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-base">Achievements & Streaks</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-3 mb-6">
              {/* Streak */}
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-3">
                  <Flame className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{gamification.currentStreak}</p>
                  <p className="text-xs text-muted-foreground">Day Streak</p>
                </div>
              </div>
              {/* Points */}
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-100 p-3">
                  <Star className="h-6 w-6 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{gamification.totalPoints}</p>
                  <p className="text-xs text-muted-foreground">Total Points</p>
                </div>
              </div>
              {/* Confidence */}
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-3">
                  <TrendingUp className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{gamification.confidenceScore}%</p>
                  <p className="text-xs text-muted-foreground">Confidence Score</p>
                </div>
              </div>
            </div>

            {/* Badges */}
            <div className="border-t border-border pt-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                Badges Earned
              </p>
              <div className="flex flex-wrap gap-2">
                {badges.map((badge) => {
                  const config = badgeLabels[badge];
                  const Icon = config?.icon ?? Star;
                  return (
                    <div
                      key={badge}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium"
                    >
                      <Icon className="h-3 w-3" />
                      {config?.label ?? badge}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Missions */}
            {(activeMissions.length > 0 || completedMissions.length > 0) && (
              <div className="border-t border-border pt-4 mt-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                  Missions
                </p>
                <div className="space-y-2">
                  {activeMissions.map((mission) => (
                    <div
                      key={mission}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div className="h-5 w-5 rounded-full border-2 border-primary flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-primary/30" />
                      </div>
                      <span>{mission}</span>
                      <Badge variant="secondary" className="text-xs ml-auto">
                        Active
                      </Badge>
                    </div>
                  ))}
                  {completedMissions.map((mission) => (
                    <div
                      key={mission}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <span className="line-through">{mission}</span>
                      <Badge
                        variant="secondary"
                        className="text-xs ml-auto bg-emerald-100 text-emerald-700"
                      >
                        Done
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Milestone */}
            <div className="border-t border-border pt-4 mt-4">
              <div className="flex items-center gap-3 rounded-lg bg-primary/5 border border-primary/20 p-4">
                <Target className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-medium">Next Milestone</p>
                  <p className="text-xs text-muted-foreground">
                    Reach a health score of 70 to unlock the &quot;Financial Stability&quot; badge.
                    You need {Math.max(0, 70 - currentScore)} more points.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
