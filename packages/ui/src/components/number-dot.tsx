import { cn } from "../lib/utils";

interface NumberDotProps {
  count: number;
  className?: string;
}

export function NumberDot({ count, className }: NumberDotProps) {
  if (count <= 0) return null;

  return (
    <span
      data-slot="number-dot"
      className={cn(
        "ml-1.5 inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-muted-foreground/10 px-1 text-sm font-medium text-muted-foreground tabular-nums",
        className,
      )}
    >
      {count}
    </span>
  );
}
