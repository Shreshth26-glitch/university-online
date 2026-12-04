"use client";

import * as React from "react";
import { PROGRAM_OPTIONS } from "@/lib/data/program-options";

export function ProgramChips() {
  const [activeChip, setActiveChip] = React.useState<string>("");

  const handleChipClick = (chipText: string) => {
    setActiveChip(chipText);
    const normalizedChip = chipText.toLowerCase().replace(/^online\s+/, "");
    const match = PROGRAM_OPTIONS.find(
      (p) =>
        p.shortName.toLowerCase().includes(normalizedChip) ||
        p.name.toLowerCase().includes(normalizedChip) ||
        p.slug.includes(normalizedChip)
    );
    if (match) {
      window.dispatchEvent(
        new CustomEvent("select-program", {
          detail: { programValue: match.slug },
        })
      );
    }
  };

  const chips = [
    "Online MBA",
    "Online MCA",
    "Online BBA",
    "Online BCA",
    "Online BCom",
    "Online MSc",
    "Online MCom",
    "Online MA",
  ];

  return (
    <div className="mb-8">
      <span className="text-xs font-semibold text-[var(--text)] uppercase tracking-wider block mb-2.5">
        Popular Degrees &amp; In-Demand Programs
      </span>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip, idx) => {
          const isSelected = activeChip === chip;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleChipClick(chip)}
              className={`text-xs font-semibold px-3 py-1.5 min-h-[36px] rounded-full transition-all duration-150 cursor-pointer border ${
                isSelected
                  ? "bg-[var(--primary)] text-[var(--primary-contrast)] border-[var(--primary)] shadow-sm"
                  : "bg-[var(--bg)] text-[var(--heading)] border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>
    </div>
  );
}
