import type { Metadata } from "next";
import Link from "next/link";
import siteData from "@/data/site.json";
import programsData from "@/data/programs.json";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ApplyModal } from "@/components/ApplyModal";
import { FinalCtaBand } from "@/components/FinalCtaBand";
import { DevAuditWarning } from "@/components/DevAuditWarning";
import { ProgramsIndexClient } from "@/components/ProgramsIndexClient";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: `Online Degree Programs | ${siteData.site.name}`,
  description:
    "Explore UGC-entitled Online MBA, MCA, BBA, BCA, and certificate programs offered through Online Manipal.",
  alternates: {
    canonical: "/programs",
  },
  openGraph: {
    title: `Online Degree Programs | ${siteData.site.name}`,
    description: programsData.section.subtitle,
    url: "/programs",
    type: "website",
    siteName: siteData.site.name,
  },
};

export default function ProgramsIndexPage() {
  return (
    <>
      <DevAuditWarning />
      <ApplyModal />
      <Navbar />
      <main id="main-content" className="flex-1 bg-[var(--bg)]">
        {/* Hero Header */}
        <section className="bg-[var(--bg-alt)] border-b border-[var(--border)] py-12 md:py-16">
          <div className="site-container">
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex items-center gap-1.5 text-xs font-medium text-[var(--text)]">
                <li>
                  <Link href="/" className="hover:text-[var(--primary)] transition-colors">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
                <li aria-current="page" className="font-semibold text-[var(--heading)]">
                  Programs
                </li>
              </ol>
            </nav>

            <div className="max-w-[65ch]">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                {programsData.section.eyebrow}
              </div>
              <h1 className="h1 text-[var(--heading)] mb-3">
                All Online Programs &amp; Certifications
              </h1>
              <p className="text-base text-[var(--text)] leading-relaxed">
                {programsData.section.subtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Filterable Program Catalog */}
        <section className="site-section bg-[var(--bg)]" aria-label="Programs Directory">
          <div className="site-container">
            <ProgramsIndexClient />
          </div>
        </section>

        <FinalCtaBand />
      </main>
      <Footer />
    </>
  );
}
