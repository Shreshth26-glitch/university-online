import * as React from "react";
import siteData from "@/data/site.json";
import { CardBlock } from "./ui/card-block";
import { Reveal } from "./ui/reveal";

export function RankingsSection() {
  const { rankingsSection } = siteData;

  if (!rankingsSection) return null;

  return (
    <section
      id={rankingsSection.sectionId}
      className="site-section bg-[var(--bg)] scroll-mt-[72px]"
      aria-labelledby="rankings-heading"
    >
      <div className="site-container">
        {/* Section Header */}
        <Reveal className="text-center max-w-[65ch] mx-auto mb-12 lg:mb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
            {rankingsSection.eyebrow}
          </div>
          <h2
            id="rankings-heading"
            className="h2 text-[var(--heading)] mb-3 outline-none"
          >
            {rankingsSection.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
            {rankingsSection.subtitle}
          </p>
        </Reveal>

        {/* Responsive Grid: 1 col on 360, 2 col from 480, 3 col from 900, 4 col from 1200 */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 min-[1200px]:grid-cols-4 gap-6 items-stretch">
          {rankingsSection.cards.map((card, idx) => (
            <Reveal
              key={card.id || idx}
              staggerIndex={idx % 6}
              className="h-full flex flex-col"
            >
              <CardBlock
                variant="stat"
                logoPlaceholder={card.logoText}
                stat={card.stat}
                title={card.title}
                description={card.description}
                className="h-full"
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
