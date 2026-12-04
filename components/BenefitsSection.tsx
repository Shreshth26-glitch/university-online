import * as React from "react";
import siteData from "@/data/site.json";
import { CardBlock } from "./ui/card-block";
import { Reveal } from "./ui/reveal";
import { EnquireButton } from "./ui/enquire-button";
import {
  Laptop,
  Video,
  Terminal,
  ShieldCheck,
  UserCheck,
  Building,
  ArrowRight,
} from "lucide-react";

const benefitIconMap = {
  Laptop,
  Video,
  Terminal,
  ShieldCheck,
  UserCheck,
  Building,
};

export function BenefitsSection() {
  const { benefitsSection } = siteData;

  if (!benefitsSection) return null;

  return (
    <section
      id={benefitsSection.sectionId}
      className="site-section bg-[var(--bg)] scroll-mt-[72px]"
      aria-labelledby="benefits-heading"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Desktop Sticky Header Block / Mobile Normal Header */}
          <div className="lg:col-span-5 lg:sticky lg:top-[96px] self-start space-y-4">
            <Reveal>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
                {benefitsSection.eyebrow}
              </div>
              <h2
                id="benefits-heading"
                className="h2 text-[var(--heading)] mb-3 outline-none"
              >
                {benefitsSection.title}
              </h2>
              <p className="text-base text-[var(--text)] leading-relaxed mb-6">
                {benefitsSection.subtitle}
              </p>
              <EnquireButton
                size="lg"
                section="benefits"
                className="inline-flex items-center gap-2 group"
              >
                <span>{benefitsSection.ctaText || "Enquire Now"}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </EnquireButton>
            </Reveal>
          </div>

          {/* Right Column: Six Benefit Items in a 2-Column Grid on Tablet/Desktop */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
            {benefitsSection.items.map((item, idx) => {
              const IconComponent =
                benefitIconMap[item.icon as keyof typeof benefitIconMap] ||
                Laptop;

              return (
                <Reveal
                  key={item.id || idx}
                  staggerIndex={idx % 6}
                  className="h-full flex flex-col"
                >
                  <CardBlock
                    variant="plain"
                    title={item.title}
                    description={item.description}
                    icon={<IconComponent className="w-5 h-5 text-[var(--primary)]" />}
                    className="h-full"
                  />
                </Reveal>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
