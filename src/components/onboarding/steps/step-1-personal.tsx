"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabeledInput } from "@/components/form";
import { RadioCardGroup } from "@/components/form/radio-card-group";
import { step1Schema, type Step1Data } from "@/lib/validations/onboarding";

const OCCUPATION_OPTIONS = [
  { value: "SALARIED", label: "Salaried", icon: "💼", description: "Full-time employee" },
  { value: "SELF_EMPLOYED", label: "Self-Employed", icon: "🧑‍💻", description: "Freelancer / consultant" },
  { value: "BUSINESS", label: "Business Owner", icon: "🏢", description: "Own a business" },
  { value: "FREELANCE", label: "Freelance", icon: "🎯", description: "Project-based work" },
  { value: "STUDENT", label: "Student", icon: "🎓", description: "Currently studying" },
  { value: "RETIRED", label: "Retired", icon: "🌴", description: "No longer working" },
];

interface Step1Props {
  defaultValues?: Partial<Step1Data>;
  initialName?: string;
  onNext: (data: Step1Data) => Promise<void>;
  isLoading?: boolean;
  serverError?: string;
}

export function Step1Personal({
  defaultValues,
  initialName,
  onNext,
  isLoading,
  serverError,
}: Step1Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      name: defaultValues?.name ?? initialName ?? "",
      age: defaultValues?.age,
      city: defaultValues?.city ?? "",
      occupation: defaultValues?.occupation ?? "",
      occupationType: defaultValues?.occupationType,
      monthlyIncome: defaultValues?.monthlyIncome,
      sideIncome: defaultValues?.sideIncome,
    },
  });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Tell us about yourself</h2>
        <p className="text-muted-foreground text-sm">
          This helps us understand your financial starting point and personalise your plan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LabeledInput
          label="Full Name"
          id="name"
          placeholder="Rahul Sharma"
          error={errors.name?.message}
          {...register("name")}
        />
        <LabeledInput
          label="Age"
          id="age"
          type="number"
          placeholder="30"
          error={errors.age?.message}
          {...register("age", { valueAsNumber: true })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LabeledInput
          label="City"
          id="city"
          placeholder="Mumbai"
          error={errors.city?.message}
          {...register("city")}
        />
        <LabeledInput
          label="Occupation / Role"
          id="occupation"
          placeholder="Software Engineer"
          error={errors.occupation?.message}
          {...register("occupation")}
        />
      </div>

      <Controller
        name="occupationType"
        control={control}
        render={({ field }) => (
          <RadioCardGroup
            label="Employment Type"
            options={OCCUPATION_OPTIONS}
            value={field.value ?? ""}
            onChange={field.onChange}
            error={errors.occupationType?.message}
            columns={3}
          />
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LabeledInput
          label="Monthly Income (₹)"
          id="monthlyIncome"
          type="number"
          placeholder="75000"
          error={errors.monthlyIncome?.message}
          {...register("monthlyIncome", { valueAsNumber: true })}
        />
        <LabeledInput
          label="Side / Freelance Income (₹)"
          id="sideIncome"
          type="number"
          placeholder="0 — optional"
          error={errors.sideIncome?.message}
          {...register("sideIncome", { valueAsNumber: true })}
        />
      </div>

      {serverError && (
        <p className="text-sm text-destructive text-center">{serverError}</p>
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" size="lg" disabled={isLoading} className="min-w-36">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save & Continue
        </Button>
      </div>
    </form>
  );
}
