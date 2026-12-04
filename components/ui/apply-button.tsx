"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buildApplyUrl, trackApplyClick } from "@/lib/apply";

export interface ApplyNowButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  programValue?: string;
  programSlug?: string;
  programName?: string;
  section?: string;
  lockProgram?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "outline" | "ghost";
}

export function ApplyNowButton({
  children = "Apply Now",
  programValue,
  programSlug,
  programName,
  section = "general",
  size = "md",
  variant = "primary",
  className,
  onClick,
  ...props
}: ApplyNowButtonProps) {
  const targetSlug = programSlug || programValue;
  const href = buildApplyUrl(targetSlug);

  const baseStyles =
    "inline-flex items-center justify-center font-semibold rounded-[8px] transition-[transform,opacity] duration-100 ease-in-out cursor-pointer select-none active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

  const variantStyles = {
    primary:
      "bg-[var(--primary)] text-[var(--primary-contrast)] hover:opacity-90 shadow-sm",
    secondary:
      "bg-[var(--bg-alt)] text-[var(--heading)] border border-[var(--border)] hover:opacity-85",
    outline:
      "bg-transparent text-[var(--heading)] border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
    ghost:
      "bg-transparent text-[var(--heading)] hover:text-[var(--primary)] hover:opacity-80",
  };

  const sizeStyles = {
    sm: "h-9 px-3 text-sm min-h-[36px]",
    md: "h-11 px-5 text-base min-h-[44px]",
    lg: "h-12 px-7 text-base min-h-[48px]",
  };

  return (
    <Link
      href={href}
      onClick={(e) => {
        trackApplyClick({
          program: targetSlug || programName || "general",
          programSlug: targetSlug,
          section,
        });
        onClick?.(e);
      }}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </Link>
  );
}
