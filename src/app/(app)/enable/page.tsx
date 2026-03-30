import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  Shield,
  TrendingUp,
  PiggyBank,
  Wallet,
  ArrowRight,
  ExternalLink,
  Building2,
} from "lucide-react";

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

const actionIcons: Record<string, typeof Shield> = {
  EMERGENCY_FUND: PiggyBank,
  INSURANCE: Shield,
  DEBT_REDUCTION: Wallet,
  GOAL_INVESTMENT: TrendingUp,
  TAX_PLANNING: PiggyBank,
  RETIREMENT: TrendingUp,
  BEHAVIORAL: Wallet,
  REVIEW: TrendingUp,
  FOUNDATIONAL_INVESTMENT: TrendingUp,
  OTHER: Zap,
};

const actionColors: Record<string, string> = {
  EMERGENCY_FUND: "bg-emerald-100 text-emerald-600",
  INSURANCE: "bg-blue-100 text-blue-600",
  DEBT_REDUCTION: "bg-red-100 text-red-600",
  GOAL_INVESTMENT: "bg-violet-100 text-violet-600",
  TAX_PLANNING: "bg-teal-100 text-teal-600",
  RETIREMENT: "bg-amber-100 text-amber-600",
  BEHAVIORAL: "bg-pink-100 text-pink-600",
  REVIEW: "bg-gray-100 text-gray-600",
  FOUNDATIONAL_INVESTMENT: "bg-indigo-100 text-indigo-600",
  OTHER: "bg-gray-100 text-gray-600",
};

const ctaLabels: Record<string, string> = {
  START_SIP: "Start SIP",
  BUY_INSURANCE: "Compare Plans",
  PREPAY_LOAN: "Plan Prepayment",
  OPEN_FD: "Open FD",
  OPEN_RD: "Start RD",
  REBALANCE: "Review Portfolio",
  CONSULT: "Book Session",
  REVIEW: "Review Now",
  OTHER: "Take Action",
};

// Mock partner integrations
const partners = [
  {
    name: "Groww",
    type: "Investment Platform",
    description: "Mutual funds, stocks, FDs",
    color: "bg-emerald-50 border-emerald-200",
    iconBg: "bg-emerald-500",
  },
  {
    name: "Zerodha",
    type: "Brokerage",
    description: "Stocks, mutual funds, bonds",
    color: "bg-blue-50 border-blue-200",
    iconBg: "bg-blue-500",
  },
  {
    name: "PolicyBazaar",
    type: "Insurance Marketplace",
    description: "Term, health, motor insurance",
    color: "bg-violet-50 border-violet-200",
    iconBg: "bg-violet-500",
  },
  {
    name: "ET Money",
    type: "Financial Planning",
    description: "SIPs, NPS, tax saving",
    color: "bg-amber-50 border-amber-200",
    iconBg: "bg-amber-500",
  },
];

export default async function EnablePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [recommendations, financialProfile] = await Promise.all([
    db.recommendation.findMany({
      where: { userId: session.userId, isActive: true },
      orderBy: { priority: "asc" },
    }),
    db.financialProfile.findUnique({ where: { userId: session.userId } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Enable</h2>
        <p className="text-muted-foreground mt-1">
          Turn insights into action. Your personalized execution center.
        </p>
      </div>

      {/* Action Center */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Action Center</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {recommendations.length > 0 ? (
            recommendations.map((rec) => {
              const Icon = actionIcons[rec.category] ?? Zap;
              const iconClass = actionColors[rec.category] ?? "bg-gray-100 text-gray-600";
              const cta = ctaLabels[rec.actionType ?? "OTHER"] ?? "Take Action";

              return (
                <Card key={rec.id}>
                  <CardContent className="pt-5">
                    <div className="flex items-start gap-3">
                      <div className={`rounded-lg p-2 ${iconClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm">{rec.title}</h4>
                          <Badge variant="secondary" className="text-xs shrink-0">
                            #{rec.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {rec.rationale}
                        </p>

                        {rec.amount && (
                          <div className="mt-2 px-3 py-1.5 bg-muted rounded-md inline-block">
                            <span className="text-sm font-semibold">
                              {formatCurrency(rec.amount)}
                            </span>
                            {rec.timeframe && (
                              <span className="text-xs text-muted-foreground ml-1">
                                / {rec.timeframe}
                              </span>
                            )}
                          </div>
                        )}

                        <button
                          className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                        >
                          {cta}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="sm:col-span-2 border-dashed">
              <CardContent className="pt-6 text-center py-10">
                <Zap className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  Upload a bank statement to get personalized action items.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      {financialProfile && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Execution Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Available Surplus</p>
                <p className="text-lg font-bold mt-0.5">
                  {formatCurrency(financialProfile.monthlySurplus ?? 0)}
                  <span className="text-xs font-normal text-muted-foreground">
                    /mo
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Actions Pending</p>
                <p className="text-lg font-bold mt-0.5">
                  {recommendations.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Top Priority</p>
                <p className="text-sm font-medium mt-0.5 truncate">
                  {recommendations[0]?.title ?? "None"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Monthly Ask</p>
                <p className="text-lg font-bold mt-0.5">
                  {formatCurrency(
                    recommendations.reduce((s, r) => s + (r.amount ?? 0), 0)
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Partner Integrations */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Partner Integrations</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {partners.map((partner) => (
            <Card key={partner.name} className={`${partner.color}`}>
              <CardContent className="pt-5">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`h-10 w-10 rounded-xl ${partner.iconBg} flex items-center justify-center`}
                  >
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{partner.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {partner.type}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  {partner.description}
                </p>
                <button className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <ExternalLink className="h-3 w-3" />
                  Connect Account
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3 text-center">
          Partner integrations are coming soon. Connect your accounts to execute recommendations directly.
        </p>
      </div>
    </div>
  );
}
