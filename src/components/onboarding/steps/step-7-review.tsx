"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type AllOnboardingData } from "@/lib/validations/onboarding";

interface Step7ReviewProps {
  allData: AllOnboardingData;
  onBack: () => void;
  onEdit: (step: number) => void;
}

function SummaryCard({
  title,
  icon,
  onEdit,
  stepNumber,
  children,
}: {
  title: string;
  icon: string;
  onEdit: (step: number) => void;
  stepNumber: number;
  children: React.ReactNode;
}) {
  return (
    <Card className="border border-border">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{icon}</span>
            <span className="font-semibold text-sm">{title}</span>
          </div>
          <button
            type="button"
            onClick={() => onEdit(stepNumber)}
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
        </div>
        <div className="space-y-1.5 text-sm text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-xs">{label}</span>
      <span className="text-xs font-medium text-foreground text-right">{value}</span>
    </div>
  );
}

export function Step7Review({ allData, onBack, onEdit }: Step7ReviewProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const { step1, step2, step3, step4, step5, step6 } = allData;

  async function handleConfirm() {
    setIsLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/onboarding/complete", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error ?? "Something went wrong");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const totalAssets =
    step4?.assets?.reduce((s, a) => s + (Number(a.currentValue) || 0), 0) ?? 0;
  const totalEmi =
    step3?.liabilities?.reduce((s, l) => s + (Number(l.emiAmount) || 0), 0) ?? 0;
  const totalMonthlyOut =
    (Number(step3?.monthlyRent) || 0) +
    (Number(step3?.monthlyHouseholdObligations) || 0) +
    totalEmi;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold tracking-tight">You&apos;re almost there!</h2>
        </div>
        <p className="text-muted-foreground text-sm">
          Review your details below. You can edit any section before we build your personalised financial plan.
        </p>
      </div>

      <div className="space-y-4">
        {/* Step 1 */}
        {step1 && (
          <SummaryCard title="Personal" icon="👤" stepNumber={0} onEdit={onEdit}>
            <Row label="Name" value={step1.name} />
            <Row label="Age" value={step1.age} />
            <Row label="City" value={step1.city} />
            <Row label="Occupation" value={step1.occupation} />
            <Row
              label="Monthly Income"
              value={`₹${Number(step1.monthlyIncome).toLocaleString("en-IN")}`}
            />
            {step1.sideIncome ? (
              <Row
                label="Side Income"
                value={`₹${Number(step1.sideIncome).toLocaleString("en-IN")}`}
              />
            ) : null}
          </SummaryCard>
        )}

        {/* Step 2 */}
        {step2 && (
          <SummaryCard title="Family" icon="👨‍👩‍👧" stepNumber={1} onEdit={onEdit}>
            <Row label="Marital Status" value={step2.maritalStatus} />
            {step2.maritalStatus === "MARRIED" && (
              <Row
                label="Spouse"
                value={step2.spouseWorking ? "Working" : "Not working"}
              />
            )}
            <Row
              label="Children"
              value={step2.children.length > 0 ? `${step2.children.length} child(ren)` : "None"}
            />
            <Row
              label="Dependent Parents"
              value={step2.dependentParents ? "Yes" : "No"}
            />
          </SummaryCard>
        )}

        {/* Step 3 */}
        {step3 && (
          <SummaryCard title="Obligations" icon="📑" stepNumber={2} onEdit={onEdit}>
            <Row
              label="Monthly Rent"
              value={`₹${Number(step3.monthlyRent).toLocaleString("en-IN")}`}
            />
            <Row
              label="Household Bills"
              value={`₹${Number(step3.monthlyHouseholdObligations).toLocaleString("en-IN")}`}
            />
            <Row
              label="Loans / EMIs"
              value={`${step3.liabilities.length} loan(s), ₹${totalEmi.toLocaleString("en-IN")}/mo`}
            />
            <Row
              label="Total Monthly Outflow"
              value={`₹${totalMonthlyOut.toLocaleString("en-IN")}`}
            />
          </SummaryCard>
        )}

        {/* Step 4 */}
        {step4 && (
          <SummaryCard title="Investments" icon="💼" stepNumber={3} onEdit={onEdit}>
            <Row
              label="Asset Types"
              value={step4.assets.length > 0 ? `${step4.assets.length} investment(s)` : "None added"}
            />
            {totalAssets > 0 && (
              <Row
                label="Total Portfolio Value"
                value={`₹${totalAssets.toLocaleString("en-IN")}`}
              />
            )}
          </SummaryCard>
        )}

        {/* Step 5 */}
        {step5 && (
          <SummaryCard title="Money Mindset" icon="🧠" stepNumber={4} onEdit={onEdit}>
            <Row
              label="Confidence"
              value={`${step5.financialConfidence}/5`}
            />
            <Row
              label="Investing Knowledge"
              value={step5.investingKnowledge}
            />
            {[
              step5.hasProcrastinationTendency && "Tends to procrastinate",
              step5.fearOfLoss && "Fear of losing money",
              step5.fearOfComplexity && "Finds finance complex",
              step5.lackOfTime && "No time",
              step5.lackOfTrust && "Trust issues with advisors",
            ]
              .filter(Boolean)
              .map((b, i) => (
                <div key={i} className="text-xs text-amber-600">⚠ {b}</div>
              ))}
          </SummaryCard>
        )}

        {/* Step 6 */}
        {step6 && (
          <SummaryCard title="Goals" icon="🎯" stepNumber={5} onEdit={onEdit}>
            {step6.goals.map((g, i) => (
              <Row key={i} label={g.title} value={g.targetAmount ? `₹${Number(g.targetAmount).toLocaleString("en-IN")}` : "No target set"} />
            ))}
          </SummaryCard>
        )}
      </div>

      {serverError && (
        <p className="text-sm text-destructive text-center">{serverError}</p>
      )}

      <div className="flex justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack} size="lg">
          Back
        </Button>
        <Button
          onClick={handleConfirm}
          size="lg"
          disabled={isLoading}
          className="min-w-44 bg-primary text-primary-foreground"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="mr-2 h-4 w-4" />
          )}
          Confirm & Build My Plan
        </Button>
      </div>
    </div>
  );
}
