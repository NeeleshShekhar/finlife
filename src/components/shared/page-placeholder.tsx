import { type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface PagePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  phase?: string;
}

export function PagePlaceholder({
  icon: Icon,
  title,
  description,
  phase = "Phase 2",
}: PagePlaceholderProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground mt-1">{description}</p>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
            <Icon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">Coming in {phase}</h3>
          <p className="text-sm text-muted-foreground mt-1 text-center max-w-md">
            This module is part of the product roadmap and will be built in an
            upcoming development phase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
