"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabeledInput } from "@/components/form";
import { cn } from "@/lib/utils";
import { step6Schema, type Step6Data } from "@/lib/validations/onboarding";

type GoalType =
  | "EMERGENCY_FUND"
  | "HOME_PURCHASE"
  | "RETIREMENT"
  | "CHILD_EDUCATION"
  | "CHILD_MARRIAGE"
  | "TRAVEL"
  | "VEHICLE"
  | "WEALTH_CREATION"
  | "PARENT_CARE"
  | "PASSIVE_INCOME"
  | "DEBT_FREEDOM"
  | "TAX_SAVINGS"
  | "OTHER";

const GOAL_OPTIONS: {
  type: GoalType;
  label: string;
  icon: string;
  description: string;
  defaultTitle: string;
}[] = [
  { type: "EMERGENCY_FUND", label: "Emergency Fund", icon: "🚨", description: "3–6 months of expenses", defaultTitle: "Build Emergency Fund" },
  { type: "HOME_PURCHASE", label: "Buy a Home", icon: "🏠", description: "Down payment or full purchase", defaultTitle: "Purchase a Home" },
  { type: "RETIREMENT", label: "Retirement", icon: "🌴", description: "Financial freedom later in life", defaultTitle: "Retire Comfortably" },
  { type: "CHILD_EDUCATION", label: "Child's Education", icon: "🎓", description: "School / college fund", defaultTitle: "Child Education Fund" },
  { type: "CHILD_MARRIAGE", label: "Child's Marriage", icon: "💒", description: "Wedding expenses", defaultTitle: "Child Marriage Fund" },
  { type: "TRAVEL", label: "Travel", icon: "✈️", description: "Vacations & experiences", defaultTitle: "Travel Fund" },
  { type: "WEALTH_CREATION", label: "Wealth Creation", icon: "💎", description: "Grow net worth over time", defaultTitle: "Grow My Wealth" },
  { type: "PARENT_CARE", label: "Parents' Care", icon: "👨‍👩‍👧", description: "Medical & support needs", defaultTitle: "Parents Care Fund" },
  { type: "PASSIVE_INCOME", label: "Passive Income", icon: "💰", description: "Earn without active work", defaultTitle: "Build Passive Income" },
  { type: "TAX_SAVINGS", label: "Tax Savings", icon: "📋", description: "Reduce tax liability", defaultTitle: "Tax Saving Plan" },
  { type: "DEBT_FREEDOM", label: "Debt Freedom", icon: "🔓", description: "Clear all loans", defaultTitle: "Become Debt-Free" },
  { type: "OTHER", label: "Custom Goal", icon: "⭐", description: "Something else", defaultTitle: "" },
];

interface Step6Props {
  defaultValues?: Partial<Step6Data>;
  onNext: (data: Step6Data) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  serverError?: string;
}

export function Step6Goals({
  defaultValues,
  onNext,
  onBack,
  isLoading,
  serverError,
}: Step6Props) {
  const [selectedTypes, setSelectedTypes] = useState<Set<GoalType>>(
    new Set((defaultValues?.goals ?? []).map((g) => g.type as GoalType))
  );
  const [expandedTypes, setExpandedTypes] = useState<Set<GoalType>>(new Set());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step6Data>({
    resolver: zodResolver(step6Schema),
    defaultValues: {
      goals: defaultValues?.goals ?? [],
    },
  });

  const goals = watch("goals");

  function toggleGoalType(type: GoalType, defaultTitle: string) {
    const next = new Set(selectedTypes);
    if (next.has(type)) {
      next.delete(type);
      setValue(
        "goals",
        goals.filter((g) => g.type !== type)
      );
      expandedTypes.delete(type);
      setExpandedTypes(new Set(expandedTypes));
    } else {
      next.add(type);
      setValue("goals", [...goals, { type, title: defaultTitle, targetAmount: undefined, targetDate: undefined }]);
    }
    setSelectedTypes(next);
  }

  function toggleExpand(type: GoalType) {
    const next = new Set(expandedTypes);
    if (next.has(type)) {
      next.delete(type);
    } else {
      next.add(type);
    }
    setExpandedTypes(next);
  }

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">What are you working towards?</h2>
        <p className="text-muted-foreground text-sm">
          Select your financial goals — your personalised plan will be built around these. Pick as many as you like.
        </p>
      </div>

      {/* Goal selector cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {GOAL_OPTIONS.map((opt) => {
          const isSelected = selectedTypes.has(opt.type);
          return (
            <button
              key={opt.type}
              type="button"
              onClick={() => toggleGoalType(opt.type, opt.defaultTitle)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/50"
              )}
            >
              <span className="text-2xl">{opt.icon}</span>
              <span className={cn("text-sm font-semibold", isSelected ? "text-primary" : "text-foreground")}>
                {opt.label}
              </span>
              <span className="text-xs text-muted-foreground">{opt.description}</span>
            </button>
          );
        })}
      </div>

      {errors.goals && (
        <p className="text-xs text-destructive">{errors.goals.message}</p>
      )}

      {/* Selected goal detail panels */}
      {selectedTypes.size > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Optional: add target amounts and timelines for each goal
          </p>
          {GOAL_OPTIONS.filter((opt) => selectedTypes.has(opt.type)).map((opt) => {
            const goalIndex = goals.findIndex((g) => g.type === opt.type);
            if (goalIndex === -1) return null;
            const isExpanded = expandedTypes.has(opt.type);

            return (
              <div key={opt.type} className="rounded-xl border border-border bg-card">
                <button
                  type="button"
                  onClick={() => toggleExpand(opt.type)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>{opt.icon}</span>
                    <span className="text-sm font-semibold">{opt.label}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                    <LabeledInput
                      label="Goal Title"
                      id={`goals.${goalIndex}.title`}
                      placeholder={opt.defaultTitle || opt.label}
                      error={errors.goals?.[goalIndex]?.title?.message}
                      {...register(`goals.${goalIndex}.title`)}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <LabeledInput
                        label="Target Amount (₹) — optional"
                        id={`goals.${goalIndex}.targetAmount`}
                        type="number"
                        placeholder="e.g. 5000000"
                        error={errors.goals?.[goalIndex]?.targetAmount?.message}
                        {...register(`goals.${goalIndex}.targetAmount`, { valueAsNumber: true })}
                      />
                      <LabeledInput
                        label="Target Year — optional"
                        id={`goals.${goalIndex}.targetDate`}
                        type="number"
                        placeholder={`e.g. ${new Date().getFullYear() + 10}`}
                        onChange={(e) => {
                          const year = e.target.value;
                          if (year) {
                            setValue(`goals.${goalIndex}.targetDate`, `${year}-12-31`);
                          } else {
                            setValue(`goals.${goalIndex}.targetDate`, undefined);
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {serverError && (
        <p className="text-sm text-destructive text-center">{serverError}</p>
      )}

      <div className="flex justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack} size="lg">
          Back
        </Button>
        <Button type="submit" size="lg" disabled={isLoading} className="min-w-36">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save & Continue
        </Button>
      </div>
    </form>
  );
}
