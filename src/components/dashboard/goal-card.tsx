import { Target, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GoalCardProps {
  title: string;
  targetAmount: number;
  currentAmount: number;
  progressPercentage: number;
  monthlyAllocationNeeded: number | null;
  targetDate: Date | null;
  type: string;
}

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `\u20B9${(amount / 1000).toFixed(0)}K`;
  return `\u20B9${amount}`;
}

const goalTypeLabels: Record<string, string> = {
  EMERGENCY_FUND: "Emergency Fund",
  HOME_PURCHASE: "Home Purchase",
  RETIREMENT: "Retirement",
  CHILD_EDUCATION: "Child Education",
  CHILD_MARRIAGE: "Child Marriage",
  TRAVEL: "Travel",
  VEHICLE: "Vehicle",
  WEALTH_CREATION: "Wealth Creation",
  PARENT_CARE: "Parent Care",
  PASSIVE_INCOME: "Passive Income",
  DEBT_FREEDOM: "Debt Freedom",
  TAX_SAVINGS: "Tax Savings",
  OTHER: "Other",
};

export function GoalCard({
  title,
  targetAmount,
  currentAmount,
  progressPercentage,
  monthlyAllocationNeeded,
  targetDate,
  type,
}: GoalCardProps) {
  const progress = Math.min(100, progressPercentage);
  const isNearComplete = progress >= 80;
  const isLow = progress < 30;

  const timeLeft = targetDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(targetDate).getTime() - Date.now()) / (30.44 * 86400000)
        )
      )
    : null;

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {isNearComplete ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : isLow ? (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            ) : (
              <Target className="h-4 w-4 text-blue-500" />
            )}
            <h3 className="font-semibold text-sm">{title}</h3>
          </div>
          <Badge variant="secondary" className="text-xs">
            {goalTypeLabels[type] ?? type}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">
              {formatCurrency(currentAmount)} / {formatCurrency(targetAmount)}
            </span>
          </div>

          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isNearComplete
                  ? "bg-emerald-500"
                  : isLow
                    ? "bg-amber-500"
                    : "bg-blue-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{progress}% complete</span>
            {timeLeft !== null && <span>{timeLeft} months left</span>}
          </div>

          {monthlyAllocationNeeded && monthlyAllocationNeeded > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Need {formatCurrency(monthlyAllocationNeeded)}/month to stay on track
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
