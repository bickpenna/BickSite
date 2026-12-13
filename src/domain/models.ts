/** Framework- and CMS-independent portfolio data. Dates keep their source precision. */
export interface Contact {
  value: string;
  isPublic: boolean;
}

export interface Social {
  platform: string;
  handle?: string;
  url: string;
  featured?: boolean;
}

export interface Profile {
  firstName: string;
  lastName: string;
  nickname: string;
  headline: string;
  shortBio: string;
  fullBio: string[];
  image?: PortfolioImage;
  location: { city: string; region?: string; country?: string };
  contacts: { email?: Contact; phone?: Contact };
  socials: Social[];
  contactsTitle?: string;
}

export interface Period {
  /** YYYY or YYYY-MM, never completed with an invented month or day. */
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface Experience extends Period {
  role: string;
  organization: string;
  employmentType?: string;
  location?: string;
  periodLabel?: string;
  summary?: string;
  highlights: string[];
}

export interface Education extends Period {
  institution: string;
  department?: string;
  degree: string;
  fieldOfStudy: string;
  notes?: string;
}

export interface SkillGroup {
  category: string;
  items: { name: string; level?: string; featured?: boolean }[];
}

export interface Language {
  language: string;
  fluency: string;
}

export interface License {
  title: string;
  issuer?: string;
  year?: string;
  notes?: string;
}

export interface Resume {
  workTitle?: string;
  volunteerTitle?: string;
  work: Experience[];
  volunteer: Experience[];
  education: Education[];
  skillGroups: SkillGroup[];
  languages: Language[];
  licenses: License[];
}

export interface PortfolioImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface ProjectStorySection {
  title: string;
  paragraphs: string[];
  images: PortfolioImage[];
}

export interface Project {
  /** Stable business identifier, independent of CMS document identifiers and slug. */
  id: string;
  title: string;
  slug: string;
  summary: string;
  category?: ProjectCategory;
  description?: string[];
  story?: ProjectStorySection[];
  role?: string;
  year?: string;
  featured: boolean;
  tags: string[];
  stack: string[];
  links: { liveUrl?: string; repoUrl?: string; demoUrl?: string };
  redesignComparison?: { beforeImage?: PortfolioImage; afterImage?: PortfolioImage };
  gallery: PortfolioImage[];
}

export interface PortfolioData {
  siteSettings?: SiteSettings | null;
  profile?: Profile | null;
  resume?: Resume | null;
  projects?: Project[];
}

export interface ProjectCategory {
  id: string;
  title: string;
  color: string;
}
export interface InformationSection {
  id: string;
  title: string;
  paragraphs: string[];
  links: { label: string; href: string }[];
}
export interface InformationPage {
  title: string;
  description: string;
  sections: InformationSection[];
}
export interface Favicon {
  url: string;
  mimeType: 'image/png' | 'image/svg+xml';
}
export interface SiteSettings {
  favicon?: Favicon;
  legalUpdated?: string;
  privacyEmail?: string;
  privacy?: InformationPage;
  licenses?: InformationPage;
}
