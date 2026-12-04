"use client";

import * as React from "react";
import statsData from "@/data/stats.json";

function formatNumber(num: number): string {
  return num.toLocaleString("en-IN");
}

export function StatsRow() {
  const { section, stats } = statsData;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = React.useState(false);
  const [counts, setCounts] = React.useState<{ [key: string]: string }>(() => {
    // Initial server-rendered values match final numbers exactly (SSR-safe, visible without JS)
    const initial: { [key: string]: string } = {};
    stats.forEach((s) => {
      initial[s.id] = s.display;
    });
    return initial;
  });

  React.useEffect(() => {
    // Check prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            observer.unobserve(entry.target);

            // Start 1.2s count-up animation
            const duration = 1200; // 1.2 seconds
            const startTime = performance.now();

            const animate = (currentTime: number) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              // Ease-out cubic curve
              const easeOut = 1 - Math.pow(1 - progress, 3);

              const nextCounts: { [key: string]: string } = {};
              stats.forEach((stat) => {
                if (progress >= 1) {
                  nextCounts[stat.id] = stat.display;
                } else {
                  const currentVal = Math.floor(stat.numericValue * easeOut);
                  nextCounts[stat.id] = `${formatNumber(currentVal)}${stat.suffix || ""}`;
                }
              });

              setCounts(nextCounts);

              if (progress < 1) {
                requestAnimationFrame(animate);
              }
            };

            // Set to 0 momentarily before starting count-up
            const zeroCounts: { [key: string]: string } = {};
            stats.forEach((s) => {
              zeroCounts[s.id] = `0${s.suffix || ""}`;
            });
            setCounts(zeroCounts);

            requestAnimationFrame(animate);
          }
        });
      },
      {
        threshold: 0.4, // Runs once when 40% visible
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated, stats]);

  return (
    <section
      ref={containerRef}
      className="site-section bg-[var(--bg-alt)] scroll-mt-[72px]"
      aria-label="University Key Statistics and Impact"
    >
      <div className="site-container">
        {/* Section Heading */}
        <div className="text-center max-w-[65ch] mx-auto mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
            {section.eyebrow}
          </div>
          <h2 className="h2 text-[var(--heading)] mb-3">
            {section.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
            {section.subtitle}
          </p>
        </div>

        {/* 4 Stats in Responsive Row: 2 columns on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-6 sm:p-8 text-center shadow-xs flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
            >
              <div>
                <div
                  className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--primary)] tracking-tight tabular-nums mb-2"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {counts[stat.id] || stat.display}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[var(--heading)] tracking-tight">
                  {stat.label}
                </h3>
              </div>
              <p className="text-xs text-[var(--text)] mt-2 leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
