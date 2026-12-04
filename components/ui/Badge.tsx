import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "tint" | "default" | "outline";
}

export const Badge = ({
  className,
  variant = "tint",
  children,
  ...props
}: BadgeProps) => {
  const baseStyles =
    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase transition-[transform,opacity] duration-200 select-none";

  const variantStyles = {
    tint: "bg-[var(--tint)] text-[var(--primary)] border border-[var(--border)]",
    default: "bg-[var(--bg-alt)] text-[var(--heading)] border border-[var(--border)]",
    outline: "bg-transparent text-[var(--text)] border border-[var(--border)]",
  };

  return (
    <span className={cn(baseStyles, variantStyles[variant], className)} {...props}>
      {children}
    </span>
  );
};

