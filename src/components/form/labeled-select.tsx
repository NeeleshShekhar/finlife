"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// ──────────────────────────────────────────────────────────────────────────────
// Lightweight select — uses native <select> styled to match shadcn Input.
// Replaced with a shadcn Select when richer UX is needed.
// ──────────────────────────────────────────────────────────────────────────────

interface SelectOption {
  value: string;
  label: string;
}

interface LabeledSelectProps extends React.ComponentProps<"select"> {
  label: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const LabeledSelect = React.forwardRef<
  HTMLSelectElement,
  LabeledSelectProps
>(({ label, error, id, options, placeholder, className, ...props }, ref) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive",
          className
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
});

LabeledSelect.displayName = "LabeledSelect";
