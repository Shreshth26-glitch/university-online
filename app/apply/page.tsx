import * as React from "react";
import type { Metadata } from "next";
import siteData from "@/data/site.json";
import programsData from "@/data/programs.json";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AdmissionFlow,
  type ApplyProgramSummary,
} from "@/components/apply/AdmissionFlow";

export const metadata: Metadata = {
  title: `Admissions Application | ${siteData.site.name}`,
  description:
    "Complete your four-step Online Manipal degree admission inquiry and verification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ApplyPage() {
  const programSummaries: ApplyProgramSummary[] = programsData.programs.map(
    (p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortName: p.shortName,
      level: p.level,
      eligibilityText: p.keyFacts.eligibility.value,
      specialisations: p.specialisations.map((s) => s.title),
    })
  );

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="flex-1 bg-[var(--bg-alt)] py-8 sm:py-12 pb-28 md:pb-16"
      >
        <div className="site-container">
          <div className="max-w-3xl mx-auto mb-6 text-center sm:text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-1.5">
              Online Admissions Portal
            </div>
            <h1 className="h1 text-[var(--heading)] text-2xl sm:text-3xl md:text-4xl">
              Apply for Online Degree Admission
            </h1>
          </div>

          <AdmissionFlow programs={programSummaries} />
        </div>
      </main>
      <Footer />
    </>
  );
}
