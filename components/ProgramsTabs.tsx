"use client";

import * as React from "react";
import { CourseCard, type ProgramItem } from "./CourseCard";
import type { ProgramTab } from "@/lib/data/program-cards";

export function ProgramsTabs({
  tabs,
  programs,
}: {
  tabs: ProgramTab[];
  programs: ProgramItem[];
}) {
  const [activeTabId, setActiveTabId] = React.useState<string>("masters");
  const tabListRef = React.useRef<HTMLDivElement>(null);

  // Sync with URL hash (e.g. #programs=masters) on mount and hashchange
  React.useEffect(() => {
    const parseHash = () => {
      const hash = window.location.hash.toLowerCase();
      const match = hash.match(/programs=([a-z-]+)/);
      const targetSlug = match ? match[1] : hash.replace("#", "");
      if (targetSlug && tabs.some((t) => t.id === targetSlug || t.slug === targetSlug)) {
        const found = tabs.find((t) => t.id === targetSlug || t.slug === targetSlug);
        if (found) {
          setActiveTabId(found.id);
        }
      }
    };

    parseHash();
    window.addEventListener("hashchange", parseHash);
    return () => window.removeEventListener("hashchange", parseHash);
  }, [tabs]);

  const handleTabChange = (tabId: string) => {
    setActiveTabId(tabId);
    // Update URL hash without causing page jump
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#programs=${tabId}`);
    }
  };

  // Keyboard navigation: ArrowLeft, ArrowRight, Home, End
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = index;
    const tabCount = tabs.length;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      newIndex = (index + 1) % tabCount;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      newIndex = (index - 1 + tabCount) % tabCount;
    } else if (e.key === "Home") {
      e.preventDefault();
      newIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      newIndex = tabCount - 1;
    } else {
      return;
    }

    const nextTab = tabs[newIndex];
    handleTabChange(nextTab.id);

    // Focus the new tab button
    const buttons = tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[newIndex]?.focus();
  };

  const currentTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const activePrograms = programs.filter((p) => p.level === currentTab.id);

  return (
    <div className="w-full">
      {/* Tab Bar: Horizontally scrollable on mobile with scroll-snap, 44px min-height */}
      <div className="flex items-center justify-center mb-8">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Degree Level Programs"
          className="w-full sm:w-auto flex items-center gap-1.5 p-1.5 bg-[var(--bg-alt)] border border-[var(--border)] rounded-[12px] overflow-x-auto scrollbar-none snap-x snap-mandatory min-h-[44px]"
        >
          {tabs.map((tab, idx) => {
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`flex-1 sm:flex-initial snap-center min-h-[44px] px-5 sm:px-7 py-2.5 rounded-[8px] text-xs sm:text-sm font-bold tracking-tight transition-[background-color,color,box-shadow] duration-200 whitespace-nowrap cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isActive
                    ? "bg-[var(--card)] text-[var(--primary)] shadow-sm border border-[var(--border)]"
                    : "text-[var(--text)] hover:text-[var(--heading)] hover:bg-[var(--card)]/50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen reader live announcement */}
      <div
        aria-live="polite"
        className="text-xs font-semibold text-[var(--text)] mb-6 text-center"
      >
        Showing {activePrograms.length} {currentTab.label.toLowerCase()}
      </div>

      {/* Tab content swap with CSS Grid stacking to reserve height of the tallest panel */}
      <div className="grid grid-cols-1 grid-rows-1 items-start">
        {tabs.map((tab) => {
          const isSelected = tab.id === activeTabId;
          const tabPrograms = programs.filter((p) => p.level === tab.id);

          return (
            <div
              key={tab.id}
              role="tabpanel"
              id={`panel-${tab.id}`}
              aria-labelledby={`tab-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              className={`col-start-1 row-start-1 w-full transition-opacity duration-200 ease-in-out ${
                isSelected
                  ? "opacity-100 visible z-10"
                  : "opacity-0 invisible pointer-events-none -z-10"
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {tabPrograms.map((program) => (
                  <CourseCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
