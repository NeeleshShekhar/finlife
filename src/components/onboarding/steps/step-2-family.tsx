"use client";

import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabeledInput } from "@/components/form";
import { LabeledTextarea } from "@/components/form/labeled-textarea";
import { RadioCardGroup } from "@/components/form/radio-card-group";
import { step2Schema, type Step2Data } from "@/lib/validations/onboarding";

const MARITAL_OPTIONS = [
  { value: "SINGLE", label: "Single", icon: "🙋" },
  { value: "MARRIED", label: "Married", icon: "💑" },
  { value: "DIVORCED", label: "Divorced", icon: "📃" },
  { value: "WIDOWED", label: "Widowed", icon: "🕊️" },
];

interface Step2Props {
  defaultValues?: Partial<Step2Data>;
  onNext: (data: Step2Data) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  serverError?: string;
}

export function Step2Family({
  defaultValues,
  onNext,
  onBack,
  isLoading,
  serverError,
}: Step2Props) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      maritalStatus: defaultValues?.maritalStatus,
      spouseWorking: defaultValues?.spouseWorking ?? false,
      spouseMonthlyIncome: defaultValues?.spouseMonthlyIncome,
      children: defaultValues?.children ?? [],
      dependentParents: defaultValues?.dependentParents ?? false,
      parentsMonthlyObligation: defaultValues?.parentsMonthlyObligation,
      familyNotes: defaultValues?.familyNotes ?? "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "children",
  });

  const maritalStatus = watch("maritalStatus");
  const isMarried = maritalStatus === "MARRIED";
  const spouseWorking = watch("spouseWorking");
  const dependentParents = watch("dependentParents");

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Tell us about your family</h2>
        <p className="text-muted-foreground text-sm">
          Family context shapes your responsibilities and financial priorities.
        </p>
      </div>

      <Controller
        name="maritalStatus"
        control={control}
        render={({ field }) => (
          <RadioCardGroup
            label="Marital Status"
            options={MARITAL_OPTIONS}
            value={field.value ?? ""}
            onChange={field.onChange}
            error={errors.maritalStatus?.message}
            columns={4}
          />
        )}
      />

      {isMarried && (
        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-4">
          <p className="text-sm font-semibold">About your spouse</p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Is your spouse working?</span>
            <Controller
              name="spouseWorking"
              control={control}
              render={({ field }) => (
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    field.value ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      field.value ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              )}
            />
          </div>
          {spouseWorking && (
            <LabeledInput
              label="Spouse's Monthly Income (₹)"
              id="spouseMonthlyIncome"
              type="number"
              placeholder="50000"
              error={errors.spouseMonthlyIncome?.message}
              {...register("spouseMonthlyIncome", { valueAsNumber: true })}
            />
          )}
        </div>
      )}

      {/* Children */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Children</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ name: "", age: 0 })}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Child
          </Button>
        </div>
        {fields.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No children added yet.</p>
        )}
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-3">
            <div className="flex-1">
              <LabeledInput
                label={`Child ${index + 1} Name`}
                id={`children.${index}.name`}
                placeholder="Arjun"
                error={errors.children?.[index]?.name?.message}
                {...register(`children.${index}.name`)}
              />
            </div>
            <div className="w-24">
              <LabeledInput
                label="Age"
                id={`children.${index}.age`}
                type="number"
                placeholder="5"
                error={errors.children?.[index]?.age?.message}
                {...register(`children.${index}.age`, { valueAsNumber: true })}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="mb-0.5 text-muted-foreground hover:text-destructive"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Dependent Parents */}
      <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium">Do you financially support your parents?</span>
          <Controller
            name="dependentParents"
            control={control}
            render={({ field }) => (
              <button
                type="button"
                onClick={() => field.onChange(!field.value)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  field.value ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    field.value ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            )}
          />
        </div>
        {dependentParents && (
          <LabeledInput
            label="Monthly Support Amount (₹)"
            id="parentsMonthlyObligation"
            type="number"
            placeholder="10000"
            error={errors.parentsMonthlyObligation?.message}
            {...register("parentsMonthlyObligation", { valueAsNumber: true })}
          />
        )}
      </div>

      <LabeledTextarea
        label="Any other family responsibilities? (optional)"
        id="familyNotes"
        placeholder="e.g. sibling's education, family medical needs..."
        error={errors.familyNotes?.message}
        {...register("familyNotes")}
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
