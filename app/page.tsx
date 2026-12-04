import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { TrustStrip } from "@/components/TrustStrip";
import { RankingsSection } from "@/components/RankingsSection";
import { WhySection } from "@/components/WhySection";
import { BenefitsSection } from "@/components/BenefitsSection";
import { ProgramsSection } from "@/components/ProgramsSection";
import { PartnersMarquee } from "@/components/PartnersMarquee";
import { ReviewsSection } from "@/components/ReviewsSection";
import { UniversitiesSection } from "@/components/UniversitiesSection";
import { StatsRow } from "@/components/StatsRow";
import { FaqSection } from "@/components/FaqSection";
import { FinalCtaBand } from "@/components/FinalCtaBand";
import { Footer } from "@/components/Footer";
import { EnquiryModalHost } from "@/components/enquiry/enquiry-modal-host";
import dynamic from "next/dynamic";

const DevAuditWarning =
  process.env.NODE_ENV !== "production"
    ? dynamic(() =>
        import("@/components/DevAuditWarning").then((m) => m.DevAuditWarning)
      )
    : null;

export default function Home() {
  return (
    <>
      {DevAuditWarning && <DevAuditWarning />}
      <EnquiryModalHost />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Hero />
        <TrustStrip />
        <RankingsSection />
        <WhySection />
        <BenefitsSection />
        <ProgramsSection />
        <PartnersMarquee />
        <ReviewsSection />
        <UniversitiesSection />
        <StatsRow />
        <FaqSection />
        <FinalCtaBand />
      </main>
      <Footer />
    </>
  );
}
