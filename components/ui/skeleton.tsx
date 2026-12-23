import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-[#E2E8F0]/70 dark:bg-slate-800/70", className)}
    />
  );
}
