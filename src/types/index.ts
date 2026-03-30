// ──────────────────────────────────────
// Shared application types
// ──────────────────────────────────────

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  description?: string;
  disabled?: boolean;
}

// Re-export session type from auth lib for convenience
export type { SessionPayload } from "@/lib/auth";
