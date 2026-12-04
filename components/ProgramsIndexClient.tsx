"use client";

import * as React from "react";
import { CourseCard, type ProgramItem } from "./CourseCard";
import type { ProgramTab } from "@/lib/data/program-cards";

export function ProgramsIndexClient({
  tabs,
  programs,
}: {
  tabs: ProgramTab[];
  programs: ProgramItem[];
}) {
  const filterOptions = [
    { id: "all", label: "All Programs" },
    ...tabs.map((t) => ({ id: t.id, label: t.label })),
  ];

  const [selectedLevel, setSelectedLevel] = React.useState<string>("all");

  const filteredPrograms =
    selectedLevel === "all"
      ? programs
      : programs.filter((p) => p.level === selectedLevel);

  return (
    <div className="space-y-8">
      {/* Accessible Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)] mr-2 shrink-0">
          Filter by Level:
        </span>
        {filterOptions.map((opt) => {
          const isActive = selectedLevel === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedLevel(opt.id)}
              aria-pressed={isActive}
              className={`min-h-[44px] px-4 py-2 rounded-[8px] text-xs sm:text-sm font-bold whitespace-nowrap transition-colors duration-150 border cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)] ${
                isActive
                  ? "bg-[var(--primary)] text-[var(--primary-contrast)] border-[var(--primary)] shadow-xs"
                  : "bg-[var(--card)] text-[var(--heading)] border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="text-xs font-semibold text-[var(--text)]">
        Showing {filteredPrograms.length} programs
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredPrograms.map((program) => (
          <CourseCard key={program.id} program={program} />
        ))}
      </div>
    </div>
  );
}
