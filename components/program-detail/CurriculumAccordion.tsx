"use client";

import * as React from "react";
import { ChevronDown, BookOpen } from "lucide-react";

export interface CurriculumSemester {
  semester: string;
  title: string;
  subjects: string[];
}

interface CurriculumAccordionProps {
  curriculum: CurriculumSemester[];
}

export function CurriculumAccordion({ curriculum }: CurriculumAccordionProps) {
  // First semester opens by default
  const [openIndices, setOpenIndices] = React.useState<number[]>([0]);

  const isAllExpanded = openIndices.length === curriculum.length;

  const toggleSemester = (idx: number) => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    setOpenIndices((prev) => {
      const alreadyOpen = prev.includes(idx);
      if (isMobile) {
        // Mobile: only one open at a time
        return alreadyOpen ? [] : [idx];
      }
      // Desktop: multiple allowed open
      return alreadyOpen ? prev.filter((i) => i !== idx) : [...prev, idx];
    });
  };

  const toggleExpandAllDesktop = () => {
    if (isAllExpanded) {
      setOpenIndices([]);
    } else {
      setOpenIndices(curriculum.map((_, i) => i));
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop Expand All Toggle */}
      <div className="hidden md:flex items-center justify-end">
        <button
          type="button"
          onClick={toggleExpandAllDesktop}
          className="min-h-[44px] px-4 py-2 rounded-[8px] text-xs font-semibold border border-[var(--border)] bg-[var(--card)] text-[var(--heading)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
        >
          {isAllExpanded ? "Collapse all semesters" : "Expand all semesters"}
        </button>
      </div>

      {/* Accordion Items */}
      <div className="space-y-3">
        {curriculum.map((sem, idx) => {
          const isOpen = openIndices.includes(idx);
          const panelId = `curriculum-panel-${idx}`;
          const triggerId = `curriculum-trigger-${idx}`;

          return (
            <div
              key={sem.semester}
              className={`bg-[var(--card)] rounded-[12px] border transition-colors ${
                isOpen ? "border-[var(--primary)]/50" : "border-[var(--border)]"
              }`}
            >
              <h3 className="m-0">
                <button
                  id={triggerId}
                  type="button"
                  onClick={() => toggleSemester(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-[12px] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-[6px] bg-[var(--tint)] text-[var(--primary)]">
                      {sem.semester}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[var(--heading)] tracking-tight">
                      {sem.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--primary)] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              {/* Smooth height transition via CSS grid-rows */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-5 pt-2 border-t border-[var(--border)]">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {sem.subjects.map((subject, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text)] p-2.5 rounded-[8px] bg-[var(--bg-alt)] border border-[var(--border)]/60"
                        >
                          <BookOpen
                            className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{subject}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
