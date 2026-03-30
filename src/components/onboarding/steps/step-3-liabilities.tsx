"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabeledInput } from "@/components/form";
import { LabeledSelect } from "@/components/form";
import { step3Schema, type Step3Data } from "@/lib/validations/onboarding";

const LIABILITY_TYPE_OPTIONS = [
  { value: "HOME_LOAN", label: "Home Loan" },
  { value: "CAR_LOAN", label: "Car Loan" },
  { value: "PERSONAL_LOAN", label: "Personal Loan" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "EDUCATION_LOAN", label: "Education Loan" },
  { value: "OTHER", label: "Other" },
];

interface Step3Props {
  defaultValues?: Partial<Step3Data>;
  onNext: (data: Step3Data) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  serverError?: string;
}

export function Step3Liabilities({
  defaultValues,
  onNext,
  onBack,
  isLoading,
  serverError,
}: Step3Props) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      monthlyRent: defaultValues?.monthlyRent ?? 0,
      monthlyHouseholdObligations: defaultValues?.monthlyHouseholdObligations ?? 0,
      liabilities: defaultValues?.liabilities ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "liabilities",
  });

  const liabilities = watch("liabilities");
  const rent = watch("monthlyRent") ?? 0;
  const household = watch("monthlyHouseholdObligations") ?? 0;
  const totalEmi = liabilities.reduce((sum, l) => sum + (Number(l.emiAmount) || 0), 0);
  const totalMonthly = Number(rent) + Number(household) + totalEmi;

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">What do you owe each month?</h2>
        <p className="text-muted-foreground text-sm">
          Understanding your obligations helps us calculate how much you can actually save and invest.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LabeledInput
          label="Monthly Rent (₹)"
          id="monthlyRent"
          type="number"
          placeholder="0"
          error={errors.monthlyRent?.message}
          {...register("monthlyRent", { valueAsNumber: true })}
        />
        <LabeledInput
          label="Monthly Household Bills (₹)"
          id="monthlyHouseholdObligations"
          type="number"
          placeholder="Groceries, utilities, bills..."
          error={errors.monthlyHouseholdObligations?.message}
          {...register("monthlyHouseholdObligations", { valueAsNumber: true })}
        />
      </div>

      {/* Loans / EMIs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Loans & EMIs</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({
                type: "PERSONAL_LOAN",
                name: "",
                principalAmount: 0,
                outstandingAmount: 0,
                emiAmount: 0,
              })
            }
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Loan
          </Button>
        </div>

        {fields.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
            <p className="text-sm text-muted-foreground">No loans or EMIs? Great — you&apos;re debt-free!</p>
          </div>
        )}

        {fields.map((field, index) => (
          <div key={field.id} className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">Loan {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => remove(index)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <LabeledSelect
                label="Loan Type"
                id={`liabilities.${index}.type`}
                options={LIABILITY_TYPE_OPTIONS}
                error={errors.liabilities?.[index]?.type?.message}
                {...register(`liabilities.${index}.type`)}
              />
              <LabeledInput
                label="Lender / Name"
                id={`liabilities.${index}.name`}
                placeholder="HDFC Home Loan"
                error={errors.liabilities?.[index]?.name?.message}
                {...register(`liabilities.${index}.name`)}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <LabeledInput
                label="Principal (₹)"
                id={`liabilities.${index}.principalAmount`}
                type="number"
                placeholder="5000000"
                error={errors.liabilities?.[index]?.principalAmount?.message}
                {...register(`liabilities.${index}.principalAmount`, { valueAsNumber: true })}
              />
              <LabeledInput
                label="Outstanding (₹)"
                id={`liabilities.${index}.outstandingAmount`}
                type="number"
                placeholder="3500000"
                error={errors.liabilities?.[index]?.outstandingAmount?.message}
                {...register(`liabilities.${index}.outstandingAmount`, { valueAsNumber: true })}
              />
              <LabeledInput
                label="Monthly EMI (₹)"
                id={`liabilities.${index}.emiAmount`}
                type="number"
                placeholder="35000"
                error={errors.liabilities?.[index]?.emiAmount?.message}
                {...register(`liabilities.${index}.emiAmount`, { valueAsNumber: true })}
              />
              <LabeledInput
                label="Months Left"
                id={`liabilities.${index}.tenureMonthsRemaining`}
                type="number"
                placeholder="180"
                error={errors.liabilities?.[index]?.tenureMonthsRemaining?.message}
                {...register(`liabilities.${index}.tenureMonthsRemaining`, { valueAsNumber: true })}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Live total */}
      {totalMonthly > 0 && (
        <div className="rounded-xl bg-muted/40 border border-border px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total monthly outflow</span>
          <span className="text-lg font-bold text-foreground">
            ₹{totalMonthly.toLocaleString("en-IN")}
          </span>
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
