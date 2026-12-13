import type { Period, PortfolioImage, Project, ProjectCategory } from '../domain/models.ts';
import { portfolioCopy } from '../config/portfolio.ts';

export interface DisplayImage {
  src: string;
  alt: string;
  srcSet?: string;
  width?: number;
  height?: number;
}
export function projectChapterId(index: number): string {
  return `case-chapter-${index}`;
}
export interface ProjectCardModel {
  title: string;
  slug: string;
  summary: string;
  role?: string;
  technologies: readonly string[];
  year?: string;
  tags?: readonly string[];
  featured?: boolean;
  image?: DisplayImage;
  category?: ProjectCategory;
}

export function toDisplayImage(image: PortfolioImage): DisplayImage {
  return { src: image.url, alt: image.alt };
}

export function toProjectCard(project: Project): ProjectCardModel {
  return {
    title: project.title,
    slug: project.slug,
    summary: project.summary,
    technologies: project.stack.slice(0, 3),
    ...(project.role ? { role: project.role } : {}),
    ...(project.year ? { year: project.year } : {}),
    tags: project.tags,
    featured: project.featured,
    ...(project.category ? { category: structuredClone(project.category) } : {}),
    ...(project.gallery[0] ? { image: toDisplayImage(project.gallery[0]) } : {}),
  };
}

export function formatPartialDate(value: string): string {
  const [year, month] = value.split('-');
  const months = [
    'gen',
    'feb',
    'mar',
    'apr',
    'mag',
    'giu',
    'lug',
    'ago',
    'set',
    'ott',
    'nov',
    'dic',
  ];
  return month ? `${months[Number(month) - 1]} ${year}` : value;
}

export function formatPeriod(value: Period & { periodLabel?: string }): string {
  if (value.periodLabel) return value.periodLabel;
  const start = value.startDate ? formatPartialDate(value.startDate) : '';
  const end = value.isCurrent
    ? portfolioCopy.resume.current
    : value.endDate
      ? formatPartialDate(value.endDate)
      : '';
  if (start && end) return start === end ? start : `${start} — ${end}`;
  if (start) return start;
  if (end) return value.isCurrent ? end : `Fino a ${end}`;
  return portfolioCopy.resume.unknownPeriod;
}
