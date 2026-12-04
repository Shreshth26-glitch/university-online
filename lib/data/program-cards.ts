import programsData from "@/data/programs.json";
import type { ProgramItem } from "@/components/CourseCard";

export interface ProgramTab {
  id: string;
  label: string;
  slug: string;
}

export function getProgramCardSummaries(): {
  tabs: ProgramTab[];
  programs: ProgramItem[];
} {
  return {
    tabs: programsData.tabs,
    programs: programsData.programs.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortName: p.shortName,
      university: p.university,
      accreditationBadge: p.accreditationBadge,
      level: p.level,
      degreeType: p.degreeType,
      isMostPopular: p.isMostPopular,
      tag: p.tag,
      rating: p.rating,
      reviewCount: p.reviewCount,
      duration: p.duration,
      fee: p.fee,
      perSemester: p.perSemester,
      eligibility: p.eligibility,
      scholarship: p.scholarship,
      highlights: p.highlights,
    })),
  };
}
