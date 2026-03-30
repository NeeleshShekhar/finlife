// ────────────────────────────────────────────────────────────────────────────
// Financial Metrics Engine — deterministic computation from transactions + profile
// ────────────────────────────────────────────────────────────────────────────

import { db } from "@/lib/db";

interface CategorySpend {
  category: string;
  amount: number;
  percentage: number;
}

export interface ComputedMetrics {
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySurplus: number;
  savingsRate: number;
  debtToIncomeRatio: number;
  emergencyFundMonths: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  topSpendingCategories: CategorySpend[];
  spendingTrend: "STABLE" | "INCREASING" | "DECREASING" | "VOLATILE";
  savingsConsistency: number;
}

export async function computeMetrics(userId: string): Promise<ComputedMetrics> {
  const [profile, assets, liabilities, transactions] = await Promise.all([
    db.userProfile.findUnique({ where: { userId } }),
    db.asset.findMany({ where: { userId } }),
    db.liability.findMany({ where: { userId } }),
    db.transaction.findMany({ where: { userId }, orderBy: { date: "desc" } }),
  ]);

  // ── Income ─────────────────────────────────────────────────────────────
  const incomeCategories = ["SALARY", "FREELANCE_INCOME", "INVESTMENT_RETURN"];
  const incomeTxns = transactions.filter(
    (t) => t.type === "CREDIT" && incomeCategories.includes(t.category)
  );

  // Group by month and average
  const incomeByMonth = groupByMonth(incomeTxns);
  const months = Object.keys(incomeByMonth);
  const recentMonths = months.slice(0, 3);
  const avgIncome =
    recentMonths.length > 0
      ? recentMonths.reduce((s, m) => s + incomeByMonth[m], 0) / recentMonths.length
      : profile?.monthlyIncome ?? 0;

  // ── Expenses ───────────────────────────────────────────────────────────
  const expenseTxns = transactions.filter((t) => t.type === "DEBIT");
  const expenseByMonth = groupByMonth(expenseTxns);
  const expMonths = Object.keys(expenseByMonth);
  const recentExpMonths = expMonths.slice(0, 3);
  const avgExpenses =
    recentExpMonths.length > 0
      ? recentExpMonths.reduce((s, m) => s + expenseByMonth[m], 0) / recentExpMonths.length
      : 0;

  // ── Surplus / Savings Rate ─────────────────────────────────────────────
  const surplus = avgIncome - avgExpenses;
  const savingsRate = avgIncome > 0 ? surplus / avgIncome : 0;

  // ── Assets / Liabilities / Net Worth ───────────────────────────────────
  const totalAssets = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + l.outstandingAmount, 0);
  const netWorth = totalAssets - totalLiabilities;

  // ── Debt-to-Income ─────────────────────────────────────────────────────
  const totalEmi = liabilities.reduce((s, l) => s + l.emiAmount, 0);
  const dti = avgIncome > 0 ? totalEmi / avgIncome : 0;

  // ── Emergency Fund Months ──────────────────────────────────────────────
  const savingsAssets = assets.filter((a) =>
    ["SAVINGS_ACCOUNT", "FIXED_DEPOSIT"].includes(a.type)
  );
  const liquidSavings = savingsAssets.reduce((s, a) => s + a.currentValue, 0);
  const emergencyMonths = avgExpenses > 0 ? liquidSavings / avgExpenses : 0;

  // ── Top spending categories ────────────────────────────────────────────
  const catMap: Record<string, number> = {};
  for (const t of expenseTxns) {
    catMap[t.category] = (catMap[t.category] ?? 0) + t.amount;
  }
  const totalSpend = Object.values(catMap).reduce((a, b) => a + b, 0);
  const topCategories: CategorySpend[] = Object.entries(catMap)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount / Math.max(recentExpMonths.length, 1)),
      percentage: totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  // ── Spending trend ─────────────────────────────────────────────────────
  const monthlyTotals = expMonths.slice(0, 3).map((m) => expenseByMonth[m]);
  let spendingTrend: ComputedMetrics["spendingTrend"] = "STABLE";
  if (monthlyTotals.length >= 2) {
    const [recent, prev] = monthlyTotals;
    const change = (recent - prev) / prev;
    if (change > 0.1) spendingTrend = "INCREASING";
    else if (change < -0.1) spendingTrend = "DECREASING";
  }

  // ── Savings consistency ────────────────────────────────────────────────
  const allMonthKeys = Object.keys(incomeByMonth);
  let positiveMonths = 0;
  for (const m of allMonthKeys) {
    const inc = incomeByMonth[m] ?? 0;
    const exp = expenseByMonth[m] ?? 0;
    if (inc > exp) positiveMonths++;
  }
  const savingsConsistency =
    allMonthKeys.length > 0 ? positiveMonths / allMonthKeys.length : 0;

  const metrics: ComputedMetrics = {
    monthlyIncome: Math.round(avgIncome),
    monthlyExpenses: Math.round(avgExpenses),
    monthlySurplus: Math.round(surplus),
    savingsRate: Math.round(savingsRate * 100) / 100,
    debtToIncomeRatio: Math.round(dti * 100) / 100,
    emergencyFundMonths: Math.round(emergencyMonths * 10) / 10,
    totalAssets,
    totalLiabilities,
    netWorth,
    topSpendingCategories: topCategories,
    spendingTrend,
    savingsConsistency: Math.round(savingsConsistency * 100) / 100,
  };

  return metrics;
}

export async function persistMetrics(userId: string, m: ComputedMetrics) {
  await db.financialProfile.upsert({
    where: { userId },
    create: {
      userId,
      monthlyIncome: m.monthlyIncome,
      monthlyExpenses: m.monthlyExpenses,
      monthlySurplus: m.monthlySurplus,
      savingsRate: m.savingsRate,
      debtToIncomeRatio: m.debtToIncomeRatio,
      emergencyFundMonths: m.emergencyFundMonths,
      totalAssets: m.totalAssets,
      totalLiabilities: m.totalLiabilities,
      netWorth: m.netWorth,
      topSpendingCategories: JSON.stringify(m.topSpendingCategories),
      spendingTrend: m.spendingTrend,
      savingsConsistency: m.savingsConsistency,
      lastComputedAt: new Date(),
    },
    update: {
      monthlyIncome: m.monthlyIncome,
      monthlyExpenses: m.monthlyExpenses,
      monthlySurplus: m.monthlySurplus,
      savingsRate: m.savingsRate,
      debtToIncomeRatio: m.debtToIncomeRatio,
      emergencyFundMonths: m.emergencyFundMonths,
      totalAssets: m.totalAssets,
      totalLiabilities: m.totalLiabilities,
      netWorth: m.netWorth,
      topSpendingCategories: JSON.stringify(m.topSpendingCategories),
      spendingTrend: m.spendingTrend,
      savingsConsistency: m.savingsConsistency,
      lastComputedAt: new Date(),
    },
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function groupByMonth(
  txns: { date: Date; amount: number }[]
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const t of txns) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    map[key] = (map[key] ?? 0) + t.amount;
  }
  // Sort descending by month key
  return Object.fromEntries(
    Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]))
  );
}
