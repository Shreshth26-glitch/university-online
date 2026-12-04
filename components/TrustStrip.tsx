import * as React from "react";
import siteData from "@/data/site.json";
import {
  ShieldCheck,
  CreditCard,
  Briefcase,
  Users,
  GraduationCap,
} from "lucide-react";
import { Reveal } from "./ui/reveal";

const iconMap = {
  ShieldCheck,
  CreditCard,
  Briefcase,
  Users,
  GraduationCap,
};

export function TrustStrip() {
  const { trustStrip } = siteData;

  if (!trustStrip || !trustStrip.items) return null;

  return (
    <section
      aria-label="Key University Trust Pillars"
      className="w-full bg-[var(--bg-alt)] py-4 md:py-6"
    >
      <div className="site-container">
        <Reveal>
          {/* Desktop Single-Row Layout with Vertical Dividers */}
          <div className="hidden md:grid md:grid-cols-5 divide-x divide-[var(--border)] items-center">
            {trustStrip.items.map((item, idx) => {
              const IconComponent =
                iconMap[item.icon as keyof typeof iconMap] || ShieldCheck;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 ${
                    idx === 0 ? "pr-4" : idx === 4 ? "pl-4" : "px-4"
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-[8px] bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs lg:text-sm font-bold text-[var(--heading)] leading-snug">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[var(--text)] leading-tight mt-0.5 line-clamp-1">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Horizontally Scrollable Row with Scroll-Snap and Right Fade */}
          <div className="md:hidden relative w-full">
            <div
              className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-1 pr-12 -mx-4 px-4"
              role="region"
              aria-label="Key Trust Pillars carousel"
              tabIndex={0}
            >
              {trustStrip.items.map((item, idx) => {
                const IconComponent =
                  iconMap[item.icon as keyof typeof iconMap] || ShieldCheck;
                return (
                  <div
                    key={idx}
                    className="snap-start shrink-0 w-[260px] p-4 bg-[var(--card)] rounded-[12px] border border-[var(--border)] flex items-start gap-3 select-none"
                  >
                    <div
                      className="w-9 h-9 rounded-[8px] bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--heading)] leading-snug">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[var(--text)] leading-tight mt-1">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right edge fade gradient to signal horizontal scrollability */}
            <div
              className="pointer-events-none absolute right-0 top-0 bottom-1 w-10 bg-gradient-to-l from-[var(--bg-alt)] via-[var(--bg-alt)]/70 to-transparent"
              aria-hidden="true"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
