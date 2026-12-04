"use client";

import * as React from "react";
import siteData from "@/data/site.json";
import { Badge } from "./ui/Badge";
import { ChevronDown } from "lucide-react";

export function FaqSection() {
  const { faqsSection } = siteData;
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const toggleAccordion = (idx: number) => {
    setOpenIndex((current) => (current === idx ? null : idx));
  };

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
          {faqsSection.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `faq-btn-${idx}`;
            const panelId = `faq-panel-${idx}`;

            return (
              <div
                key={idx}
                className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] overflow-hidden transition-[border-color] duration-200"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleAccordion(idx)}
                  className="w-full min-h-[56px] px-6 py-4 flex items-center justify-between text-left text-base font-semibold text-[var(--heading)] gap-4 transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--primary)] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-6 pb-5 pt-1 text-sm text-[var(--text)] leading-relaxed border-t border-[var(--border)]"
                  >
                    <p className="max-w-none">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

