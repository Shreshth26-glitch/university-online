import Link from "next/link";
import type { Metadata } from "next";
import siteData from "@/data/site.json";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: `Privacy Policy | ${siteData.site.name}`,
  description: "Placeholder privacy policy notice for Online Manipal admissions portal.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[var(--bg)] py-12 md:py-16">
        <div className="site-container max-w-3xl space-y-6">
          <Link
            href="/apply"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Application</span>
          </Link>
          <h1 className="h1 text-[var(--heading)]">Privacy Policy (Placeholder)</h1>
          <div className="space-y-4 text-sm text-[var(--text)] leading-relaxed max-w-[65ch]">
            <p>
              Placeholder notice: This page represents the official Online Manipal privacy and applicant data consent notice. Final legal copy must be approved by the university compliance office prior to launch.
            </p>
            <p>
              Information collected in the admissions portal (contact details, academic history, and preferences) is used solely for counseling, eligibility verification, and enrollment administration.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
