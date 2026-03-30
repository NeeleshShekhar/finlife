import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpendingBars } from "@/components/dashboard/spending-bars";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  IndianRupee,
} from "lucide-react";
import Link from "next/link";

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

const categoryLabels: Record<string, string> = {
  SALARY: "Salary",
  FREELANCE_INCOME: "Freelance",
  INVESTMENT_RETURN: "Investment Return",
  FOOD: "Food & Dining",
  TRANSPORT: "Transport",
  RENT: "Rent",
  EMI: "Loan EMI",
  INVESTMENT: "Investments",
  INSURANCE: "Insurance",
  UTILITIES: "Utilities",
  SHOPPING: "Shopping",
  ENTERTAINMENT: "Entertainment",
  HEALTH: "Healthcare",
  EDUCATION: "Education",
  TRAVEL: "Travel",
  TRANSFER: "Transfers",
  OTHER: "Other",
};

export default async function MoneyPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [financialProfile, transactions] = await Promise.all([
    db.financialProfile.findUnique({ where: { userId: session.userId } }),
    db.transaction.findMany({
      where: { userId: session.userId },
      orderBy: { date: "desc" },
      take: 50,
    }),
  ]);

  const hasData = !!financialProfile?.lastComputedAt;

  let spendingCategories: { category: string; amount: number; percentage: number }[] = [];
  if (financialProfile?.topSpendingCategories) {
    try {
      spendingCategories = JSON.parse(financialProfile.topSpendingCategories);
    } catch {
      // ignore
    }
  }

  const trendIcon =
    financialProfile?.spendingTrend === "INCREASING" ? (
      <TrendingUp className="h-4 w-4 text-red-500" />
    ) : financialProfile?.spendingTrend === "DECREASING" ? (
      <TrendingDown className="h-4 w-4 text-emerald-500" />
    ) : (
      <Minus className="h-4 w-4 text-gray-400" />
    );

  if (!hasData) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Money</h2>
          <p className="text-muted-foreground mt-1">
            Your spending breakdown and transaction history.
          </p>
        </div>
        <Card className="border-dashed">
          <CardContent className="pt-6 text-center py-12">
            <IndianRupee className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No transaction data yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Upload a bank statement to see your spending breakdown, trends, and
              recent transactions.
            </p>
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Upload Statement
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fp = financialProfile!;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Money</h2>
        <p className="text-muted-foreground mt-1">
          Your spending breakdown and transaction history.
        </p>
      </div>

      {/* Summary Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Monthly Income</p>
            <p className="text-2xl font-bold mt-1">
              {formatCurrency(fp.monthlyIncome ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Monthly Expenses</p>
            <p className="text-2xl font-bold mt-1">
              {formatCurrency(fp.monthlyExpenses ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Spending Trend</p>
              {trendIcon}
            </div>
            <p className="text-2xl font-bold mt-1 capitalize">
              {fp.spendingTrend?.toLowerCase() ?? "unknown"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Spending Breakdown */}
      <SpendingBars categories={spendingCategories} />

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
            <div className="space-y-2">
              {transactions.slice(0, 25).map((txn) => (
                <div
                  key={txn.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {txn.merchantName ?? txn.description}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {new Date(txn.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {categoryLabels[txn.category] ?? txn.category}
                      </Badge>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-medium ml-4 ${
                      txn.type === "CREDIT"
                        ? "text-emerald-600"
                        : "text-foreground"
                    }`}
                  >
                    {txn.type === "CREDIT" ? "+" : "-"}
                    {formatCurrency(txn.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No transactions found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
