"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioCardGroup } from "@/components/form/radio-card-group";
import { CheckboxCardGroup } from "@/components/form/checkbox-card-group";
import { cn } from "@/lib/utils";
import { step5Schema, type Step5Data } from "@/lib/validations/onboarding";

type TopicKey = "sip" | "stocks" | "bonds" | "tax" | "insurance";
type KnowledgeLevel = "NONE" | "BASIC" | "INTERMEDIATE" | "ADVANCED";

const KNOWLEDGE_OPTIONS = [
  { value: "NONE", label: "New to this", icon: "🌱" },
  { value: "BASIC", label: "Know the basics", icon: "📖" },
  { value: "INTERMEDIATE", label: "Comfortable", icon: "✅" },
  { value: "ADVANCED", label: "Expert", icon: "🏆" },
];

const BLOCKER_OPTIONS = [
  { value: "hasProcrastinationTendency", label: "I keep putting it off", icon: "⏰", description: "Always meaning to, never doing" },
  { value: "fearOfLoss", label: "Fear of losing money", icon: "😨", description: "Afraid to take any risk" },
  { value: "fearOfComplexity", label: "Too complicated", icon: "🤯", description: "Finance feels overwhelming" },
  { value: "lackOfTime", label: "No time", icon: "🏃", description: "Always busy, can't focus" },
  { value: "lackOfTrust", label: "Don't know who to trust", icon: "🤔", description: "Unsure about advisors / products" },
];

const TOPIC_LABELS: { key: TopicKey; label: string; icon: string }[] = [
  { key: "sip", label: "SIPs & Mutual Funds", icon: "📈" },
  { key: "stocks", label: "Stocks & Equity", icon: "📊" },
  { key: "bonds", label: "Bonds & Debt", icon: "🔗" },
  { key: "tax", label: "Taxes & Tax Saving", icon: "📋" },
  { key: "insurance", label: "Insurance", icon: "🛡️" },
];

const CONFIDENCE_CARDS = [
  { level: 1, icon: "😰", label: "Very uncomfortable", description: "Money stresses me out" },
  { level: 2, icon: "😟", label: "Uncomfortable", description: "I avoid money topics" },
  { level: 3, icon: "😐", label: "Neutral", description: "I manage, but uncertainly" },
  { level: 4, icon: "😊", label: "Comfortable", description: "I generally know what to do" },
  { level: 5, icon: "😎", label: "Very confident", description: "Finance is a strength for me" },
];

interface Step5Props {
  defaultValues?: Partial<Step5Data>;
  onNext: (data: Step5Data) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  serverError?: string;
}

export function Step5Confidence({
  defaultValues,
  onNext,
  onBack,
  isLoading,
  serverError,
}: Step5Props) {
  const {
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step5Data>({
    resolver: zodResolver(step5Schema),
    defaultValues: {
      financialConfidence: defaultValues?.financialConfidence ?? 3,
      investingKnowledge: defaultValues?.investingKnowledge ?? "NONE",
      topicKnowledge: defaultValues?.topicKnowledge ?? {
        sip: "NONE",
        stocks: "NONE",
        bonds: "NONE",
        tax: "NONE",
        insurance: "NONE",
      },
      hasProcrastinationTendency: defaultValues?.hasProcrastinationTendency ?? false,
      fearOfLoss: defaultValues?.fearOfLoss ?? false,
      fearOfComplexity: defaultValues?.fearOfComplexity ?? false,
      lackOfTime: defaultValues?.lackOfTime ?? false,
      lackOfTrust: defaultValues?.lackOfTrust ?? false,
    },
  });

  const confidence = watch("financialConfidence");
  const topicKnowledge = watch("topicKnowledge");

  // Map boolean blocker fields to a string array for CheckboxCardGroup
  const blockerValues = BLOCKER_OPTIONS.map((b) => b.value).filter((key) => {
    return watch(key as keyof Step5Data) === true;
  });

  function handleBlockersChange(newValues: string[]) {
    setValue("hasProcrastinationTendency", newValues.includes("hasProcrastinationTendency"));
    setValue("fearOfLoss", newValues.includes("fearOfLoss"));
    setValue("fearOfComplexity", newValues.includes("fearOfComplexity"));
    setValue("lackOfTime", newValues.includes("lackOfTime"));
    setValue("lackOfTrust", newValues.includes("lackOfTrust"));
  }

  function setTopicKnowledge(key: TopicKey, level: KnowledgeLevel) {
    setValue(`topicKnowledge.${key}`, level);
  }

  async function onSubmit(data: Step5Data) {
    await onNext(data);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">How do you feel about money?</h2>
        <p className="text-muted-foreground text-sm">
          There are no wrong answers here. This helps us personalise your experience and fill gaps gently.
        </p>
      </div>

      {/* Confidence scale */}
      <div className="space-y-3">
        <p className="text-sm font-medium">How comfortable are you managing your finances?</p>
        <div className="grid grid-cols-5 gap-2">
          {CONFIDENCE_CARDS.map((card) => {
            const isSelected = Number(confidence) === card.level;
            return (
              <Controller
                key={card.level}
                name="financialConfidence"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    onClick={() => field.onChange(card.level)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 px-1 transition-all",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border bg-card hover:border-primary/50"
                    )}
                  >
                    <span className="text-2xl">{card.icon}</span>
                    <span className={cn("text-[10px] font-semibold text-center leading-tight", isSelected ? "text-primary" : "text-muted-foreground")}>
                      {card.label}
                    </span>
                  </button>
                )}
              />
            );
          })}
        </div>
        {errors.financialConfidence && (
          <p className="text-xs text-destructive">{errors.financialConfidence.message}</p>
        )}
      </div>

      {/* Overall knowledge */}
      <Controller
        name="investingKnowledge"
        control={control}
        render={({ field }) => (
          <RadioCardGroup
            label="Overall investing knowledge"
            options={KNOWLEDGE_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            error={errors.investingKnowledge?.message}
            columns={4}
          />
        )}
      />

      {/* Per-topic knowledge */}
      <div className="space-y-4">
        <p className="text-sm font-medium">How familiar are you with each topic?</p>
        <div className="space-y-3">
          {TOPIC_LABELS.map(({ key, label, icon }) => {
            const currentLevel = topicKnowledge?.[key] ?? "NONE";
            return (
              <div key={key} className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="flex items-center gap-2 sm:w-52 shrink-0">
                  <span>{icon}</span>
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {KNOWLEDGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTopicKnowledge(key, opt.value as KnowledgeLevel)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                        currentLevel === opt.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary/50 text-muted-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Blockers */}
      <CheckboxCardGroup
        label="What gets in the way of managing your money? (select all that apply)"
        options={BLOCKER_OPTIONS}
        value={blockerValues}
        onChange={handleBlockersChange}
        columns={3}
      />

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
