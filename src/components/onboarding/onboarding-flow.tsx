"use client";

import { useState } from "react";
import { StepIndicator } from "@/components/onboarding/step-indicator";
import { Step1Personal } from "@/components/onboarding/steps/step-1-personal";
import { Step2Family } from "@/components/onboarding/steps/step-2-family";
import { Step3Liabilities } from "@/components/onboarding/steps/step-3-liabilities";
import { Step4Assets } from "@/components/onboarding/steps/step-4-assets";
import { Step5Confidence } from "@/components/onboarding/steps/step-5-confidence";
import { Step6Goals } from "@/components/onboarding/steps/step-6-goals";
import { Step7Review } from "@/components/onboarding/steps/step-7-review";
import {
  type Step1Data,
  type Step2Data,
  type Step3Data,
  type Step4Data,
  type Step5Data,
  type Step6Data,
  type AllOnboardingData,
} from "@/lib/validations/onboarding";

interface OnboardingFlowProps {
  // 0-indexed: number of steps ALREADY completed (= index of step to show)
  initialStep: number;
  // Session name for pre-filling step 1
  initialName?: string | null;
}

// ────────────────────────────────────────────────────────────────────────────
// API helpers
// ────────────────────────────────────────────────────────────────────────────

async function saveStep(endpoint: string, data: unknown): Promise<string | null> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) return json.error ?? "Something went wrong";
    return null;
  } catch {
    return "Something went wrong. Please try again.";
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Flow controller
// ────────────────────────────────────────────────────────────────────────────

export function OnboardingFlow({ initialStep, initialName }: OnboardingFlowProps) {
  // currentStep is 0-indexed: 0 = step 1, …, 6 = step 7 (review)
  const [currentStep, setCurrentStep] = useState<number>(
    Math.min(Math.max(initialStep, 0), 6)
  );
  const [allData, setAllData] = useState<AllOnboardingData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  function handleBack() {
    setServerError("");
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }

  function handleEdit(step: number) {
    setServerError("");
    setCurrentStep(step);
  }

  // ── Step handlers ──────────────────────────────────────────────────────

  async function handleStep1(data: Step1Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/personal", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step1: data }));
    setCurrentStep(1);
  }

  async function handleStep2(data: Step2Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/family", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step2: data }));
    setCurrentStep(2);
  }

  async function handleStep3(data: Step3Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/liabilities", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step3: data }));
    setCurrentStep(3);
  }

  async function handleStep4(data: Step4Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/assets", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step4: data }));
    setCurrentStep(4);
  }

  async function handleStep5(data: Step5Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/confidence", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step5: data }));
    setCurrentStep(5);
  }

  async function handleStep6(data: Step6Data) {
    setIsLoading(true);
    setServerError("");
    const err = await saveStep("/api/onboarding/goals", data);
    setIsLoading(false);
    if (err) { setServerError(err); return; }
    setAllData((prev) => ({ ...prev, step6: data }));
    setCurrentStep(6);
  }

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <StepIndicator currentStep={currentStep + 1} totalSteps={7} />

      {currentStep === 0 && (
        <Step1Personal
          defaultValues={allData.step1}
          initialName={initialName ?? undefined}
          onNext={handleStep1}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 1 && (
        <Step2Family
          defaultValues={allData.step2}
          onNext={handleStep2}
          onBack={handleBack}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 2 && (
        <Step3Liabilities
          defaultValues={allData.step3}
          onNext={handleStep3}
          onBack={handleBack}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 3 && (
        <Step4Assets
          defaultValues={allData.step4}
          onNext={handleStep4}
          onBack={handleBack}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 4 && (
        <Step5Confidence
          defaultValues={allData.step5}
          onNext={handleStep5}
          onBack={handleBack}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 5 && (
        <Step6Goals
          defaultValues={allData.step6}
          onNext={handleStep6}
          onBack={handleBack}
          isLoading={isLoading}
          serverError={serverError}
        />
      )}

      {currentStep === 6 && (
        <Step7Review
          allData={allData}
          onBack={handleBack}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}
