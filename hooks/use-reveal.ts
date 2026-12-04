"use client";

import * as React from "react";

export interface UseRevealOptions {
  staggerIndex?: number;
  threshold?: number;
  enabled?: boolean;
}

// Single shared IntersectionObserver instance
let sharedObserver: IntersectionObserver | null = null;
const observerCallbacks = new Map<Element, () => void>();

let cachedPrefersReducedMotion: boolean | null = null;
function getPrefersReducedMotion(): boolean {
  if (cachedPrefersReducedMotion !== null) return cachedPrefersReducedMotion;
  if (typeof window === "undefined" || !window.matchMedia) return false;
  cachedPrefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return cachedPrefersReducedMotion;
}

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cb = observerCallbacks.get(entry.target);
            if (cb) {
              cb();
              observerCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
            }
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -30px 0px",
      }
    );
  }
  return sharedObserver;
}

export function useReveal({
  staggerIndex = 0,
  enabled = true,
}: UseRevealOptions = {}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = React.useState(false);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);

    if (!enabled || getPrefersReducedMotion()) {
      setRevealed(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = getSharedObserver();
    if (!observer) {
      setRevealed(true);
      return;
    }

    observerCallbacks.set(element, () => {
      setRevealed(true);
    });

    observer.observe(element);

    return () => {
      observerCallbacks.delete(element);
      observer.unobserve(element);
    };
  }, [enabled]);

  // Stagger between siblings capped at 6 items (60ms each, max 300ms)
  const cappedIndex = Math.min(Math.max(0, staggerIndex), 5);
  const delayMs = cappedIndex * 60;

  // Before hydration: fully visible (SSR-safe, no flash, zero layout shift)
  if (!isClient || getPrefersReducedMotion()) {
    return {
      ref,
      isRevealed: true,
      style: {},
      className: "",
    };
  }

  return {
    ref,
    isRevealed: revealed,
    style: {
      transitionProperty: "opacity, transform",
      transitionDuration: "400ms",
      transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      transitionDelay: revealed ? `${delayMs}ms` : "0ms",
      transform: revealed ? "translateY(0)" : "translateY(16px)",
      opacity: revealed ? 1 : 0,
    },
    className: "will-change-[transform,opacity]",
  };
}
