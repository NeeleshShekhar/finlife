import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.companionMessage.deleteMany();
  await prisma.learningProgress.deleteMany();
  await prisma.learningModule.deleteMany();
  await prisma.healthScoreSnapshot.deleteMany();
  await prisma.lifeEvent.deleteMany();
  await prisma.monitoringEvent.deleteMany();
  await prisma.gamificationState.deleteMany();
  await prisma.action.deleteMany();
  await prisma.recurringCommitment.deleteMany();
  await prisma.recommendation.deleteMany();
  await prisma.financialProfile.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.document.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.liability.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.familyMember.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();

  // ── Demo User ──────────────────────────────────────────────────────────────

  const user = await prisma.user.create({
    data: {
      id: "demo-user-001",
      email: "rahul@example.com",
      name: "Rahul Sharma",
      passwordHash: "$placeholder",
      onboardingCompleted: true,
      onboardingStep: 5,
    },
  });

  // ── User Profile ───────────────────────────────────────────────────────────

  await prisma.userProfile.create({
    data: {
      userId: user.id,
      dateOfBirth: new Date("1995-06-15"),
      city: "Bangalore",
      occupation: "Software Engineer",
      occupationType: "SALARIED",
      monthlyIncome: 95000,
      maritalStatus: "MARRIED",
      financialConfidence: 3,
      investingKnowledge: "BASIC",
      selfDeclaredRisk: "MODERATE",
      hasProcrastinationTendency: true,
      fearOfLoss: true,
      fearOfComplexity: false,
    },
  });

  // ── Family Members ─────────────────────────────────────────────────────────

  await prisma.familyMember.createMany({
    data: [
      {
        userId: user.id,
        type: "SPOUSE",
        name: "Priya Sharma",
        age: 28,
        isDependent: false,
        monthlyObligation: 0,
        notes: "Working — earns independently",
      },
      {
        userId: user.id,
        type: "PARENT",
        name: "Suresh Sharma",
        age: 62,
        isDependent: true,
        monthlyObligation: 10000,
        notes: "Father — retired, partial dependent",
      },
      {
        userId: user.id,
        type: "PARENT",
        name: "Meena Sharma",
        age: 58,
        isDependent: true,
        monthlyObligation: 0,
      },
    ],
  });

  // ── Assets ─────────────────────────────────────────────────────────────────

  await prisma.asset.createMany({
    data: [
      {
        userId: user.id,
        type: "SAVINGS_ACCOUNT",
        name: "HDFC Savings",
        currentValue: 185000,
        institutionName: "HDFC Bank",
      },
      {
        userId: user.id,
        type: "MUTUAL_FUND",
        name: "Axis Bluechip SIP",
        currentValue: 142000,
        monthlyContribution: 5000,
        institutionName: "Axis AMC",
      },
      {
        userId: user.id,
        type: "EPF",
        name: "Employee PF",
        currentValue: 320000,
        monthlyContribution: 3600,
        institutionName: "EPFO",
      },
      {
        userId: user.id,
        type: "FIXED_DEPOSIT",
        name: "ICICI FD",
        currentValue: 100000,
        institutionName: "ICICI Bank",
        notes: "Maturing Dec 2026",
      },
      {
        userId: user.id,
        type: "GOLD",
        name: "Gold Coins",
        currentValue: 60000,
        notes: "Physical gold — 5g",
      },
    ],
  });

  // ── Liabilities ────────────────────────────────────────────────────────────

  await prisma.liability.createMany({
    data: [
      {
        userId: user.id,
        type: "EDUCATION_LOAN",
        name: "Education Loan",
        principalAmount: 400000,
        outstandingAmount: 180000,
        emiAmount: 8500,
        interestRate: 8.5,
        tenureMonthsRemaining: 24,
        institutionName: "SBI",
      },
      {
        userId: user.id,
        type: "CREDIT_CARD",
        name: "HDFC Credit Card",
        principalAmount: 0,
        outstandingAmount: 22000,
        emiAmount: 22000,
        interestRate: 0,
        notes: "Paid in full monthly",
      },
    ],
  });

  // ── Goals ──────────────────────────────────────────────────────────────────

  await prisma.goal.createMany({
    data: [
      {
        userId: user.id,
        type: "EMERGENCY_FUND",
        title: "Emergency Fund",
        description: "6 months of expenses as safety buffer",
        targetAmount: 300000,
        currentAmount: 185000,
        targetDate: new Date("2026-12-31"),
        priority: 1,
        status: "ACTIVE",
        riskProfile: "CONSERVATIVE",
        monthlyAllocationNeeded: 12778,
        progressPercentage: 61.7,
      },
      {
        userId: user.id,
        type: "HOME_PURCHASE",
        title: "Home Down Payment",
        description: "20% down payment for a 2BHK in Bangalore",
        targetAmount: 1500000,
        currentAmount: 142000,
        targetDate: new Date("2030-06-30"),
        priority: 2,
        status: "ACTIVE",
        riskProfile: "MODERATE",
        monthlyAllocationNeeded: 26700,
        progressPercentage: 9.5,
      },
      {
        userId: user.id,
        type: "RETIREMENT",
        title: "Retirement Corpus",
        description: "Financial independence by 50",
        targetAmount: 30000000,
        currentAmount: 462000,
        targetDate: new Date("2045-06-15"),
        priority: 3,
        status: "ACTIVE",
        riskProfile: "MODERATE_AGGRESSIVE",
        monthlyAllocationNeeded: 28500,
        progressPercentage: 1.5,
      },
      {
        userId: user.id,
        type: "TRAVEL",
        title: "Europe Trip",
        description: "Anniversary trip with Priya",
        targetAmount: 400000,
        currentAmount: 0,
        targetDate: new Date("2027-10-01"),
        priority: 4,
        status: "ACTIVE",
        riskProfile: "CONSERVATIVE",
        monthlyAllocationNeeded: 21050,
        progressPercentage: 0,
      },
    ],
  });

  // ── Document ───────────────────────────────────────────────────────────────

  const doc = await prisma.document.create({
    data: {
      userId: user.id,
      filename: "hdfc_jan2026.csv",
      originalName: "HDFC_Statement_Jan2026.csv",
      mimeType: "text/csv",
      fileSize: 24500,
      type: "BANK_STATEMENT",
      bankName: "HDFC Bank",
      statementMonth: new Date("2026-01-01"),
      status: "PARSED",
      parsedRowCount: 42,
    },
  });

  // ── Transactions (realistic January 2026) ──────────────────────────────────

  const txns = [
    // Income
    { date: "2026-01-01", desc: "NEFT-ACME TECH PVT LTD-SALARY", amount: 95000, type: "CREDIT" as const, category: "SALARY" as const, merchant: "Acme Tech", recurring: true },
    // Rent
    { date: "2026-01-02", desc: "NEFT TO ANAND KUMAR-RENT JAN", amount: 22000, type: "DEBIT" as const, category: "RENT" as const, merchant: "Landlord", recurring: true },
    // EMI
    { date: "2026-01-05", desc: "SBI EDUC LOAN EMI AUTO DEBIT", amount: 8500, type: "DEBIT" as const, category: "EMI" as const, merchant: "SBI", recurring: true },
    // SIP
    { date: "2026-01-05", desc: "AXIS BLUECHIP FUND SIP", amount: 5000, type: "DEBIT" as const, category: "INVESTMENT" as const, merchant: "Axis AMC", recurring: true },
    // Insurance
    { date: "2026-01-10", desc: "ICICI PRU TERM PLAN PREMIUM", amount: 1200, type: "DEBIT" as const, category: "INSURANCE" as const, merchant: "ICICI Prudential", recurring: true },
    // Utilities
    { date: "2026-01-03", desc: "BESCOM ELECTRICITY BILL", amount: 1800, type: "DEBIT" as const, category: "UTILITIES" as const, merchant: "BESCOM", recurring: true },
    { date: "2026-01-04", desc: "ACT FIBERNET BROADBAND", amount: 999, type: "DEBIT" as const, category: "UTILITIES" as const, merchant: "ACT", recurring: true },
    { date: "2026-01-06", desc: "BWSSB WATER BILL", amount: 450, type: "DEBIT" as const, category: "UTILITIES" as const, merchant: "BWSSB" },
    // Food & dining
    { date: "2026-01-03", desc: "SWIGGY ORDER #89012", amount: 680, type: "DEBIT" as const, category: "FOOD" as const, merchant: "Swiggy" },
    { date: "2026-01-07", desc: "BIGBASKET GROCERIES", amount: 3200, type: "DEBIT" as const, category: "FOOD" as const, merchant: "BigBasket" },
    { date: "2026-01-11", desc: "ZOMATO ORDER #34521", amount: 520, type: "DEBIT" as const, category: "FOOD" as const, merchant: "Zomato" },
    { date: "2026-01-14", desc: "BIGBASKET GROCERIES", amount: 2800, type: "DEBIT" as const, category: "FOOD" as const, merchant: "BigBasket" },
    { date: "2026-01-16", desc: "POS-THIRD WAVE COFFEE INDIRANAGAR", amount: 450, type: "DEBIT" as const, category: "FOOD" as const, merchant: "Third Wave Coffee" },
    { date: "2026-01-19", desc: "SWIGGY ORDER #90123", amount: 890, type: "DEBIT" as const, category: "FOOD" as const, merchant: "Swiggy" },
    { date: "2026-01-22", desc: "POS-TOIT BREWPUB", amount: 2400, type: "DEBIT" as const, category: "FOOD" as const, merchant: "Toit" },
    { date: "2026-01-28", desc: "BIGBASKET GROCERIES", amount: 2900, type: "DEBIT" as const, category: "FOOD" as const, merchant: "BigBasket" },
    // Transport
    { date: "2026-01-08", desc: "UPI-UBER TRIP", amount: 320, type: "DEBIT" as const, category: "TRANSPORT" as const, merchant: "Uber" },
    { date: "2026-01-12", desc: "INDIAN OIL FUEL STATION", amount: 2500, type: "DEBIT" as const, category: "TRANSPORT" as const, merchant: "Indian Oil" },
    { date: "2026-01-20", desc: "UPI-OLA TRIP", amount: 280, type: "DEBIT" as const, category: "TRANSPORT" as const, merchant: "Ola" },
    { date: "2026-01-27", desc: "INDIAN OIL FUEL STATION", amount: 2200, type: "DEBIT" as const, category: "TRANSPORT" as const, merchant: "Indian Oil" },
    // Shopping
    { date: "2026-01-09", desc: "AMAZON PAY SHOPPING", amount: 3500, type: "DEBIT" as const, category: "SHOPPING" as const, merchant: "Amazon" },
    { date: "2026-01-18", desc: "FLIPKART PURCHASE", amount: 1200, type: "DEBIT" as const, category: "SHOPPING" as const, merchant: "Flipkart" },
    // Entertainment
    { date: "2026-01-13", desc: "NETFLIX SUBSCRIPTION", amount: 649, type: "DEBIT" as const, category: "ENTERTAINMENT" as const, merchant: "Netflix", recurring: true },
    { date: "2026-01-15", desc: "BOOKMYSHOW MOVIE TIX", amount: 600, type: "DEBIT" as const, category: "ENTERTAINMENT" as const, merchant: "BookMyShow" },
    // Health
    { date: "2026-01-17", desc: "APOLLO PHARMACY", amount: 850, type: "DEBIT" as const, category: "HEALTH" as const, merchant: "Apollo" },
    { date: "2026-01-25", desc: "CULT.FIT MONTHLY SUB", amount: 1500, type: "DEBIT" as const, category: "HEALTH" as const, merchant: "Cult.Fit", recurring: true },
    // Parent support
    { date: "2026-01-01", desc: "NEFT TO SURESH SHARMA", amount: 10000, type: "DEBIT" as const, category: "TRANSFER" as const, merchant: "Father", recurring: true },
    // Misc
    { date: "2026-01-21", desc: "ATM WITHDRAWAL", amount: 5000, type: "DEBIT" as const, category: "OTHER" as const },
    { date: "2026-01-24", desc: "UPI-IRCTC TICKET", amount: 1200, type: "DEBIT" as const, category: "TRAVEL" as const, merchant: "IRCTC" },
  ];

  await prisma.transaction.createMany({
    data: txns.map((t) => ({
      userId: user.id,
      documentId: doc.id,
      date: new Date(t.date),
      description: t.desc,
      normalizedDescription: t.desc.toLowerCase(),
      amount: t.amount,
      type: t.type,
      category: t.category,
      isRecurring: t.recurring ?? false,
      merchantName: t.merchant ?? null,
    })),
  });

  // ── Financial Profile ──────────────────────────────────────────────────────

  const totalExpenses = txns
    .filter((t) => t.type === "DEBIT")
    .reduce((sum, t) => sum + t.amount, 0);

  await prisma.financialProfile.create({
    data: {
      userId: user.id,
      monthlyIncome: 95000,
      monthlyExpenses: totalExpenses,
      monthlySurplus: 95000 - totalExpenses,
      savingsRate: (95000 - totalExpenses) / 95000,
      debtToIncomeRatio: 8500 / 95000,
      emergencyFundMonths: 185000 / totalExpenses,
      totalAssets: 807000,
      totalLiabilities: 202000,
      netWorth: 605000,
      healthScore: 62,
      healthScoreBreakdown: JSON.stringify({
        emergency: 12,
        debt: 18,
        protection: 8,
        investment: 14,
        goals: 10,
      }),
      inferredRiskProfile: "MODERATE",
      riskScore: 55,
      riskFactors: JSON.stringify([
        "Moderate income stability (salaried)",
        "Education loan reduces risk capacity",
        "Dependent parents increase obligation",
        "Low investing knowledge limits aggressive allocation",
        "Young age allows longer time horizon",
      ]),
      topSpendingCategories: JSON.stringify([
        { category: "RENT", amount: 22000, percentage: 28.7 },
        { category: "FOOD", amount: 13840, percentage: 18.1 },
        { category: "TRANSFER", amount: 10000, percentage: 13.1 },
        { category: "EMI", amount: 8500, percentage: 11.1 },
        { category: "INVESTMENT", amount: 5000, percentage: 6.5 },
      ]),
      spendingTrend: "STABLE",
      lifestyleInflationFlag: false,
      savingsConsistency: 0.72,
      categoryTrends: JSON.stringify({
        FOOD: { trend: "INCREASING", last3Months: [11200, 12500, 13840] },
        TRANSPORT: { trend: "STABLE", last3Months: [5100, 5400, 5300] },
        SHOPPING: { trend: "DECREASING", last3Months: [8200, 6100, 4700] },
      }),
      financialDnaSummary:
        "You are a steady earner in your early career with a young family to plan for. Your income is consistent and your spending is disciplined, though dining and food delivery are a growing category. You have a strong foundation in savings and PF, but your investment allocation is still conservative for your age and goals. Your education loan is well-managed and nearing closure. The biggest gaps are inadequate insurance coverage and under-investment toward long-term goals like home ownership and retirement.",
      behaviorProfileSummary:
        "You save consistently after salary credit, typically within the first week. Discretionary spending peaks mid-month and on weekends. Food delivery is your highest variable spend. You tend to delay financial decisions — your SIP amount hasn't been reviewed in over a year despite income growth. You're cautious with money but responsive when nudged toward action.",
      knowledgeProfileSummary:
        "You understand basic concepts like SIPs, FDs, and PF but have gaps in insurance planning, tax-saving instruments beyond 80C, and portfolio diversification. You're comfortable with mutual funds through SIP but hesitant about direct equity or debt instruments. You would benefit from learning about term insurance sizing, emergency fund strategy, and goal-based investment allocation.",
      blindSpots: JSON.stringify([
        { area: "Term Insurance", description: "No adequate term cover despite dependent parents and spouse" },
        { area: "Health Insurance", description: "Relying only on employer group cover — no personal policy" },
        { area: "Goal Mismatch", description: "Savings rate does not match combined goal requirements" },
        { area: "Inflation Gap", description: "Home and retirement goals not inflation-adjusted" },
      ]),
      lastComputedAt: new Date(),
    },
  });

  // ── Health Score History ────────────────────────────────────────────────────

  await prisma.healthScoreSnapshot.createMany({
    data: [
      { userId: user.id, score: 48, snapshotAt: new Date("2025-10-01") },
      { userId: user.id, score: 52, snapshotAt: new Date("2025-11-01") },
      { userId: user.id, score: 56, snapshotAt: new Date("2025-12-01") },
      { userId: user.id, score: 62, snapshotAt: new Date("2026-01-01") },
    ],
  });

  // ── Recommendations ────────────────────────────────────────────────────────

  await prisma.recommendation.createMany({
    data: [
      {
        userId: user.id,
        category: "EMERGENCY_FUND",
        priority: 1,
        planPeriod: "IMMEDIATE",
        title: "Complete your emergency fund",
        body: "You have ₹1,85,000 of your ₹3,00,000 target. Allocate ₹12,800/mo to reach your goal by December 2026.",
        rationale: "An emergency fund protects you from debt traps during unexpected events like job loss or medical emergencies. With dependent parents and an active education loan, this is your highest-priority safety net.",
        amount: 12800,
        timeframe: "9 months",
        actionType: "OPEN_RD",
        status: "PENDING",
        isActive: true,
        sourceSignals: JSON.stringify(["emergencyFundMonths < 3", "dependent_parents", "active_loan"]),
      },
      {
        userId: user.id,
        category: "INSURANCE",
        priority: 2,
        planPeriod: "IMMEDIATE",
        title: "Get term life insurance",
        body: "You need ₹1 Cr term cover to protect your family. Estimated premium: ₹800–1,000/mo for a 30-year-old non-smoker.",
        rationale: "With a spouse and dependent parents relying on your income, term insurance is the most cost-effective way to ensure their financial security. Your current coverage through your employer ends if you leave the job.",
        amount: 900,
        timeframe: "Within 1 month",
        actionType: "BUY_INSURANCE",
        status: "PENDING",
        isActive: true,
        sourceSignals: JSON.stringify(["no_term_insurance", "has_dependents", "spouse_present"]),
      },
      {
        userId: user.id,
        category: "INSURANCE",
        priority: 3,
        planPeriod: "SHORT_TERM",
        title: "Get personal health insurance",
        body: "Take a ₹10 lakh super top-up or standalone health policy. Don't rely solely on employer group cover.",
        rationale: "Employer health insurance ends when you switch jobs or during a layoff — exactly when you might need it most. A personal policy ensures continuity and covers your parents.",
        amount: 1200,
        timeframe: "Within 2 months",
        actionType: "BUY_INSURANCE",
        status: "PENDING",
        isActive: true,
        sourceSignals: JSON.stringify(["no_personal_health_insurance", "dependent_parents_age_60plus"]),
      },
      {
        userId: user.id,
        category: "DEBT_REDUCTION",
        priority: 4,
        planPeriod: "SHORT_TERM",
        title: "Accelerate education loan closure",
        body: "Consider prepaying ₹5,000/mo extra on your education loan to close it 8 months early and save ₹18,000 in interest.",
        rationale: "Your education loan at 8.5% is your highest-cost liability. Prepaying reduces total interest and frees up ₹8,500/mo EMI for investment once closed.",
        amount: 5000,
        timeframe: "16 months instead of 24",
        actionType: "PREPAY_LOAN",
        status: "PENDING",
        isActive: true,
        sourceSignals: JSON.stringify(["education_loan_8.5%", "surplus_available", "loan_tenure_24mo"]),
      },
      {
        userId: user.id,
        category: "FOUNDATIONAL_INVESTMENT",
        priority: 5,
        planPeriod: "MEDIUM_TERM",
        title: "Increase SIP to ₹10,000/mo",
        body: "Double your current SIP from ₹5,000 to ₹10,000. Consider adding a flexi-cap fund for diversification.",
        rationale: "Your current SIP of ₹5,000/mo is below what's needed for your home and retirement goals. At your age, compounding works strongly in your favor — every year of delay costs significantly.",
        amount: 10000,
        timeframe: "Start after emergency fund reaches 80%",
        actionType: "START_SIP",
        status: "PENDING",
        isActive: true,
        sourceSignals: JSON.stringify(["low_sip_ratio", "young_age", "home_goal_underfunded", "retirement_goal_1.5%"]),
      },
    ],
  });

  // ── Recurring Commitments ──────────────────────────────────────────────────

  await prisma.recurringCommitment.createMany({
    data: [
      { userId: user.id, title: "SIP — Axis Bluechip", amount: 5000, frequency: "MONTHLY", dayOfMonth: 5, isActive: true, lastPaidAt: new Date("2026-01-05") },
      { userId: user.id, title: "Education Loan EMI", amount: 8500, frequency: "MONTHLY", dayOfMonth: 5, isActive: true, lastPaidAt: new Date("2026-01-05") },
      { userId: user.id, title: "Term Insurance Premium", amount: 1200, frequency: "MONTHLY", dayOfMonth: 10, isActive: true, lastPaidAt: new Date("2026-01-10") },
    ],
  });

  // ── Learning Modules ───────────────────────────────────────────────────────

  const modules = await Promise.all([
    prisma.learningModule.create({
      data: {
        title: "Why Emergency Fund Comes First",
        slug: "emergency-fund-first",
        description: "Understand why financial advisors recommend building an emergency fund before investing aggressively.",
        category: "BUDGETING",
        difficulty: "BEGINNER",
        estimatedMinutes: 4,
        tags: JSON.stringify(["emergency-fund", "safety", "foundations"]),
      },
    }),
    prisma.learningModule.create({
      data: {
        title: "Term Insurance: How Much Cover Do You Need?",
        slug: "term-insurance-sizing",
        description: "Learn the simple formula to calculate the right term cover for your family.",
        category: "INSURANCE",
        difficulty: "BEGINNER",
        estimatedMinutes: 5,
        tags: JSON.stringify(["insurance", "term-plan", "family-protection"]),
      },
    }),
    prisma.learningModule.create({
      data: {
        title: "SIP vs Lump Sum: What Works for You",
        slug: "sip-vs-lumpsum",
        description: "A clear comparison to help you decide when to SIP and when to invest a lump sum.",
        category: "INVESTING",
        difficulty: "BEGINNER",
        estimatedMinutes: 6,
        tags: JSON.stringify(["sip", "mutual-funds", "investing-basics"]),
      },
    }),
    prisma.learningModule.create({
      data: {
        title: "What Delaying Investment by 5 Years Really Costs",
        slug: "cost-of-delay",
        description: "See the compounding impact of starting early vs waiting — with real numbers.",
        category: "INVESTING",
        difficulty: "BEGINNER",
        estimatedMinutes: 4,
        tags: JSON.stringify(["compounding", "time-value", "motivation"]),
      },
    }),
  ]);

  await prisma.learningProgress.createMany({
    data: [
      { userId: user.id, moduleId: modules[0].id, status: "COMPLETED", progressPercentage: 100, startedAt: new Date("2026-01-15"), completedAt: new Date("2026-01-15"), isRecommended: true },
      { userId: user.id, moduleId: modules[1].id, status: "IN_PROGRESS", progressPercentage: 40, startedAt: new Date("2026-01-20"), isRecommended: true },
      { userId: user.id, moduleId: modules[2].id, status: "NOT_STARTED", progressPercentage: 0, isRecommended: true },
    ],
  });

  // ── Companion Messages ─────────────────────────────────────────────────────

  await prisma.companionMessage.createMany({
    data: [
      { userId: user.id, role: "user", content: "Should I prepay my education loan or invest more?", createdAt: new Date("2026-01-18T10:00:00") },
      { userId: user.id, role: "assistant", content: "Great question, Rahul. Your education loan is at 8.5% interest. Since most debt mutual funds return 6–7% and equity is volatile short-term, prepaying the loan gives you a guaranteed 8.5% \"return\" on that money. I'd suggest splitting your surplus: prepay ₹5,000 extra on the loan while maintaining your ₹5,000 SIP. Once the loan closes in about 16 months, redirect the full ₹13,500 to your SIP.", createdAt: new Date("2026-01-18T10:00:05") },
    ],
  });

  // ── Life Events ────────────────────────────────────────────────────────────

  await prisma.lifeEvent.createMany({
    data: [
      {
        userId: user.id,
        type: "JOB_CHANGE",
        title: "Joined Acme Tech",
        description: "Moved from startup to established company — salary increase from ₹72,000 to ₹95,000",
        eventDate: new Date("2025-09-01"),
        impact: JSON.stringify({ incomeChange: 23000, newEmployer: "Acme Tech" }),
      },
      {
        userId: user.id,
        type: "MARRIAGE",
        title: "Married Priya",
        eventDate: new Date("2025-03-15"),
        impact: JSON.stringify({ newDependentType: "SPOUSE", financialMerge: false }),
      },
    ],
  });

  // ── Monitoring Events ──────────────────────────────────────────────────────

  await prisma.monitoringEvent.createMany({
    data: [
      {
        userId: user.id,
        type: "SCORE_CHANGE",
        title: "Health score improved",
        body: "Your financial health score rose from 56 to 62 this month — driven by consistent saving and reduced shopping spend.",
        severity: "INFO",
        isRead: false,
        triggeredAt: new Date("2026-01-31"),
      },
      {
        userId: user.id,
        type: "ALERT",
        title: "Food delivery spend increasing",
        body: "Your dining and food delivery spending has increased for 3 consecutive months: ₹11,200 → ₹12,500 → ₹13,840. Consider setting a monthly budget.",
        severity: "WARNING",
        isRead: false,
        linkedEntityType: "FinancialProfile",
        triggeredAt: new Date("2026-01-31"),
      },
      {
        userId: user.id,
        type: "GOAL_PROGRESS",
        title: "Emergency fund at 62%",
        body: "You've saved ₹1,85,000 of your ₹3,00,000 emergency fund target. At current pace, you'll hit it by November 2026.",
        severity: "INFO",
        isRead: true,
        linkedEntityType: "Goal",
        triggeredAt: new Date("2026-01-15"),
      },
      {
        userId: user.id,
        type: "NUDGE",
        title: "Term insurance still pending",
        body: "You've been meaning to get term insurance for 2 months. Your family's financial protection depends on this. It takes 15 minutes to apply online.",
        severity: "WARNING",
        isRead: false,
        linkedEntityType: "Recommendation",
        triggeredAt: new Date("2026-01-28"),
      },
    ],
  });

  // ── Gamification State ─────────────────────────────────────────────────────

  await prisma.gamificationState.create({
    data: {
      userId: user.id,
      currentStreak: 12,
      longestStreak: 12,
      totalPoints: 340,
      confidenceScore: 42,
      badges: JSON.stringify(["first-login", "profile-complete", "first-upload", "learning-started"]),
      activeMissions: JSON.stringify([
        { id: "complete-emergency-fund", title: "Complete Emergency Fund", progress: 62 },
        { id: "get-insured", title: "Get Term Insurance", progress: 0 },
      ]),
      completedMissions: JSON.stringify([
        { id: "first-sip", title: "Start Your First SIP", completedAt: "2025-04-10" },
      ]),
      emergencyFundProgress: 61.7,
      familyProtectionScore: 25,
      goalsOnTrack: 2,
      lastActivityAt: new Date("2026-01-28"),
    },
  });

  console.log("Seed complete.");
  console.log(`  User: ${user.name} (${user.email})`);
  console.log(`  Transactions: ${txns.length}`);
  console.log(`  Goals: 4`);
  console.log(`  Recommendations: 5`);
  console.log(`  Learning modules: ${modules.length}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
