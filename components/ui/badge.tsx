import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#DCFCE7] text-[#14532D] dark:bg-green-900/50 dark:text-green-200",
        secondary: "border-transparent bg-[#DBEAFE] text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/40",
        teal: "border-transparent bg-teal-100 text-[#0D9488] dark:text-teal-400 dark:bg-teal-900/50",
        purple: "border-transparent bg-purple-100 text-[#8B5CF6] dark:text-violet-400 dark:bg-purple-900/50",
        warning: "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
        destructive: "border-transparent bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        outline: "border-[#E2E8F0] bg-white text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
