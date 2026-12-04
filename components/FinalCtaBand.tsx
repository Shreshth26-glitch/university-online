import * as React from "react";
import { EnquireButton } from "./ui/enquire-button";

export interface FinalCtaBandProps {
  programValue?: string;
  programSlug?: string;
  programName?: string;
  title?: string;
  subtitle?: string;
}

export function FinalCtaBand({
  programValue,
  programSlug,
  programName,
  title = "Take the Next Step in Your Professional Career",
  subtitle = "Enquiries are open for upcoming academic cohorts. Connect with academic counselling, review eligibility, and request a call back.",
}: FinalCtaBandProps = {}) {
  return (
    <aside
      className="bg-[var(--primary)] text-[var(--primary-contrast)] py-14 md:py-20 select-none"
      aria-label="Call to Action: Request Course Information"
    >
      <div className="site-container text-center max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[var(--primary-contrast)]">
          {title}
        </h2>
        <p className="text-sm sm:text-base text-white/90 leading-relaxed mb-8 max-w-xl mx-auto">
          {subtitle}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <EnquireButton
            size="lg"
            programValue={programValue}
            programSlug={programSlug}
            programName={programName}
            section="final_cta"
            className="w-full sm:w-auto bg-white text-[var(--primary)] hover:bg-white/95 hover:shadow-lg focus-visible:outline-white font-bold px-8"
          >
            Enquire Now
          </EnquireButton>
        </div>
      </div>
    </aside>
  );
}
