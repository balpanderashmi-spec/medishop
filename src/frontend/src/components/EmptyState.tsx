import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import { PackageSearch } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon = PackageSearch,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 gap-4 text-center"
      data-ocid="empty_state"
    >
      <div className="rounded-full bg-muted p-5">
        <Icon className="h-9 w-9 text-muted-foreground" />
      </div>
      <div className="space-y-1.5">
        <h3 className="font-display font-semibold text-lg text-foreground">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground max-w-sm">
            {description}
          </p>
        )}
      </div>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="mt-1"
          data-ocid="empty_state.button"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
