"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CategorySpend {
  category: string;
  amount: number;
  percentage: number;
}

interface SpendingBarsProps {
  categories: CategorySpend[];
}

const categoryLabels: Record<string, string> = {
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

const categoryColors: Record<string, string> = {
  FOOD: "bg-orange-500",
  TRANSPORT: "bg-blue-500",
  RENT: "bg-violet-500",
  EMI: "bg-red-500",
  INVESTMENT: "bg-emerald-500",
  INSURANCE: "bg-teal-500",
  UTILITIES: "bg-amber-500",
  SHOPPING: "bg-pink-500",
  ENTERTAINMENT: "bg-indigo-500",
  HEALTH: "bg-rose-500",
  EDUCATION: "bg-cyan-500",
  TRAVEL: "bg-sky-500",
  TRANSFER: "bg-gray-400",
  OTHER: "bg-gray-500",
};

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `\u20B9${(amount / 1000).toFixed(1)}K`;
  return `\u20B9${amount}`;
}

export function SpendingBars({ categories }: SpendingBarsProps) {
  if (categories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Spending Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Upload a bank statement to see your spending breakdown.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxPercentage = Math.max(...categories.map((c) => c.percentage));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top Spending Categories</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {categories.map((cat) => (
          <div key={cat.category} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{categoryLabels[cat.category] ?? cat.category}</span>
              <span className="font-medium">
                {formatCurrency(cat.amount)}{" "}
                <span className="text-muted-foreground font-normal">
                  ({cat.percentage}%)
                </span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${categoryColors[cat.category] ?? "bg-gray-500"}`}
                style={{
                  width: `${maxPercentage > 0 ? (cat.percentage / maxPercentage) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
