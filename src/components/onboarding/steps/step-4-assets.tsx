"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabeledInput } from "@/components/form";
import { step4Schema, type Step4Data } from "@/lib/validations/onboarding";

type AssetTypeKey =
  | "SAVINGS_ACCOUNT"
  | "FIXED_DEPOSIT"
  | "MUTUAL_FUND"
  | "STOCKS"
  | "REAL_ESTATE"
  | "PPF"
  | "EPF"
  | "NPS"
  | "GOLD"
  | "INSURANCE"
  | "OTHER";

const ASSET_TYPES: {
  type: AssetTypeKey;
  label: string;
  icon: string;
  placeholder: string;
  showContribution?: boolean;
}[] = [
  { type: "SAVINGS_ACCOUNT", label: "Savings Account", icon: "🏦", placeholder: "SBI Savings A/C", showContribution: false },
  { type: "FIXED_DEPOSIT", label: "Fixed Deposit", icon: "🔒", placeholder: "HDFC FD", showContribution: false },
  { type: "MUTUAL_FUND", label: "Mutual Funds / SIP", icon: "📈", placeholder: "Axis Bluechip Fund", showContribution: true },
  { type: "STOCKS", label: "Stocks", icon: "📊", placeholder: "Direct equity", showContribution: false },
  { type: "GOLD", label: "Gold", icon: "🥇", placeholder: "Physical / Digital gold", showContribution: false },
  { type: "PPF", label: "PPF", icon: "📋", placeholder: "Public Provident Fund", showContribution: true },
  { type: "EPF", label: "EPF / PF", icon: "🏛️", placeholder: "Employee PF", showContribution: true },
  { type: "NPS", label: "NPS", icon: "🔵", placeholder: "National Pension System", showContribution: true },
  { type: "INSURANCE", label: "Insurance", icon: "🛡️", placeholder: "LIC / Term Plan", showContribution: true },
  { type: "REAL_ESTATE", label: "Real Estate", icon: "🏠", placeholder: "Flat / Plot", showContribution: false },
  { type: "OTHER", label: "Other", icon: "💰", placeholder: "Other investments", showContribution: false },
];

interface Step4Props {
  defaultValues?: Partial<Step4Data>;
  onNext: (data: Step4Data) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  serverError?: string;
}

export function Step4Assets({
  defaultValues,
  onNext,
  onBack,
  isLoading,
  serverError,
}: Step4Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step4Data>({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      assets: defaultValues?.assets ?? [],
    },
  });

  const assets = watch("assets");
  const [selectedTypes, setSelectedTypes] = useState<Set<AssetTypeKey>>(
    new Set((defaultValues?.assets ?? []).map((a) => a.type as AssetTypeKey))
  );

  function toggleType(typeKey: AssetTypeKey) {
    const next = new Set(selectedTypes);
    if (next.has(typeKey)) {
      next.delete(typeKey);
      const filtered = assets.filter((a) => a.type !== typeKey);
      setValue("assets", filtered);
    } else {
      next.add(typeKey);
      const meta = ASSET_TYPES.find((t) => t.type === typeKey)!;
      setValue("assets", [
        ...assets,
        {
          type: typeKey,
          name: meta.placeholder,
          currentValue: 0,
          monthlyContribution: undefined,
          institutionName: undefined,
        },
      ]);
    }
    setSelectedTypes(next);
  }

  const totalValue = assets.reduce((sum, a) => sum + (Number(a.currentValue) || 0), 0);

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">What have you built so far?</h2>
        <p className="text-muted-foreground text-sm">
          Don&apos;t worry if it&apos;s not much — every financial journey starts somewhere. Select the investments you have.
        </p>
      </div>

      {/* Asset type toggles */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {ASSET_TYPES.map((at) => {
          const isOn = selectedTypes.has(at.type);
          return (
            <button
              key={at.type}
              type="button"
              onClick={() => toggleType(at.type)}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-center transition-all ${
                isOn
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/50"
              }`}
            >
              <span className="text-xl">{at.icon}</span>
              <span className={`text-xs font-medium leading-tight ${isOn ? "text-primary" : "text-foreground"}`}>
                {at.label}
              </span>
            </button>
          );
        })}
      </div>

      {selectedTypes.size === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            No investments yet? That&apos;s okay — tap an investment type above to add it.
          </p>
        </div>
      )}

      {/* Asset detail rows */}
      {ASSET_TYPES.filter((at) => selectedTypes.has(at.type)).map((at) => {
        const assetIndex = assets.findIndex((a) => a.type === at.type);
        if (assetIndex === -1) return null;

        return (
          <div key={at.type} className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{at.icon}</span>
                <span className="font-semibold text-sm">{at.label}</span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => toggleType(at.type)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className={`grid gap-3 ${at.showContribution ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
              <LabeledInput
                label="Name / Description"
                id={`assets.${assetIndex}.name`}
                placeholder={at.placeholder}
                error={errors.assets?.[assetIndex]?.name?.message}
                {...register(`assets.${assetIndex}.name`)}
              />
              <LabeledInput
                label="Current Value (₹)"
                id={`assets.${assetIndex}.currentValue`}
                type="number"
                placeholder="100000"
                error={errors.assets?.[assetIndex]?.currentValue?.message}
                {...register(`assets.${assetIndex}.currentValue`, { valueAsNumber: true })}
              />
              {at.showContribution && (
                <LabeledInput
                  label="Monthly Contribution (₹)"
                  id={`assets.${assetIndex}.monthlyContribution`}
                  type="number"
                  placeholder="5000"
                  error={errors.assets?.[assetIndex]?.monthlyContribution?.message}
                  {...register(`assets.${assetIndex}.monthlyContribution`, { valueAsNumber: true })}
                />
              )}
            </div>
          </div>
        );
      })}

      {totalValue > 0 && (
        <div className="rounded-xl bg-muted/40 border border-border px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total portfolio value</span>
          <span className="text-lg font-bold text-foreground">
            ₹{totalValue.toLocaleString("en-IN")}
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
