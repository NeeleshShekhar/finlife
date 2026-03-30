import { APP_NAME } from "@/lib/constants/app";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center border-b border-border px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
            F
          </div>
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>
      </header>
      <main className="flex flex-1 justify-center p-6 pt-8">
        <div className="w-full max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
