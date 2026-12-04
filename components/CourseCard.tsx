import * as React from "react";
import Link from "next/link";
import { Badge } from "./ui/Badge";
import { EnquireButton } from "./ui/enquire-button";
import {
  Clock,
  CreditCard,
  GraduationCap,
  Award,
  Star,
  ArrowRight,
} from "lucide-react";

export interface ProgramItem {
  id: string;
  slug: string;
  name: string;
  shortName?: string;
  university: string;
  accreditationBadge?: string;
  level: string;
  degreeType: string;
  isMostPopular?: boolean;
  tag?: string;
  rating: string;
  reviewCount: number | string;
  duration: string;
  fee: string;
  perSemester: string;
  eligibility: string;
  scholarship: string;
  highlights: string[];
}

interface CourseCardProps {
  program: ProgramItem;
}

export function CourseCard({ program }: CourseCardProps) {
  return (
    <article
      className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] overflow-hidden flex flex-col justify-between h-full transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg focus-within:ring-2 focus-within:ring-[var(--primary)]"
      aria-labelledby={`course-title-${program.id}`}
    >
      <div>
        {/* Fixed 16/10 Aspect Ratio Visual Placeholder with explicit dimensions */}
        <div className="relative aspect-16/10 bg-[var(--tint)] border-b border-[var(--border)] overflow-hidden select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/program-placeholder.svg"
            alt={`${program.name} program visual placeholder`}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />

          {/* Overlay Badges */}
          <div className="absolute inset-0 p-3.5 flex flex-col justify-between pointer-events-none">
            <div className="flex items-center justify-between gap-2">
              {program.isMostPopular ? (
                <Badge variant="default" className="text-[11px] font-bold shadow-xs">
                  Most Popular
                </Badge>
              ) : program.tag ? (
                <Badge variant="tint" className="text-[11px] font-semibold shadow-xs">
                  {program.tag}
                </Badge>
              ) : (
                <div />
              )}

              {program.accreditationBadge && (
                <span className="text-[10px] font-bold text-[var(--heading)] bg-[var(--card)]/95 px-2.5 py-1 rounded-[6px] border border-[var(--border)] shadow-xs">
                  {program.accreditationBadge}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--heading)] font-semibold">
              <div
                role="img"
                className="inline-flex items-center gap-1 bg-[var(--card)]/95 px-2 py-0.5 rounded-[4px] border border-[var(--border)] shadow-2xs"
                aria-label={`Rating ${program.rating} (${program.reviewCount})`}
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                <span>{program.rating}</span>
                <span className="text-[10px] text-[var(--text)] font-normal">
                  ({program.reviewCount})
                </span>
              </div>
              <span className="text-[10px] font-semibold text-[var(--heading)] bg-[var(--card)]/95 px-2 py-0.5 rounded-[4px] border border-[var(--border)]">
                {program.degreeType}
              </span>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div>
            <span className="text-xs font-semibold text-[var(--primary)] uppercase tracking-wider block mb-1">
              {program.university}
            </span>
            <h3
              id={`course-title-${program.id}`}
              className="text-lg sm:text-xl font-bold text-[var(--heading)] tracking-tight leading-snug line-clamp-2"
            >
              {program.name}
            </h3>
          </div>

          {/* Key Facts List with Lucide Icons */}
          <ul className="space-y-2.5 text-xs text-[var(--text)] pt-2 border-t border-[var(--border)]" role="list">
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="text-[var(--heading)] font-semibold">Duration: </strong>
                <span>{program.duration}</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CreditCard className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="text-[var(--heading)] font-semibold">Fee: </strong>
                <span>{program.fee}</span>
                <span className="text-[11px] text-[var(--text)] block mt-0.5">({program.perSemester})</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <GraduationCap className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="text-[var(--heading)] font-semibold">Eligibility: </strong>
                <span className="line-clamp-2">{program.eligibility}</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="text-[var(--heading)] font-semibold">Scholarship: </strong>
                <span className="text-[var(--heading)] font-medium">{program.scholarship}</span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Two Action Buttons: Enquire Now and View Details */}
      <div className="p-5 sm:p-6 pt-4 mt-4 flex flex-col sm:flex-row items-center gap-2.5 border-t border-[var(--border)]">
        <EnquireButton
          variant="primary"
          size="md"
          programValue={program.id}
          programSlug={program.slug}
          programName={program.name}
          section="programs"
          className="w-full sm:flex-1"
        >
          Enquire Now
        </EnquireButton>

        <Link
          href={`/programs/${program.slug}`}
          className="w-full sm:w-auto h-11 min-h-[44px] px-4 inline-flex items-center justify-center text-xs font-semibold rounded-[8px] border border-[var(--border)] text-[var(--heading)] hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--tint)]/50 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)] whitespace-nowrap"
          aria-label={`View details and curriculum for ${program.name}`}
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
