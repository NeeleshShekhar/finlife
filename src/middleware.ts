import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/auth";

// ──────────────────────────────────────────────────────────────────────────────
// Route classification
// ──────────────────────────────────────────────────────────────────────────────

const PUBLIC_ROUTES = ["/", "/login", "/register"];
const ONBOARDING_ROUTE = "/onboarding";
const COOKIE_NAME = "finlife_session";

function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.includes(pathname);
}

function isApiRoute(pathname: string) {
  return pathname.startsWith("/api");
}

function isOnboardingRoute(pathname: string) {
  return pathname.startsWith(ONBOARDING_ROUTE);
}

// ──────────────────────────────────────────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow API routes through
  if (isApiRoute(pathname)) {
    return NextResponse.next();
  }

  // Read session from cookie
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await decrypt(token) : null;

  // ── No session: unauthenticated user ────────────────────────────────────

  if (!session) {
    // Allow public routes
    if (isPublicRoute(pathname)) {
      return NextResponse.next();
    }
    // Everything else → login
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ── Has session, onboarding NOT complete ────────────────────────────────

  if (!session.onboardingCompleted) {
    // Allow onboarding route
    if (isOnboardingRoute(pathname)) {
      return NextResponse.next();
    }
    // Redirect public routes and app routes to onboarding
    if (isPublicRoute(pathname)) {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }
    // Any app route → onboarding
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  // ── Has session, onboarding IS complete ─────────────────────────────────

  // Redirect public routes and onboarding to dashboard
  if (isPublicRoute(pathname) || isOnboardingRoute(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Allow all other routes (app routes)
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all routes except static files and Next.js internals
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
