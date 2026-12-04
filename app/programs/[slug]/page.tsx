import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import siteData from "@/data/site.json";
import programsData from "@/data/programs.json";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { CardBlock } from "@/components/ui/card-block";
import { CourseCard } from "@/components/CourseCard";
import { FinalCtaBand } from "@/components/FinalCtaBand";
import { DesktopCourseEnquiry } from "@/components/enquiry/desktop-course-enquiry";
import { EnquiryModalHost } from "@/components/enquiry/enquiry-modal-host";

const DevAuditWarning =
  process.env.NODE_ENV !== "production"
    ? dynamic(() =>
        import("@/components/DevAuditWarning").then((m) => m.DevAuditWarning)
      )
    : null;
import { ProgramHeroActions } from "@/components/program-detail/ProgramHeroActions";
import { ProgramSubnav } from "@/components/program-detail/ProgramSubnav";
import {
  ChevronRight,
  Clock,
  CreditCard,
  GraduationCap,
  Laptop,
  Calendar,
  CheckCircle2,
  Briefcase,
  Sparkles,
  AlertCircle,
} from "lucide-react";

// Dynamic imports for below-the-fold client islands and modals (SSR retained for zero flash/CLS and static generation)
const CurriculumAccordion = dynamic(() =>
  import("@/components/program-detail/CurriculumAccordion").then(
    (m) => m.CurriculumAccordion
  )
);
const ProgramFaqAccordion = dynamic(() =>
  import("@/components/program-detail/ProgramFaqAccordion").then(
    (m) => m.ProgramFaqAccordion
  )
);
const MobileEnquireBar = dynamic(() =>
  import("@/components/program-detail/MobileEnquireBar").then(
    (m) => m.MobileEnquireBar
  )
);
const BrochureModal = dynamic(() =>
  import("@/components/BrochureModal").then((m) => m.BrochureModal)
);

