import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EnquiryModalHost } from "@/components/enquiry/enquiry-modal-host";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <EnquiryModalHost />
      <main
        id="main-content"
        className="flex-1 bg-[var(--bg)] py-20 md:py-28 flex items-center justify-center"
      >
        <div className="site-container max-w-xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center">
            <BookOpen className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
              404 — Page Not Found
            </span>
            <h1 className="h1 text-[var(--heading)]">
              Program or Page Not Found
            </h1>
            <p className="text-base text-[var(--text)] mx-auto leading-relaxed">
              The online degree page you are looking for does not exist or may have moved. Browse our full catalog of degree programs below.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/programs"
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold text-sm inline-flex items-center justify-center hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              Browse All Programs
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-[8px] border border-[var(--border)] text-[var(--heading)] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-alt)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
