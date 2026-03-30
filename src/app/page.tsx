import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants/app";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center text-center max-w-2xl">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-2xl font-bold mb-8">
          F
        </div>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {APP_NAME}
        </h1>

        <p className="mt-4 text-lg text-muted-foreground max-w-lg">
          {APP_DESCRIPTION}. Understand your life, plan your finances, and take
          action — all in one place.
        </p>

        <div className="mt-8 flex gap-4">
          <Link href="/login">
            <Button size="lg">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              Create Account
            </Button>
          </Link>
        </div>

        <p className="mt-12 text-xs text-muted-foreground">
          Hackathon MVP — Not a production financial product
        </p>
      </div>
    </div>
  );
}
