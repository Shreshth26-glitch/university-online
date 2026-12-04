import * as React from "react";
import siteData from "@/data/site.json";
import { Badge } from "./ui/Badge";
import { ChevronDown } from "lucide-react";

export function FaqSection() {
  const { faqsSection } = siteData;

  return (
    <section
      id={faqsSection.sectionId}
      className="site-section bg-[var(--bg)] scroll-mt-[72px]"
      aria-label="Frequently Asked Questions"
    >
      <div className="site-container max-w-4xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="default" className="mb-2">
            {faqsSection.badge}
          </Badge>
          <h2 className="h2 text-[var(--heading)] mb-3">
            {faqsSection.title}
          </h2>
          <p className="text-base text-[var(--text)] mx-auto">
            {faqsSection.subtitle}
          </p>
        </div>

        <div className="space-y-3">
          {faqsSection.faqs.map((faq, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group bg-[var(--card)] rounded-[12px] border border-[var(--border)] overflow-hidden transition-[border-color] duration-200"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden w-full min-h-[56px] px-6 py-4 flex items-center justify-between text-left text-base font-semibold text-[var(--heading)] gap-4 cursor-pointer select-none transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]">
                <span>{faq.question}</span>
                <ChevronDown
                  className="w-5 h-5 text-[var(--primary)] shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="px-6 pb-5 pt-3 text-sm text-[var(--text)] leading-relaxed border-t border-[var(--border)]">
                <p className="max-w-none">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
