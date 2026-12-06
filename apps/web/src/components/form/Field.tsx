import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// =========================
// FIELD
// =========================
// Label, the input, then help or error text. Errors are linked with aria-describedby.
export function Field({
  id,
  label,
  help,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : (
        help && (
          <p id={`${id}-msg`} className="text-xs text-muted-foreground">
            {help}
          </p>
        )
      )}
    </div>
  );
}

// Big touch-friendly input style used across forms
export const bigInput = "h-12 rounded-lg bg-card px-3 text-base";
