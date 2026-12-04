import * as React from "react";
import programsData from "@/data/programs.json";
import { getProgramCardSummaries } from "@/lib/data/program-cards";
import { Reveal } from "./ui/reveal";
import { ProgramsTabs } from "./ProgramsTabs";

export function ProgramsSection() {
  const { section } = programsData;
  const { tabs, programs } = getProgramCardSummaries();

  return (
    <section
      id={section.id}
      className="site-section bg-[var(--bg-alt)] scroll-mt-[72px]"
      aria-labelledby="programs-heading"
    >
      <div className="site-container">
        {/* Section Header */}
        <Reveal className="text-center max-w-[65ch] mx-auto mb-10 lg:mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
            {section.eyebrow}
          </div>
          <h2
            id="programs-heading"
            className="h2 text-[var(--heading)] mb-3 outline-none"
          >
            {section.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
            {section.subtitle}
          </p>
        </Reveal>

        {/* Tabbed Catalog */}
        <ProgramsTabs tabs={tabs} programs={programs} />
      </div>
    </section>
  );
}
