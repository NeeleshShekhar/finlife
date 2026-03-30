"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";

export interface CheckboxCardOption {
  value: string;
  label: string;
  description?: string;
  icon?: string; // emoji
}

interface CheckboxCardGroupProps {
  label?: string;
  options: CheckboxCardOption[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  columns?: 2 | 3 | 4;
}

export function CheckboxCardGroup({
  label,
  options,
  value,
  onChange,
  error,
  columns = 3,
}: CheckboxCardGroupProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
  }[columns];

  function toggle(opt: string) {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  }

  return (
    <div className="space-y-3">
      {label && (
        <Label className="text-sm font-medium text-foreground">{label}</Label>
      )}
      <div className={cn("grid gap-3", gridCols)}>
        {options.map((opt) => {
          const isSelected = value.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => toggle(opt.value)}
              className={cn(
                "relative flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-all duration-150 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card"
              )}
            >
              {isSelected && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" />
                </span>
              )}
              {opt.icon && (
                <span className="text-2xl leading-none">{opt.icon}</span>
              )}
              <span
                className={cn(
                  "text-sm font-semibold pr-4",
                  isSelected ? "text-primary" : "text-foreground"
                )}
              >
                {opt.label}
              </span>
              {opt.description && (
                <span className="text-xs text-muted-foreground leading-snug">
                  {opt.description}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
