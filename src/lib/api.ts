import { NextResponse } from "next/server";

// ──────────────────────────────────────────────────────────────────────────────
// Consistent API response helpers
// ──────────────────────────────────────────────────────────────────────────────

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}
