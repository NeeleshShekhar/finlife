"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

export interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
  icon?: string; // emoji or short text
}

interface RadioCardGroupProps {
  label?: string;
  options: RadioCardOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  columns?: 2 | 3 | 4;
}

export function RadioCardGroup({
  label,
  options,
  value,
  onChange,
  error,
  columns = 3,
}: RadioCardGroupProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
  }[columns];

  return (
    <div className="space-y-3">
      {label && (
        <Label className="text-sm font-medium text-foreground">{label}</Label>
      )}
      <div className={cn("grid gap-3", gridCols)}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-all duration-150 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card"
              )}
            >
              {opt.icon && (
                <span className="text-2xl leading-none">{opt.icon}</span>
              )}
              <span
                className={cn(
                  "text-sm font-semibold",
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
