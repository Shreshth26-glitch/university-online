"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

export interface ProgramFaqItem {
  question: string;
  answer: string;
}

export function ProgramFaqAccordion({ faqs }: { faqs: ProgramFaqItem[] }) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        const triggerId = `program-faq-trigger-${idx}`;
        const panelId = `program-faq-panel-${idx}`;

        return (
          <div
            key={idx}
            className={`bg-[var(--card)] rounded-[12px] border transition-colors ${
              isOpen ? "border-[var(--primary)]/50" : "border-[var(--border)]"
            }`}
          >
            <h3 className="m-0">
              <button
                id={triggerId}
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-[12px] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              >
                <span className="text-sm sm:text-base font-bold text-[var(--heading)] tracking-tight">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[var(--primary)] shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5 pt-2 border-t border-[var(--border)] text-sm text-[var(--text)] leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
