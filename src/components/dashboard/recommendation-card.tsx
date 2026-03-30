import { ArrowUpRight, Shield, Wallet, TrendingUp, PiggyBank, Landmark, FileText, Brain } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RecommendationCardProps {
  title: string;
  body: string;
  category: string;
  priority: number;
  amount?: number | null;
  timeframe?: string | null;
  planPeriod: string;
}

const categoryConfig: Record<string, { icon: typeof Shield; color: string; label: string }> = {
  EMERGENCY_FUND: { icon: Shield, color: "text-emerald-600", label: "Safety" },
  INSURANCE: { icon: Shield, color: "text-blue-600", label: "Protection" },
  DEBT_REDUCTION: { icon: Wallet, color: "text-red-600", label: "Debt" },
  FOUNDATIONAL_INVESTMENT: { icon: TrendingUp, color: "text-violet-600", label: "Invest" },
  RETIREMENT: { icon: Landmark, color: "text-amber-600", label: "Retirement" },
  GOAL_INVESTMENT: { icon: TrendingUp, color: "text-indigo-600", label: "Goals" },
  TAX_PLANNING: { icon: PiggyBank, color: "text-teal-600", label: "Tax" },
  BEHAVIORAL: { icon: Brain, color: "text-pink-600", label: "Behavioral" },
  REVIEW: { icon: FileText, color: "text-gray-600", label: "Review" },
  OTHER: { icon: ArrowUpRight, color: "text-gray-600", label: "Other" },
};

const periodLabels: Record<string, string> = {
  IMMEDIATE: "Do now",
  SHORT_TERM: "This quarter",
  MEDIUM_TERM: "This year",
  LONG_TERM: "Long-term",
};

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `\u20B9${(amount / 1000).toFixed(1)}K`;
  return `\u20B9${amount}`;
}

export function RecommendationCard({
  title,
  body,
  category,
  priority,
  amount,
  timeframe,
  planPeriod,
}: RecommendationCardProps) {
  const config = categoryConfig[category] ?? categoryConfig.OTHER;
  const Icon = config.icon;

  return (
    <Card className={priority <= 2 ? "border-l-4 border-l-emerald-500" : ""}>
      <CardContent className="pt-5">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 ${config.color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-sm leading-tight">{title}</h3>
              <Badge variant="secondary" className="text-xs ml-2 shrink-0">
                {periodLabels[planPeriod] ?? planPeriod}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {body}
            </p>
            {(amount || timeframe) && (
              <div className="flex gap-3 text-xs text-muted-foreground">
                {amount && <span>{formatCurrency(amount)}</span>}
                {timeframe && <span>{timeframe}</span>}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
