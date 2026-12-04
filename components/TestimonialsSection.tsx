import * as React from "react";
import siteData from "@/data/site.json";
import { Badge } from "./ui/Badge";
import { Quote, GraduationCap, Building2 } from "lucide-react";

export function TestimonialsSection() {
  const { testimonialsSection } = siteData;

  return (
    <section
      id={testimonialsSection.sectionId}
      className="site-section bg-[var(--bg)] scroll-mt-[72px]"
      aria-label="Student Stories and Testimonials"
    >
      <div className="site-container">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="tint" className="mb-2.5">
            {testimonialsSection.badge}
          </Badge>
          <h2 className="h2 text-[var(--heading)] mb-3">
            {testimonialsSection.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto">
            {testimonialsSection.subtitle}
          </p>
        </div>

        {/* Stories Grid matching authentic quotes from onlinemanipal.com */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {testimonialsSection.stories.map((story, idx) => (
            <div
              key={idx}
              className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-6 md:p-8 flex flex-col justify-between transition-[transform,opacity] duration-200 hover:-translate-y-1 hover:border-[var(--primary)]/40 hover:shadow-sm relative"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-[8px] bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center">
                    <Quote className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-bold text-[var(--primary)] bg-[var(--tint)] px-3 py-1 rounded-full border border-[var(--border)]">
                    {story.course}
                  </span>
                </div>

                <blockquote className="text-sm md:text-base text-[var(--text)] leading-relaxed italic mb-6">
                  &ldquo;{story.quote}&rdquo;
                </blockquote>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="font-extrabold text-base text-[var(--heading)]">
                    {story.name}
                  </div>
                  <div className="text-xs font-medium text-[var(--text)]">
                    {story.role}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[var(--heading)]">
                    {story.university}
                  </div>
                  <span className="text-[10px] text-[var(--primary)] font-semibold uppercase">
                    Verified Graduate
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
