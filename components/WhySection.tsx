import * as React from "react";
import siteData from "@/data/site.json";
import { CardBlock } from "./ui/card-block";
import { Reveal } from "./ui/reveal";
import {
  Award,
  BookOpen,
  Sparkles,
  Briefcase,
  CreditCard,
  Users,
} from "lucide-react";

const whyIconMap = {
  Award,
  BookOpen,
  Sparkles,
  Briefcase,
  CreditCard,
  Users,
};

export function WhySection() {
  const { whySection } = siteData;

  if (!whySection) return null;

  return (
    <section
      id={whySection.sectionId}
      className="site-section bg-[var(--bg-alt)] scroll-mt-[72px]"
      aria-labelledby="why-heading"
    >
      <div className="site-container">
        {/* Section Header */}
        <Reveal className="text-center max-w-[65ch] mx-auto mb-12 lg:mb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
            {whySection.eyebrow}
          </div>
          <h2
            id="why-heading"
            className="h2 text-[var(--heading)] mb-3 outline-none"
          >
            {whySection.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
            {whySection.subtitle}
          </p>
        </Reveal>

        {/* 6 Icon Cards Grid: 1 col on mobile, 2 on tablet, 3 on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {whySection.cards.map((card, idx) => {
            const IconComponent =
              whyIconMap[card.icon as keyof typeof whyIconMap] || Award;

            return (
              <Reveal
                key={card.id || idx}
                staggerIndex={idx % 6}
                className="h-full flex flex-col"
              >
                <CardBlock
                  variant="icon"
                  title={card.title}
                  description={card.description}
                  icon={<IconComponent className="w-6 h-6 text-[var(--primary)]" />}
                  className="h-full"
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
