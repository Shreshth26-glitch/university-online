"use client";

import * as React from "react";
import siteData from "@/data/site.json";
import programsData from "@/data/programs.json";
import partnersData from "@/data/partners.json";
import testimonialsData from "@/data/testimonials.json";
import statsData from "@/data/stats.json";

interface UnverifiedItem {
  dataset: string;
  section: string;
  claim: string;
  value?: string;
  source: string;
  verified: boolean;
}

export interface DevAuditWarningProps {
  programSlug?: string;
}

export function DevAuditWarning({ programSlug }: DevAuditWarningProps = {}) {
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  React.useEffect(() => {
    const unverifiedItems: UnverifiedItem[] = [];

    if (!programSlug) {
      // Homepage claims
      siteData.hero.impactStats.forEach((item) => {
        if (!item.verified) {
          unverifiedItems.push({
            dataset: "site.json",
            section: "Hero Impact Stats",
            claim: `${item.value} ${item.label}`,
            value: item.value,
            source: item.source,
            verified: item.verified,
          });
        }
      });

      siteData.trustStrip?.items.forEach((item) => {
        if (!item.verified) {
          unverifiedItems.push({
            dataset: "site.json",
            section: "Trust Strip",
            claim: `${item.title} (${item.subtitle})`,
            source: item.source,
            verified: item.verified,
          });
        }
      });

      siteData.rankingsSection?.cards.forEach((item) => {
        if (!item.verified) {
          unverifiedItems.push({
            dataset: "site.json",
            section: "Rankings & Accreditations",
            claim: `${item.stat}: ${item.title}`,
            value: item.stat,
            source: item.source,
            verified: item.verified,
          });
        }
      });

      siteData.whySection?.cards.forEach((item) => {
        if (!item.verified) {
          unverifiedItems.push({
            dataset: "site.json",
            section: "Why Online Manipal",
            claim: `${item.title}`,
            source: item.source,
            verified: item.verified,
          });
        }
      });

      siteData.benefitsSection?.items.forEach((item) => {
        if (!item.verified) {
          unverifiedItems.push({
            dataset: "site.json",
            section: "Benefits",
            claim: `${item.title}`,
            source: item.source,
            verified: item.verified,
          });
        }
      });

      partnersData.partners.forEach((partner) => {
        if (!partner.verified) {
          unverifiedItems.push({
            dataset: "partners.json",
            section: "Hiring Partners",
            claim: `${partner.name} (${partner.category})`,
            source: partner.source,
            verified: partner.verified,
          });
        }
      });

      testimonialsData.testimonials.forEach((review) => {
        if (!review.verified) {
          unverifiedItems.push({
            dataset: "testimonials.json",
            section: "Testimonials",
            claim: `${review.name} - ${review.program}`,
            source: review.source,
            verified: review.verified,
          });
        }
      });

      statsData.stats.forEach((stat) => {
        if (!stat.verified) {
          unverifiedItems.push({
            dataset: "stats.json",
            section: "Proven Stats Row",
            claim: `${stat.display} ${stat.label}`,
            value: stat.display,
            source: stat.source,
            verified: stat.verified,
          });
        }
      });
    }

    // Programs data (filter to current programSlug if on a course page, otherwise list all program summaries)
    const targetPrograms = programSlug
      ? programsData.programs.filter((p) => p.slug === programSlug)
      : programsData.programs;

    targetPrograms.forEach((prog: any) => {
      if (!prog.verified) {
        unverifiedItems.push({
          dataset: "programs.json",
          section: `${prog.shortName} (${prog.slug})`,
          claim: `${prog.name} - Fee: ${prog.fee}, Duration: ${prog.duration}`,
          value: prog.fee,
          source: prog.source,
          verified: prog.verified,
        });
      }

      // Inspect deep facts when on a specific program page (or always audit keyFacts)
      if (programSlug) {
        if (prog.keyFacts) {
          Object.entries(prog.keyFacts).forEach(([key, fact]: [string, any]) => {
            if (fact && fact.verified === false) {
              unverifiedItems.push({
                dataset: "programs.json",
                section: `${prog.shortName} > Key Facts`,
                claim: `${key}: ${fact.value}`,
                source: fact.source,
                verified: fact.verified,
              });
            }
          });
        }

        prog.specialisations?.forEach((spec: any) => {
          if (spec.verified === false) {
            unverifiedItems.push({
              dataset: "programs.json",
              section: `${prog.shortName} > Specialisations`,
              claim: `${spec.title}`,
              source: spec.source,
              verified: spec.verified,
            });
          }
        });

        prog.curriculum?.forEach((sem: any) => {
          if (sem.verified === false) {
            unverifiedItems.push({
              dataset: "programs.json",
              section: `${prog.shortName} > Curriculum`,
              claim: `${sem.semester}: ${sem.title}`,
              source: sem.source,
              verified: sem.verified,
            });
          }
        });

        if (prog.feeStructure) {
          ["total", "perSemester", "emiNote"].forEach((k) => {
            const item = prog.feeStructure[k];
            if (item && item.verified === false) {
              unverifiedItems.push({
                dataset: "programs.json",
                section: `${prog.shortName} > Fee Structure`,
                claim: `${k}: ${item.value}`,
                source: item.source,
                verified: item.verified,
              });
            }
          });
          prog.feeStructure.breakdown?.forEach((row: any) => {
            if (row.verified === false) {
              unverifiedItems.push({
                dataset: "programs.json",
                section: `${prog.shortName} > Fee Breakdown`,
                claim: `${row.item}: ${row.amount}`,
                source: row.source,
                verified: row.verified,
              });
            }
          });
        }

        prog.admissionSteps?.forEach((step: any) => {
          if (step.verified === false) {
            unverifiedItems.push({
              dataset: "programs.json",
              section: `${prog.shortName} > Admission Steps`,
              claim: `Step ${step.step}: ${step.title}`,
              source: step.source,
              verified: step.verified,
            });
          }
        });

        prog.careerOutcomes?.forEach((career: any) => {
          if (career.verified === false) {
            unverifiedItems.push({
              dataset: "programs.json",
              section: `${prog.shortName} > Career Outcomes`,
              claim: `${career.role} (${career.sector})`,
              source: career.source,
              verified: career.verified,
            });
          }
        });

        prog.faqs?.forEach((faq: any) => {
          if (faq.verified === false) {
            unverifiedItems.push({
              dataset: "programs.json",
              section: `${prog.shortName} > Program FAQ`,
              claim: faq.question,
              source: faq.source,
              verified: faq.verified,
            });
          }
        });
      }
    });

    if (unverifiedItems.length > 0) {
      console.group(
        `%c[AUDIT WARNING] ${unverifiedItems.length} UNVERIFIED CLAIMS PENDING UNIVERSITY CONFIRMATION`,
        "color: #F26522; font-weight: bold; font-size: 13px; background: #FFF4EE; padding: 4px 8px; border-radius: 4px;"
      );
      console.warn(
        "Every fee, duration, rating, eligibility rule, specialisation, syllabus item, admission step, career outcome, and statistic is marked with 'verified': false. University administrators must confirm each item before launch."
      );
      console.table(
        unverifiedItems.map((item, idx) => ({
          "#": idx + 1,
          Dataset: item.dataset,
          Section: item.section,
          Claim: item.claim.length > 70 ? item.claim.slice(0, 70) + "…" : item.claim,
          Source: item.source,
          Verified: item.verified,
        }))
      );
      console.groupEnd();
    }
  }, [programSlug]);

  return null;
}
