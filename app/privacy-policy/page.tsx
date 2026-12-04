import Link from "next/link";
import type { Metadata } from "next";
import siteData from "@/data/site.json";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: `Privacy Policy | ${siteData.site.name}`,
  description: "Placeholder privacy policy notice for Online Manipal programme enquiries.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[var(--bg)] py-12 md:py-16">
        <div className="site-container max-w-3xl space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <h1 className="h1 text-[var(--heading)]">Privacy Policy (Placeholder)</h1>
          <div className="space-y-4 text-sm text-[var(--text)] leading-relaxed max-w-[65ch]">
            <p>
              Placeholder notice: This page represents the official Online Manipal privacy and enquiry data consent notice. Final legal copy must be approved by the university compliance office prior to launch.
            </p>
            <p>
              Information submitted through our enquiry form (full name, mobile number, email address, and course selection) is used solely to contact you and answer your questions about online degree programmes.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
