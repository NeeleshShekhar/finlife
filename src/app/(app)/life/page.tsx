import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Users,
  Brain,
  Shield,
  Calendar,
  Briefcase,
  User,
  AlertTriangle,
  Clock,
  TrendingUp,
} from "lucide-react";

function formatCurrency(amount: number): string {
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

function getAge(dob: Date): number {
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 86400000)
  );
}

function getFinancialStage(age: number, savingsRate: number | null): string {
  if (age < 28) return "Early Builder";
  if (age < 35) return savingsRate && savingsRate > 0.2 ? "Growth Phase" : "Stabilizing";
  if (age < 45) return "Wealth Accumulation";
  if (age < 55) return "Pre-Retirement Planning";
  return "Preservation Phase";
}

const occupationLabels: Record<string, string> = {
  SALARIED: "Salaried Professional",
  SELF_EMPLOYED: "Self-Employed",
  BUSINESS: "Business Owner",
  FREELANCE: "Freelancer",
  STUDENT: "Student",
  RETIRED: "Retired",
  OTHER: "Other",
};

const knowledgeLabels: Record<string, string> = {
  NONE: "Beginner",
  BASIC: "Basic",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

const riskLabels: Record<string, string> = {
  CONSERVATIVE: "Conservative",
  MODERATE_CONSERVATIVE: "Moderate Conservative",
  MODERATE: "Moderate",
  MODERATE_AGGRESSIVE: "Moderate Aggressive",
  AGGRESSIVE: "Aggressive",
};

const riskColors: Record<string, string> = {
  CONSERVATIVE: "bg-blue-100 text-blue-800",
  MODERATE_CONSERVATIVE: "bg-cyan-100 text-cyan-800",
  MODERATE: "bg-amber-100 text-amber-800",
  MODERATE_AGGRESSIVE: "bg-orange-100 text-orange-800",
  AGGRESSIVE: "bg-red-100 text-red-800",
};

export default async function LifePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [profile, family, financialProfile, lifeEvents] = await Promise.all([
    db.userProfile.findUnique({ where: { userId: session.userId } }),
    db.familyMember.findMany({ where: { userId: session.userId } }),
    db.financialProfile.findUnique({ where: { userId: session.userId } }),
    db.lifeEvent.findMany({
      where: { userId: session.userId },
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const age = profile?.dateOfBirth ? getAge(profile.dateOfBirth) : null;
  const dependents = family.filter((f) => f.isDependent);
  const financialStage = getFinancialStage(
    age ?? 30,
    financialProfile?.savingsRate
  );

  // Parse risk factors
  let riskFactors: string[] = [];
  if (financialProfile?.riskFactors) {
    try {
      riskFactors = JSON.parse(financialProfile.riskFactors);
    } catch { /* ignore */ }
  }

  // Build life timeline: real events + goal milestones
  const goals = await db.goal.findMany({
    where: { userId: session.userId, status: "ACTIVE" },
    orderBy: { targetDate: "asc" },
  });

  interface TimelineItem {
    date: Date;
    title: string;
    description: string;
    type: "past" | "future";
    icon: string;
  }

  const timeline: TimelineItem[] = [];

  // Add life events
  for (const event of lifeEvents) {
    timeline.push({
      date: event.eventDate,
      title: event.title,
      description: event.description ?? "",
      type: event.eventDate <= new Date() ? "past" : "future",
      icon: event.type === "MARRIAGE" ? "ring" : event.type === "JOB_CHANGE" ? "briefcase" : "calendar",
    });
  }

  // Add future goal milestones
  for (const goal of goals) {
    if (goal.targetDate && goal.targetDate > new Date()) {
      timeline.push({
        date: goal.targetDate,
        title: goal.title,
        description: `Target: ${formatCurrency(goal.targetAmount)}`,
        type: "future",
        icon: "target",
      });
    }
  }

  // Sort by date
  timeline.sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Life</h2>
        <p className="text-muted-foreground mt-1">
          Your financial life context — the foundation of every recommendation.
        </p>
      </div>

      {/* Life Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Life Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Age</p>
              <p className="text-lg font-semibold">{age ?? "—"} years</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Occupation</p>
              <p className="text-lg font-semibold">
                {occupationLabels[profile?.occupationType ?? ""] ?? "—"}
              </p>
              {profile?.occupation && (
                <p className="text-sm text-muted-foreground">{profile.occupation}</p>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Family</p>
              <p className="text-lg font-semibold">
                {family.length > 0
                  ? `${family.length} member${family.length > 1 ? "s" : ""}`
                  : "Single"}
              </p>
              <p className="text-sm text-muted-foreground">
                {dependents.length} dependent{dependents.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Monthly Income</p>
              <p className="text-lg font-semibold">
                {formatCurrency(profile?.monthlyIncome ?? 0)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Marital Status</p>
              <p className="text-lg font-semibold capitalize">
                {(profile?.maritalStatus ?? "—").toLowerCase()}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Financial Stage</p>
              <Badge variant="secondary" className="text-sm font-medium mt-1">
                {financialStage}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Family Responsibilities */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-violet-600" />
              <CardTitle className="text-base">Family Responsibilities</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {family.length > 0 ? (
              family.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{member.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {member.relationship} {member.age ? `\u00B7 ${member.age} yrs` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    {member.isDependent && (
                      <Badge variant="secondary" className="text-xs">
                        Dependent
                      </Badge>
                    )}
                    {member.monthlyObligation && member.monthlyObligation > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatCurrency(member.monthlyObligation)}/mo
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No family members added.</p>
            )}

            {(profile?.monthlyRent || profile?.monthlyHouseholdObligations) && (
              <div className="border-t border-border pt-3 space-y-2">
                {profile.monthlyRent ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Monthly Rent</span>
                    <span className="font-medium">{formatCurrency(profile.monthlyRent)}</span>
                  </div>
                ) : null}
                {profile.monthlyHouseholdObligations ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Household Obligations</span>
                    <span className="font-medium">{formatCurrency(profile.monthlyHouseholdObligations)}</span>
                  </div>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Psychology */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-pink-600" />
              <CardTitle className="text-base">Financial Psychology</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  Confidence
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-3 w-6 rounded-sm ${
                          level <= (profile?.financialConfidence ?? 0)
                            ? "bg-primary"
                            : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium">
                    {profile?.financialConfidence ?? 0}/5
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  Knowledge
                </p>
                <p className="text-sm font-medium mt-1">
                  {knowledgeLabels[profile?.investingKnowledge ?? "NONE"] ?? "Unknown"}
                </p>
              </div>
            </div>

            <div className="border-t border-border pt-3">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                Behavior Traits
              </p>
              <div className="flex flex-wrap gap-2">
                {profile?.hasProcrastinationTendency && (
                  <Badge variant="secondary" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    Procrastination tendency
                  </Badge>
                )}
                {profile?.fearOfLoss && (
                  <Badge variant="secondary" className="text-xs">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Loss aversion
                  </Badge>
                )}
                {profile?.fearOfComplexity && (
                  <Badge variant="secondary" className="text-xs">
                    Complexity aversion
                  </Badge>
                )}
                {profile?.lackOfTime && (
                  <Badge variant="secondary" className="text-xs">
                    Time-constrained
                  </Badge>
                )}
                {profile?.lackOfTrust && (
                  <Badge variant="secondary" className="text-xs">
                    Trust concerns
                  </Badge>
                )}
                {!profile?.hasProcrastinationTendency &&
                  !profile?.fearOfLoss &&
                  !profile?.fearOfComplexity &&
                  !profile?.lackOfTime &&
                  !profile?.lackOfTrust && (
                    <span className="text-sm text-muted-foreground">
                      No notable behavioral blockers detected.
                    </span>
                  )}
              </div>
            </div>

            {financialProfile?.behaviorProfileSummary && (
              <div className="border-t border-border pt-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {financialProfile.behaviorProfileSummary}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Risk Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base">Risk Profile</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex flex-col items-center gap-2 sm:min-w-[160px]">
              <div
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  riskColors[financialProfile?.inferredRiskProfile ?? ""] ?? "bg-gray-100 text-gray-800"
                }`}
              >
                {riskLabels[financialProfile?.inferredRiskProfile ?? ""] ?? "Not assessed"}
              </div>
              {financialProfile?.riskScore && (
                <p className="text-sm text-muted-foreground">
                  Score: {financialProfile.riskScore}/100
                </p>
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                Why this risk level
              </p>
              {riskFactors.length > 0 ? (
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {riskFactors.map((factor, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      <span className="text-sm text-muted-foreground">{factor}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Upload a bank statement to get your risk assessment.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Life Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-base">Life Timeline</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {timeline.length > 0 ? (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-6">
                {timeline.map((item, i) => (
                  <div key={i} className="relative flex gap-4 pl-10">
                    <div
                      className={`absolute left-2.5 h-3 w-3 rounded-full border-2 ${
                        item.type === "past"
                          ? "bg-primary border-primary"
                          : "bg-background border-muted-foreground/40"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{item.title}</p>
                        {item.type === "future" && (
                          <Badge variant="secondary" className="text-xs">
                            Planned
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(item.date).toLocaleDateString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })}
                        {item.description ? ` \u00B7 ${item.description}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No life events recorded yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
