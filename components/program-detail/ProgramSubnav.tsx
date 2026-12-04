"use client";

import * as React from "react";

const subnavItems = [
  { id: "overview", label: "Overview" },
  { id: "curriculum", label: "Curriculum" },
  { id: "fees", label: "Fees" },
  { id: "admission", label: "Admission" },
  { id: "careers", label: "Careers" },
  { id: "faq", label: "FAQ" },
];

export function ProgramSubnav() {
  const [activeId, setActiveId] = React.useState<string>("overview");
  const navRef = React.useRef<HTMLDivElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const buttonRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({});

  // Keep active tab centered horizontally inside mobile scroll container
  const centerActiveTab = React.useCallback((id: string) => {
    const scroller = scrollerRef.current;
    const btn = buttonRefs.current[id];
    if (!scroller || !btn) return;

    // Only horizontally scroll if overflowing
    if (scroller.scrollWidth > scroller.clientWidth) {
      const targetLeft =
        btn.offsetLeft - scroller.clientWidth / 2 + btn.offsetWidth / 2;
      scroller.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }, []);

  React.useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const startObserving = () => {
      const sections = subnavItems
        .map((item) => document.getElementById(item.id))
        .filter((el): el is HTMLElement => el !== null);

      if (sections.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(entry.target.id);
              centerActiveTab(entry.target.id);
            }
          });
        },
        {
          rootMargin: "-25% 0px -65% 0px",
          threshold: 0,
        }
      );

      sections.forEach((sec) => observer?.observe(sec));
    };

    window.addEventListener("scroll", startObserving, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", startObserving);
      observer?.disconnect();
    };
  }, [centerActiveTab]);

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    const headerEl = document.querySelector("header");
    const subnavEl = navRef.current;
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72;
    const subnavHeight = subnavEl ? subnavEl.getBoundingClientRect().height : 52;
    const totalOffset = headerHeight + subnavHeight + 16;

    const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: Math.max(0, elementTop - totalOffset),
      behavior: "smooth",
    });

    const heading = targetEl.querySelector("h2") || targetEl;
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      setTimeout(() => {
        heading.focus({ preventScroll: true });
      }, 450);
    }

    setActiveId(targetId);
    centerActiveTab(targetId);
    window.history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <div
      ref={navRef}
      id="program-subnav"
      className="sticky top-[72px] lg:top-[108px] z-30 w-full bg-[var(--bg)]/95 backdrop-blur-xs border-b border-[var(--border)] shadow-2xs"
    >
      <nav aria-label="Course Sections" className="site-container">
        <div
          ref={scrollerRef}
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-1.5"
        >
          {subnavItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  buttonRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                onClick={(e) => handleClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`min-h-[44px] px-3.5 sm:px-4 rounded-[8px] text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isActive
                    ? "bg-[var(--tint)] text-[var(--primary)]"
                    : "text-[var(--text)] hover:text-[var(--heading)] hover:bg-[var(--bg-alt)]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
