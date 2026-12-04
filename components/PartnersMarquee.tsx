import * as React from "react";
import partnersData from "@/data/partners.json";
import { Reveal } from "./ui/reveal";
import { Building2 } from "lucide-react";

export function PartnersMarquee() {
  const { section, partners } = partnersData;

  return (
    <section
      id={section.id}
      className="site-section bg-[var(--bg)] scroll-mt-[72px] overflow-hidden"
      aria-labelledby="partners-heading"
    >
      <div className="site-container">
        {/* Section Heading */}
        <Reveal className="text-center max-w-[65ch] mx-auto mb-10 lg:mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
            {section.eyebrow}
          </div>
          <h2
            id="partners-heading"
            className="h2 text-[var(--heading)] mb-3 outline-none"
          >
            {section.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
            {section.subtitle}
          </p>
        </Reveal>
      </div>

      {/* Marquee Track Container: Clipped & Edge-faded */}
      <div className="w-full overflow-hidden mask-marquee py-4">
        <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent z-10" aria-hidden="true" />
        <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent z-10" aria-hidden="true" />
        {/* Animated Row (switches to wrapped static grid on prefers-reduced-motion) */}
        <div className="animate-marquee flex items-center gap-4 sm:gap-6 motion-reduce:hidden">
          {/* Primary List: Fully accessible */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            {partners.map((partner) => (
              <div
                key={`primary-${partner.id}`}
                tabIndex={0}
                className="w-[170px] sm:w-[200px] h-[72px] sm:h-[80px] shrink-0 bg-[var(--card)] border border-[var(--border)] rounded-[8px] px-4 py-2 flex flex-col items-center justify-center text-center transition-all duration-150 grayscale opacity-75 hover:grayscale-0 hover:opacity-100 hover:border-[var(--primary)] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[var(--primary)] cursor-default select-none"
                aria-label={`${partner.name} - ${partner.category}`}
              >
                <span className="text-sm font-bold text-[var(--heading)] tracking-tight line-clamp-1">
                  {partner.name}
                </span>
                <span className="text-[10px] text-[var(--text)] tracking-normal line-clamp-1 mt-0.5">
                  {partner.category}
                </span>
              </div>
            ))}
          </div>

          {/* Duplicated List: Marked aria-hidden so screen readers do not read duplicates */}
          <div
            className="flex items-center gap-4 sm:gap-6 shrink-0"
            aria-hidden="true"
          >
            {partners.map((partner) => (
              <div
                key={`dup-${partner.id}`}
                className="w-[170px] sm:w-[200px] h-[72px] sm:h-[80px] shrink-0 bg-[var(--card)] border border-[var(--border)] rounded-[8px] px-4 py-2 flex flex-col items-center justify-center text-center transition-all duration-150 grayscale opacity-75 hover:grayscale-0 hover:opacity-100 hover:border-[var(--primary)] hover:shadow-sm select-none"
              >
                <span className="text-sm font-bold text-[var(--heading)] tracking-tight line-clamp-1">
                  {partner.name}
                </span>
                <span className="text-[10px] text-[var(--text)] tracking-normal line-clamp-1 mt-0.5">
                  {partner.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Static Wrapped Grid strictly for prefers-reduced-motion */}
        <div className="hidden motion-reduce:grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 site-container">
          {partners.map((partner) => (
            <div
              key={`reduced-${partner.id}`}
              className="h-[72px] bg-[var(--card)] border border-[var(--border)] rounded-[8px] p-3 flex flex-col items-center justify-center text-center"
            >
              <span className="text-sm font-bold text-[var(--heading)]">
                {partner.name}
              </span>
              <span className="text-[10px] text-[var(--text)] line-clamp-1">
                {partner.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