export function generateStaticParams() {
  return programsData.programs.map((program) => ({
    slug: program.slug,
  }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = programsData.programs.find((p) => p.slug === slug);

  if (!program) {
    return {
      title: `Program Not Found | ${siteData.site.name}`,
    };
  }

  return {
    title: `${program.name} | ${siteData.site.name}`,
    description: `${program.tagline} Duration: ${program.keyFacts.duration.value}. Fee: ${program.keyFacts.fee.value}.`,
    alternates: {
      canonical: `/programs/${program.slug}`,
    },
    openGraph: {
      title: `${program.name} | ${siteData.site.name}`,
      description: program.tagline,
      url: `/programs/${program.slug}`,
      type: "website",
      siteName: siteData.site.name,
    },
  };
}

export default async function ProgramDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const program = programsData.programs.find((p) => p.slug === slug);

  if (!program) {
    notFound();
  }

  const relatedPrograms = (program.relatedSlugs || [])
    .map((relSlug) => programsData.programs.find((p) => p.slug === relSlug))
    .filter((p): p is (typeof programsData.programs)[number] => Boolean(p))
    .slice(0, 3);

  const canonicalBase = siteData.site.url.replace(/\/$/, "");

  // 1. BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${canonicalBase}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Programs",
        item: `${canonicalBase}/programs`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: program.name,
        item: `${canonicalBase}/programs/${program.slug}`,
      },
    ],
  };

  // 2. Course JSON-LD
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: program.name,
    description: program.tagline,
    provider: {
      "@type": "Organization",
      name: program.university,
    },
    educationalCredentialAwarded: `${program.degreeType} Degree`,
  };

  // 3. FAQPage JSON-LD
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: program.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {DevAuditWarning && <DevAuditWarning programSlug={program.slug} />}
      <EnquiryModalHost />
      <BrochureModal />
      <Navbar />

      <main id="main-content" className="flex-1 bg-[var(--bg)]">
        {/* a. Breadcrumb & b. Hero */}
        <section className="bg-[var(--bg-alt)] border-b border-[var(--border)] py-10 md:py-14">
          <div className="site-container">
            {/* a. Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text)]">
                <li>
                  <Link href="/" className="hover:text-[var(--primary)] transition-colors">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
                <li>
                  <Link href="/programs" className="hover:text-[var(--primary)] transition-colors">
                    Programs
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
                <li aria-current="page" className="font-semibold text-[var(--heading)] truncate max-w-[260px] sm:max-w-none">
                  {program.name}
                </li>
              </ol>
            </nav>

            {/* b. Hero Content + Neutral Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="tint" className="font-semibold text-xs">
                    {program.degreeType} Program
                  </Badge>
                  {program.accreditationBadge && (
                    <span className="text-xs font-bold text-[var(--heading)] bg-[var(--card)] px-3 py-1 rounded-[6px] border border-[var(--border)]">
                      {program.accreditationBadge}
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] block mb-1.5">
                    {program.university}
                  </span>
                  <h1 className="h1 text-[var(--heading)] mb-3">
                    {program.name}
                  </h1>
                  <p className="text-base sm:text-lg text-[var(--text)] leading-relaxed max-w-[65ch]">
                    {program.tagline}
                  </p>
                </div>

                {/* Four compact Key Facts in Hero Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                  <div className="bg-[var(--card)] rounded-[10px] border border-[var(--border)] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Duration</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--heading)]">
                      {program.keyFacts.duration.value}
                    </div>
                  </div>

                  <div className="bg-[var(--card)] rounded-[10px] border border-[var(--border)] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mode</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--heading)]">
                      {program.keyFacts.mode.value}
                    </div>
                  </div>

                  <div className="bg-[var(--card)] rounded-[10px] border border-[var(--border)] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Program Fee</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--heading)]">
                      {program.keyFacts.fee.value}
                    </div>
                  </div>

                  <div className="bg-[var(--card)] rounded-[10px] border border-[var(--border)] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Eligibility</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--heading)]">
                      {program.keyFacts.eligibility.value}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--text)]">
                  <Calendar className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[var(--heading)]">Intakes:</strong>{" "}
                    {program.keyFacts.intakes.value}
                  </span>
                </div>

                {/* Action buttons (Apply Now, Download Brochure, Share) */}
                <ProgramHeroActions
                  programId={program.id}
                  programSlug={program.slug}
                  programName={program.name}
                />
              </div>

              {/* Neutral Hero Placeholder Visual (explicit dimensions, above fold eager) */}
              <div className="lg:col-span-5">
                <div className="rounded-[12px] overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/program-placeholder.svg"
                    alt={`${program.name} degree overview visual placeholder`}
                    width={640}
                    height={400}
                    fetchPriority="high"
                    className="w-full h-auto object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* c. Sticky In-Page Section Nav */}
        <ProgramSubnav />

        {/* Two-Column Content Region (Left ~2/3 Main Sections, Right ~1/3 Sticky Apply Card on >= 1024px) */}
        <div className="site-container py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            
            {/* LEFT COLUMN: Structured Course Sections d through j */}
            <div className="lg:col-span-8 space-y-16 lg:space-y-20 min-w-0">
              
              {/* d. Overview */}
              <section
                id="overview"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="overview-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Program Overview
                </div>
                <h2
                  id="overview-heading"
                  className="h2 text-[var(--heading)] mb-5 outline-none"
                >
                  About {program.shortName}
                </h2>
                <div className="space-y-4 text-base text-[var(--text)] leading-relaxed max-w-[65ch] mb-8">
                  {program.overview.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="bg-[var(--bg-alt)] rounded-[12px] border border-[var(--border)] p-6">
                  <h3 className="h3 text-[var(--heading)] mb-4">
                    Key Program Highlights
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="list">
                    {program.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--heading)]">
                        <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0 mt-1" aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* e. Specialisations */}
              <section
                id="specialisations"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="specialisations-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Electives &amp; Focus Areas
                </div>
                <h2
                  id="specialisations-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Specialisations Offered
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-8">
                  Explore available academic tracks (exact elective availability pending confirmation by the Board of Studies).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
                  {program.specialisations.map((spec) => (
                    <CardBlock
                      key={spec.id}
                      variant="icon"
                      icon={<Sparkles className="w-5 h-5" />}
                      title={spec.title}
                      description={spec.description}
                      className="h-full"
                    />
                  ))}
                </div>
              </section>

              {/* f. Curriculum */}
              <section
                id="curriculum"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="curriculum-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Semester-Wise Syllabus Structure
                </div>
                <h2
                  id="curriculum-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Program Curriculum
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-6">
                  Review placeholder semester blocks and subject placeholders pending academic senate approval.
                </p>

                <CurriculumAccordion curriculum={program.curriculum} />
              </section>

              {/* g. Fee Structure */}
              <section
                id="fees"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="fees-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Tuition &amp; Financing
                </div>
                <h2
                  id="fees-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Fee Structure
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-6">
                  Summary of total program tuition, per-semester installments, and EMI placeholder notes.
                </p>

                {/* Desktop Table (hidden on mobile) */}
                <div className="hidden md:block overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--card)] mb-5">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[var(--bg-alt)] border-b border-[var(--border)]">
                      <tr>
                        <th className="py-3.5 px-5 text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                          Fee Component
                        </th>
                        <th className="py-3.5 px-5 text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                          Amount / Details
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] text-sm">
                      <tr>
                        <td className="py-4 px-5 font-semibold text-[var(--heading)]">
                          Total Program Fee
                        </td>
                        <td className="py-4 px-5 text-[var(--text)]">
                          {program.feeStructure.total.value}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-4 px-5 font-semibold text-[var(--heading)]">
                          Per-Semester Fee
                        </td>
                        <td className="py-4 px-5 text-[var(--text)]">
                          {program.feeStructure.perSemester.value}
                        </td>
                      </tr>
                      {program.feeStructure.breakdown?.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-4 px-5 font-medium text-[var(--heading)]">
                            {row.item}
                          </td>
                          <td className="py-4 px-5 text-[var(--text)]">
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards (visible below md) */}
                <div className="md:hidden space-y-3 mb-5">
                  <div className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      Total Program Fee
                    </div>
                    <div className="text-sm font-semibold text-[var(--heading)]">
                      {program.feeStructure.total.value}
                    </div>
                  </div>
                  <div className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-1">
                      Per-Semester Fee
                    </div>
                    <div className="text-sm font-semibold text-[var(--heading)]">
                      {program.feeStructure.perSemester.value}
                    </div>
                  </div>
                  {program.feeStructure.breakdown?.map((row, idx) => (
                    <div
                      key={idx}
                      className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-4"
                    >
                      <div className="text-xs font-semibold text-[var(--text)] mb-1">
                        {row.item}
                      </div>
                      <div className="text-sm font-bold text-[var(--heading)]">
                        {row.amount}
                      </div>
                    </div>
                  ))}
                </div>

                {/* EMI Note & Subject-to-change notice */}
                <div className="bg-[var(--tint)] rounded-[12px] border border-[var(--primary)]/20 p-5 space-y-2">
                  <div className="text-sm font-bold text-[var(--heading)]">
                    EMI &amp; Scholarship Note
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                    {program.feeStructure.emiNote.value}
                  </p>
                  <p className="text-xs font-semibold text-[var(--heading)] flex items-start gap-2 pt-2 border-t border-[var(--primary)]/15">
                    <AlertCircle className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Note: Fees, payment plans, and scholarship terms are subject to change and final confirmation by the university.
                    </span>
                  </p>
                </div>
              </section>

              {/* h. Admission Process */}
              <section
                id="admission"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="admission-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  How to Enroll
                </div>
                <h2
                  id="admission-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Admission Process
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-8">
                  Step-by-step online enrollment flow from registration through LMS onboarding.
                </p>

                {/* Vertical Timeline */}
                <ol className="relative border-l-2 border-[var(--border)] ml-4 space-y-8 pl-8">
                  {program.admissionSteps.map((step) => (
                    <li key={step.step} className="relative">
                      <span
                        className="absolute -left-[45px] top-0 w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--primary-contrast)] text-xs font-bold flex items-center justify-center shadow-xs"
                        aria-hidden="true"
                      >
                        {step.step}
                      </span>
                      <div className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-5">
                        <h3 className="text-base font-bold text-[var(--heading)] mb-1.5">
                          {step.title}
                        </h3>
                        <p className="text-sm text-[var(--text)] leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* i. Career Outcomes */}
              <section
                id="careers"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="careers-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Post-Graduation Pathways
                </div>
                <h2
                  id="careers-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Career Outcomes
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-6">
                  Sample professional roles associated with this degree track (subject to individual experience and placement confirmation).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {program.careerOutcomes.map((career, idx) => (
                    <div
                      key={idx}
                      className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-4 flex items-center gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-full bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center shrink-0">
                        <Briefcase className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[var(--heading)]">
                          {career.role}
                        </h3>
                        <p className="text-xs text-[var(--text)]">{career.sector}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* j. Program FAQ */}
              <section
                id="faq"
                className="scroll-mt-[140px] lg:scroll-mt-[176px] course-section-lazy"
                aria-labelledby="faq-heading"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Common Questions
                </div>
                <h2
                  id="faq-heading"
                  className="h2 text-[var(--heading)] mb-3 outline-none"
                >
                  Program FAQs
                </h2>
                <p className="text-base text-[var(--text)] max-w-[65ch] mb-6">
                  Answers to frequent admissions and academic structure questions for {program.shortName}.
                </p>

                <ProgramFaqAccordion faqs={program.faqs} />
              </section>

            </div>

            {/* RIGHT COLUMN: Desktop Sticky Enquiry Card (1024px and up, hidden on mobile/tablet) */}
            <aside
              id="course-enquiry-card"
              aria-label="Course Enquiry Form"
              className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[176px] lg:max-h-[calc(100vh-192px)] lg:overflow-y-auto self-start scrollbar-none"
            >
              <DesktopCourseEnquiry
                defaultCourseSlug={program.slug}
                lockCourse
                sectionName="program_sticky_card"
                title={`Enquire about ${program.shortName}`}
                subtitle="Enter your details below and we will call you back shortly."
              />
            </aside>

          </div>
        </div>

        {/* k. Related Programs */}
        {relatedPrograms.length > 0 && (
          <section
            className="site-section bg-[var(--bg-alt)]"
            aria-labelledby="related-programs-heading"
          >
            <div className="site-container">
              <div className="text-center max-w-[65ch] mx-auto mb-10">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Continue Exploring
                </div>
                <h2
                  id="related-programs-heading"
                  className="h2 text-[var(--heading)] mb-3"
                >
                  Related Online Programs
                </h2>
                <p className="text-base text-[var(--text)] mx-auto">
                  Compare similar degree programs and specializations from Online Manipal partner universities.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {relatedPrograms.map((relProg) => (
                  <CourseCard key={relProg.id} program={relProg} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* l. Final CTA Band */}
        <FinalCtaBand
          programValue={program.id}
          programSlug={program.slug}
          programName={program.name}
          title={`Start Your ${program.shortName} Journey Today`}
          subtitle="Speak with an academic advisor to verify eligibility, confirm cohort dates, and get a call back."
        />
      </main>

      {/* Mobile & Tablet Fixed Bottom Bar */}
      <MobileEnquireBar
        programId={program.id}
        programSlug={program.slug}
        programName={program.name}
        feeLabel={program.feeStructure.total.value}
      />

      <Footer />
    </>
  );
}
