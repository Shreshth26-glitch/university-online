"use client";

import * as React from "react";

export interface UseRevealOptions {
  staggerIndex?: number;
  threshold?: number;
  enabled?: boolean;
}

let sharedObserver: IntersectionObserver | null = null;
const observerHandlers = new Map<
  Element,
  (isIntersecting: boolean) => void
>();

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const handler = observerHandlers.get(entry.target);
          if (handler) {
            handler(entry.isIntersecting);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -24px 0px",
      }
    );
  }
  return sharedObserver;
}

/**
 * Scroll-reveal hook that defers IntersectionObserver attachment until first scroll
 * so off-screen content-visibility: auto sections are never forced to lay out on initial load.
 */
export function useReveal({
  staggerIndex = 0,
  enabled = true,
}: UseRevealOptions = {}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const cappedIndex = Math.min(Math.max(0, staggerIndex), 5);
  const delayMs = cappedIndex * 60;

  React.useEffect(() => {
    const element = ref.current;
    if (!element || !enabled || getPrefersReducedMotion()) return;

    const armObserver = () => {
      const observer = getSharedObserver();
      if (!observer) return;

      let initialized = false;

      observerHandlers.set(element, (isIntersecting) => {
        if (!initialized) {
          initialized = true;
          if (isIntersecting) {
            observerHandlers.delete(element);
            observer.unobserve(element);
            return;
          }
          element.style.opacity = "0";
          element.style.transform = "translateY(16px)";
          element.style.transitionProperty = "opacity, transform";
          element.style.transitionDuration = "400ms";
          element.style.transitionTimingFunction =
            "cubic-bezier(0.16, 1, 0.3, 1)";
          element.style.transitionDelay = `${delayMs}ms`;
          return;
        }

        if (isIntersecting) {
          element.style.opacity = "1";
          element.style.transform = "translateY(0)";
          observerHandlers.delete(element);
          observer.unobserve(element);
        }
      });

      observer.observe(element);
    };

    window.addEventListener("scroll", armObserver, { once: true, passive: true });

    return () => {
      window.removeEventListener("scroll", armObserver);
      observerHandlers.delete(element);
      sharedObserver?.unobserve(element);
    };
  }, [enabled, delayMs]);

  return {
    ref,
    isRevealed: true,
    style: {} as React.CSSProperties,
    className: "",
  };
}
