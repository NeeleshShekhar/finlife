import { z } from "zod/v4";

// ────────────────────────────────────────────────────────────────────────────
// Shared knowledge-level enum used across steps
// ────────────────────────────────────────────────────────────────────────────

const knowledgeLevel = z.enum(["NONE", "BASIC", "INTERMEDIATE", "ADVANCED"]);

// ────────────────────────────────────────────────────────────────────────────
// Step 1 — Personal Information
// ────────────────────────────────────────────────────────────────────────────

export const step1Schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z
    .number({ error: "Please enter your age" })
    .int()
    .min(18, "You must be at least 18")
    .max(100, "Please enter a valid age"),
  city: z.string().min(2, "City must be at least 2 characters"),
  occupation: z.string().min(2, "Occupation must be at least 2 characters"),
  occupationType: z.enum([
    "SALARIED",
    "SELF_EMPLOYED",
    "BUSINESS",
    "FREELANCE",
    "STUDENT",
    "RETIRED",
    "OTHER",
  ]),
  monthlyIncome: z.number().min(0, "Income cannot be negative"),
  sideIncome: z.number().min(0).optional(),
});

export type Step1Data = z.infer<typeof step1Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Step 2 — Family Context
// ────────────────────────────────────────────────────────────────────────────

export const step2Schema = z.object({
  maritalStatus: z.enum(["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"]),
  spouseWorking: z.boolean().optional(),
  spouseMonthlyIncome: z.number().min(0).optional(),
  children: z.array(
    z.object({
      name: z.string().min(1, "Child name is required"),
      age: z.number().int().min(0).max(30),
    })
  ),
  dependentParents: z.boolean(),
  parentsMonthlyObligation: z.number().min(0).optional(),
  familyNotes: z.string().optional(),
});

export type Step2Data = z.infer<typeof step2Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Step 3 — Liabilities & Obligations
// ────────────────────────────────────────────────────────────────────────────

export const step3Schema = z.object({
  monthlyRent: z.number().min(0, "Rent cannot be negative"),
  monthlyHouseholdObligations: z
    .number()
    .min(0, "Obligations cannot be negative"),
  liabilities: z.array(
    z.object({
      type: z.enum([
        "HOME_LOAN",
        "CAR_LOAN",
        "PERSONAL_LOAN",
        "CREDIT_CARD",
        "EDUCATION_LOAN",
        "OTHER",
      ]),
      name: z.string().min(1, "Loan name is required"),
      principalAmount: z.number().min(0),
      outstandingAmount: z.number().min(0),
      emiAmount: z.number().min(0, "EMI cannot be negative"),
      interestRate: z.number().min(0).optional(),
      tenureMonthsRemaining: z.number().int().min(0).optional(),
      institutionName: z.string().optional(),
    })
  ),
});

export type Step3Data = z.infer<typeof step3Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Step 4 — Existing Financial Setup (Assets)
// ────────────────────────────────────────────────────────────────────────────

export const step4Schema = z.object({
  assets: z.array(
    z.object({
      type: z.enum([
        "SAVINGS_ACCOUNT",
        "FIXED_DEPOSIT",
        "MUTUAL_FUND",
        "STOCKS",
        "REAL_ESTATE",
        "PPF",
        "EPF",
        "NPS",
        "GOLD",
        "INSURANCE",
        "OTHER",
      ]),
      name: z.string().min(1, "Asset name is required"),
      currentValue: z.number().min(0, "Value cannot be negative"),
      monthlyContribution: z.number().min(0).optional(),
      institutionName: z.string().optional(),
    })
  ),
});

export type Step4Data = z.infer<typeof step4Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Step 5 — Financial Confidence & Knowledge
// ────────────────────────────────────────────────────────────────────────────

export const step5Schema = z.object({
  financialConfidence: z
    .number()
    .int()
    .min(1, "Please select a confidence level")
    .max(5),
  investingKnowledge: z.enum(["NONE", "BASIC", "INTERMEDIATE", "ADVANCED"]),
  topicKnowledge: z.object({
    sip: knowledgeLevel,
    stocks: knowledgeLevel,
    bonds: knowledgeLevel,
    tax: knowledgeLevel,
    insurance: knowledgeLevel,
  }),
  hasProcrastinationTendency: z.boolean(),
  fearOfLoss: z.boolean(),
  fearOfComplexity: z.boolean(),
  lackOfTime: z.boolean(),
  lackOfTrust: z.boolean(),
});

export type Step5Data = z.infer<typeof step5Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Step 6 — Goals & Aspirations
// ────────────────────────────────────────────────────────────────────────────

export const step6Schema = z.object({
  goals: z
    .array(
      z.object({
        type: z.enum([
          "EMERGENCY_FUND",
          "HOME_PURCHASE",
          "RETIREMENT",
          "CHILD_EDUCATION",
          "CHILD_MARRIAGE",
          "TRAVEL",
          "VEHICLE",
          "WEALTH_CREATION",
          "PARENT_CARE",
          "PASSIVE_INCOME",
          "DEBT_FREEDOM",
          "TAX_SAVINGS",
          "OTHER",
        ]),
        title: z.string().min(1, "Goal title is required"),
        targetAmount: z.number().min(0).optional(),
        targetDate: z.string().optional(),
        priority: z.number().int().min(1).max(10).optional(),
      })
    )
    .min(1, "Please select at least one goal"),
});

export type Step6Data = z.infer<typeof step6Schema>;

// ────────────────────────────────────────────────────────────────────────────
// Combined type for the full onboarding accumulator
// ────────────────────────────────────────────────────────────────────────────

export type AllOnboardingData = {
  step1?: Step1Data;
  step2?: Step2Data;
  step3?: Step3Data;
  step4?: Step4Data;
  step5?: Step5Data;
  step6?: Step6Data;
};
