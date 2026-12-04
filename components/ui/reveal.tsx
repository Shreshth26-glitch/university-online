"use client";

import * as React from "react";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  staggerIndex?: number;
  threshold?: number;
  as?: React.ElementType;
}

export function Reveal({
  children,
  staggerIndex = 0,
  threshold = 0.15,
  className,
  as: Component = "div",
  style,
  ...props
}: RevealProps) {
  const { ref, style: revealStyle, className: revealClass } = useReveal({
    staggerIndex,
    threshold,
  });

  return (
    <Component
      ref={ref}
      style={{ ...revealStyle, ...style }}
      className={cn(revealClass, className)}
      {...props}
    >
      {children}
    </Component>
  );
}
