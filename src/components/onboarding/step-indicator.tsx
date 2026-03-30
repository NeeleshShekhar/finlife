"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number; // 1-indexed (1–7)
  totalSteps?: number;
}

const STEP_LABELS = [
  "About You",
  "Family",
  "Obligations",
  "Investments",
  "Mindset",
  "Goals",
  "Review",
];

export function StepIndicator({
  currentStep,
  totalSteps = 7,
}: StepIndicatorProps) {
  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="relative mb-6">
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-primary transition-all duration-500"
          style={{
            width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%`,
          }}
        />
        <div className="relative flex justify-between">
          {Array.from({ length: totalSteps }, (_, i) => {
            const step = i + 1;
            const isCompleted = step < currentStep;
            const isActive = step === currentStep;
            const isPending = step > currentStep;

            return (
              <div
                key={step}
                className="flex flex-col items-center gap-2"
              >
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300 bg-background",
                    isCompleted &&
                      "border-primary bg-primary text-primary-foreground",
                    isActive &&
                      "border-primary text-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.15)]",
                    isPending && "border-border text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <span>{step}</span>
                  )}
                </div>
                <span
                  className={cn(
                    "hidden sm:block text-[10px] font-medium whitespace-nowrap",
                    isActive && "text-primary",
                    isCompleted && "text-primary/70",
                    isPending && "text-muted-foreground"
                  )}
                >
                  {STEP_LABELS[i]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
