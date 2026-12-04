export interface ProgramOption {
  id: string;
  slug: string;
  name: string;
  shortName: string;
}

export const PROGRAM_OPTIONS: ProgramOption[] = [
  {
    id: "mba-muj",
    slug: "online-mba-muj",
    name: "Online Master of Business Administration (MBA)",
    shortName: "Online MBA",
  },
  {
    id: "mba-mahe",
    slug: "online-mba-mahe",
    name: "Online MBA for Working Professionals (MAHE)",
    shortName: "Online MBA (MAHE)",
  },
  {
    id: "mca-muj",
    slug: "online-mca-muj",
    name: "Online Master of Computer Applications (MCA)",
    shortName: "Online MCA",
  },
  {
    id: "msc-ds-mahe",
    slug: "online-msc-data-science-mahe",
    name: "Online M.Sc. in Data Science",
    shortName: "Online M.Sc. DS",
  },
  {
    id: "mcom-muj",
    slug: "online-mcom-muj",
    name: "Online Master of Commerce (M.Com)",
    shortName: "Online M.Com",
  },
  {
    id: "ma-jmc-muj",
    slug: "online-ma-jmc-muj",
    name: "Online MA in Journalism & Mass Communication",
    shortName: "Online MA (JMC)",
  },
  {
    id: "bba-muj",
    slug: "online-bba-muj",
    name: "Online Bachelor of Business Administration (BBA)",
    shortName: "Online BBA",
  },
  {
    id: "bca-muj",
    slug: "online-bca-muj",
    name: "Online Bachelor of Computer Applications (BCA)",
    shortName: "Online BCA",
  },
  {
    id: "bcom-muj",
    slug: "online-bcom-muj",
    name: "Online Bachelor of Commerce (B.Com)",
    shortName: "Online B.Com",
  },
  {
    id: "pgcp-cloud-computing-mahe",
    slug: "pgcp-cloud-computing-mahe",
    name: "Post Graduate Certificate in Cloud Computing",
    shortName: "PGCP Cloud Computing",
  },
  {
    id: "pgcp-data-science-mahe",
    slug: "pgcp-data-science-mahe",
    name: "Post Graduate Certificate in Data Science & ML",
    shortName: "PGCP Data Science",
  },
  {
    id: "pgcp-fintech-muj",
    slug: "pgcp-fintech-muj",
    name: "Post Graduate Certificate in FinTech",
    shortName: "PGCP FinTech",
  },
];

export const PROGRAM_SLUGS = PROGRAM_OPTIONS.map((p) => p.slug);
