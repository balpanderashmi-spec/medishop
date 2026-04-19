import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

const sizeMap = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
};

export function LoadingSpinner({
  message = "Loading...",
  size = "md",
  fullScreen = false,
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-50"
        data-ocid="loading_state"
      >
        <Loader2
          className={`${sizeMap[size]} animate-spin text-primary mb-3`}
        />
        <p className="text-sm text-muted-foreground font-body">{message}</p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center justify-center py-16 gap-3"
      data-ocid="loading_state"
    >
      <Loader2 className={`${sizeMap[size]} animate-spin text-primary`} />
      <p className="text-sm text-muted-foreground font-body">{message}</p>
    </div>
  );
}
