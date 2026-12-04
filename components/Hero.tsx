import * as React from "react";
import siteData from "@/data/site.json";
import { Badge } from "./ui/Badge";
import { DynamicEnquiryForm } from "./enquiry/dynamic-enquiry-form";
import { ProgramChips } from "./ProgramChips";
import { ShieldCheck, Star } from "lucide-react";

export function Hero() {
  return (
    <section className="relative bg-[var(--bg)] overflow-hidden">
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute -top-40 right-0 w-[550px] h-[550px] rounded-full opacity-70"
        style={{ background: "radial-gradient(circle, var(--tint) 0%, transparent 70%)" }}
        aria-hidden="true"
      />

      <div className="site-container py-10 md:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column (Desktop) / Top (Mobile) */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Accreditation Badge */}
            <div className="mb-4">
              <Badge variant="tint" className="font-semibold text-xs py-1.5 px-3.5 inline-flex items-center gap-1.5 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                <span className="font-bold tracking-wide">{siteData.hero.badge}</span>
                <span className="text-[var(--text)] font-normal">&bull; NAAC A++ / A+ Accredited</span>
              </Badge>
            </div>

            {/* Display Headline matching original site */}
            <h1 className="h1 tracking-tight text-[var(--heading)] mb-4 text-balance">
              {siteData.hero.title}
            </h1>

            {/* Value Proposition Subtitle */}
            <p className="text-base sm:text-lg text-[var(--text)] leading-relaxed mb-6 max-w-2xl text-balance">
              {siteData.hero.subtitle}
            </p>

            {/* Key Trust Checkmarks */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-[var(--heading)] font-semibold mb-6">
              <div className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[var(--primary)] fill-[var(--primary)]" aria-hidden="true" />
                <span>UGC-entitled degrees</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[var(--primary)] fill-[var(--primary)]" aria-hidden="true" />
                <span>NAAC A++ / A+ Universities</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[var(--primary)] fill-[var(--primary)]" aria-hidden="true" />
                <span>100% Placement Assistance</span>
              </div>
            </div>

            {/* Program Chips */}
            <ProgramChips />

            {/* Impact Metrics matching original onlinemanipal.com */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[var(--border)]">
              {siteData.hero.impactStats.map((stat, idx) => (
                <div key={idx} className="flex flex-col">
                  <span className="text-2xl lg:text-3xl font-extrabold text-[var(--primary)] tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-xs font-bold text-[var(--heading)] leading-snug mt-0.5">
                    {stat.label}
                  </span>
                  <span className="text-[11px] text-[var(--text)] leading-tight mt-0.5 hidden sm:block">
                    {stat.sub}
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* Right Column: Interactive Enquiry Form Card */}
          <div className="lg:col-span-5 w-full max-w-full min-w-0">
            <DynamicEnquiryForm
              id="enquiry-form"
              title={siteData.leadForm.title}
              subtitle={siteData.leadForm.subtitle}
              sectionName="hero"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
