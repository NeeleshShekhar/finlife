import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Clock,
  BookOpen,
  CheckCircle2,
  Play,
  Lock,
  ChevronRight,
  Lightbulb,
} from "lucide-react";

const difficultyColors: Record<string, string> = {
  BEGINNER: "bg-emerald-100 text-emerald-800",
  INTERMEDIATE: "bg-amber-100 text-amber-800",
  ADVANCED: "bg-red-100 text-red-800",
};

const categoryIcons: Record<string, string> = {
  BUDGETING: "Foundations",
  INSURANCE: "Protection",
  INVESTING: "Growth",
  TAX: "Optimization",
};

// Learning path stages
const learningPath = [
  {
    stage: "Foundation",
    description: "Budgeting, emergency funds, cash flow",
    categories: ["BUDGETING"],
    color: "bg-emerald-500",
  },
  {
    stage: "Protection",
    description: "Insurance, family coverage, risk mitigation",
    categories: ["INSURANCE"],
    color: "bg-blue-500",
  },
  {
    stage: "Growth",
    description: "SIPs, mutual funds, equity investing",
    categories: ["INVESTING"],
    color: "bg-violet-500",
  },
  {
    stage: "Optimization",
    description: "Tax planning, portfolio rebalancing",
    categories: ["TAX"],
    color: "bg-amber-500",
  },
];

export default async function LearnPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [modules, progressRecords, profile, financialProfile] =
    await Promise.all([
      db.learningModule.findMany({ orderBy: { createdAt: "asc" } }),
      db.learningProgress.findMany({ where: { userId: session.userId } }),
      db.userProfile.findUnique({ where: { userId: session.userId } }),
      db.financialProfile.findUnique({ where: { userId: session.userId } }),
    ]);

  // Map progress by moduleId
  const progressMap = new Map(
    progressRecords.map((p) => [p.moduleId, p])
  );

  // Compute stats
  const completedCount = progressRecords.filter(
    (p) => p.status === "COMPLETED"
  ).length;
  const inProgressCount = progressRecords.filter(
    (p) => p.status === "IN_PROGRESS"
  ).length;
  const totalMinutes = modules.reduce((s, m) => s + m.estimatedMinutes, 0);
  const completedMinutes = modules
    .filter((m) => progressMap.get(m.id)?.status === "COMPLETED")
    .reduce((s, m) => s + m.estimatedMinutes, 0);

  // Determine focus areas based on profile
  const focusAreas: { topic: string; reason: string }[] = [];
  const efm = financialProfile?.emergencyFundMonths ?? 0;
  if (efm < 6) {
    focusAreas.push({
      topic: "Emergency fund basics",
      reason: "Your emergency buffer is below 6 months",
    });
  }
  if (profile?.investingKnowledge === "NONE" || profile?.investingKnowledge === "BASIC") {
    focusAreas.push({
      topic: "SIP discipline & investing",
      reason: "Building investing knowledge will boost your confidence",
    });
  }

  // Parse blind spots for insurance gap
  let blindSpots: { area: string }[] = [];
  if (financialProfile?.blindSpots) {
    try {
      blindSpots = JSON.parse(financialProfile.blindSpots);
    } catch { /* ignore */ }
  }
  if (blindSpots.some((b) => b.area === "Insurance")) {
    focusAreas.push({
      topic: "Insurance fundamentals",
      reason: "No adequate insurance coverage detected",
    });
  }

  focusAreas.push({
    topic: "Goal-based investing",
    reason: "Align investments with your financial goals",
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Learn</h2>
        <p className="text-muted-foreground mt-1">
          Personalized financial education tied to your goals and knowledge level.
        </p>
      </div>

      {/* Progress Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-100 p-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2">
                <Play className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{inProgressCount}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-100 p-2">
                <Clock className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {completedMinutes}
                  <span className="text-sm font-normal text-muted-foreground">
                    /{totalMinutes} min
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">Learning Time</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confidence Builder */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-base">Based on your profile, focus on:</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {focusAreas.map((area) => (
              <div
                key={area.topic}
                className="flex items-start gap-3 rounded-lg border border-border p-3"
              >
                <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">{area.topic}</p>
                  <p className="text-xs text-muted-foreground">{area.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommended Learning Modules */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Recommended Learning</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {modules.map((mod) => {
            const progress = progressMap.get(mod.id);
            const status = progress?.status ?? "NOT_STARTED";
            const pct = progress?.progressPercentage ?? 0;

            return (
              <Card
                key={mod.id}
                className={
                  status === "COMPLETED" ? "border-emerald-200 bg-emerald-50/30" : ""
                }
              >
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      <h4 className="font-semibold text-sm leading-tight">
                        {mod.title}
                      </h4>
                    </div>
                    {status === "COMPLETED" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : status === "IN_PROGRESS" ? (
                      <Play className="h-4 w-4 text-blue-500 shrink-0" />
                    ) : null}
                  </div>

                  {mod.description && (
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {mod.description}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mb-3">
                    <Badge
                      className={`text-xs ${difficultyColors[mod.difficulty] ?? "bg-gray-100 text-gray-800"}`}
                    >
                      {mod.difficulty}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {mod.estimatedMinutes} min
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {categoryIcons[mod.category] ?? mod.category}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        status === "COMPLETED"
                          ? "bg-emerald-500"
                          : status === "IN_PROGRESS"
                            ? "bg-blue-500"
                            : "bg-transparent"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {status === "COMPLETED"
                      ? "Completed"
                      : status === "IN_PROGRESS"
                        ? `${pct}% complete`
                        : "Not started"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Learning Path */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Learning Path</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            {learningPath.map((step, i) => {
              const stageModules = modules.filter((m) =>
                step.categories.includes(m.category)
              );
              const stageCompleted = stageModules.filter(
                (m) => progressMap.get(m.id)?.status === "COMPLETED"
              ).length;
              const isActive = stageModules.some(
                (m) =>
                  progressMap.get(m.id)?.status === "IN_PROGRESS" ||
                  progressMap.get(m.id)?.status === "COMPLETED"
              );
              const isComplete =
                stageModules.length > 0 &&
                stageCompleted === stageModules.length;

              return (
                <div key={step.stage} className="flex items-center gap-3 flex-1">
                  <div
                    className={`flex flex-col items-center gap-1 rounded-xl border p-4 flex-1 ${
                      isComplete
                        ? "border-emerald-300 bg-emerald-50"
                        : isActive
                          ? "border-primary/30 bg-primary/5"
                          : "border-border"
                    }`}
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        isComplete
                          ? "bg-emerald-500"
                          : isActive
                            ? step.color
                            : "bg-muted-foreground/30"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        i + 1
                      )}
                    </div>
                    <p className="text-sm font-semibold mt-1">{step.stage}</p>
                    <p className="text-xs text-muted-foreground text-center">
                      {step.description}
                    </p>
                  </div>
                  {i < learningPath.length - 1 && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
