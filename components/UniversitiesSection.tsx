import * as React from "react";
import siteData from "@/data/site.json";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Building2, Award, MapPin, CheckCircle2 } from "lucide-react";

export function UniversitiesSection() {
  const { institutionsSection } = siteData;

  return (
    <section
      id={institutionsSection.sectionId}
      className="site-section bg-[var(--bg)] scroll-mt-[72px]"
      aria-label="Participating Manipal Universities"
    >
      <div className="site-container">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="default" className="mb-2.5">
            {institutionsSection.badge}
          </Badge>
          <h2 className="h2 text-[var(--heading)] mb-3">
            {institutionsSection.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto">
            {institutionsSection.subtitle}
          </p>
        </div>

        {/* 3 Universities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {institutionsSection.universities.map((uni) => (
            <div
              key={uni.id}
              className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-6 md:p-8 flex flex-col justify-between transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-[var(--primary)]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-[8px] bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center font-bold text-lg">
                    <Building2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--tint)] text-[var(--primary)] border border-[var(--border)] text-right">
                    {uni.badge}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-[var(--heading)] mb-1 tracking-tight">
                  {uni.name}
                </h3>
                
                <div className="flex items-center gap-1.5 text-xs text-[var(--text)] font-medium mb-3">
                  <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>{uni.location}</span>
                </div>

                <div className="text-xs font-bold text-[var(--primary)] mb-3 pb-3 border-b border-[var(--border)]">
                  {uni.accreditation}
                </div>

                <p className="text-sm text-[var(--text)] leading-relaxed mb-6">
                  {uni.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <div className="text-xs font-bold text-[var(--heading)] uppercase tracking-wider mb-2">
                  Institutional Highlights
                </div>
                {uni.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-[var(--text)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
