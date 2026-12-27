import type { Category, DirectoryData, LinkRecord } from '../types/database';

/**
 * Default initial dataset initialized when no saved directory exists in localStorage.
 * Contains ONLY the five verified links specified by Sarang R N.
 */
const INITIAL_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-professional',
    name: 'Professional',
    slug: 'professional',
    sort_order: 10,
    created_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'cat-development',
    name: 'Development',
    slug: 'development',
    sort_order: 20,
    created_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'cat-creative',
    name: 'Creative Websites',
    slug: 'creative-websites',
    sort_order: 30,
    created_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'cat-achievements',
    name: 'Achievements',
    slug: 'achievements',
    sort_order: 40,
    created_at: INITIAL_TIMESTAMP,
  },
];

export const DEFAULT_LINKS: LinkRecord[] = [
  {
    id: 'link-professional-portfolio',
    title: 'Professional Portfolio',
    url: 'https://sarangrn.vercel.app/',
    description: 'Primary portfolio featuring software development and machine learning work.',
    category_id: 'cat-professional',
    icon: 'globe',
    sort_order: 10,
    is_visible: true,
    is_featured: true,
    created_at: INITIAL_TIMESTAMP,
    updated_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'link-github-coded-projects',
    title: 'GitHub — Coded Projects',
    url: 'https://github.com/saranghaeyong',
    description: 'Source repositories, code experiments, and software engineering projects.',
    category_id: 'cat-development',
    icon: 'github',
    sort_order: 10,
    is_visible: true,
    is_featured: true,
    created_at: INITIAL_TIMESTAMP,
    updated_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'link-linkedin',
    title: 'LinkedIn',
    url: 'https://www.linkedin.com/in/sarang-r-n-447082326/',
    description: 'Professional profile, academic background, and direct networking.',
    category_id: 'cat-professional',
    icon: 'linkedin',
    sort_order: 20,
    is_visible: true,
    is_featured: true,
    created_at: INITIAL_TIMESTAMP,
    updated_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'link-creative-portfolio',
    title: 'Creative Portfolio',
    url: 'https://pbgm.vercel.app/',
    description: 'Creative web experiences, interface explorations, and visual builds.',
    category_id: 'cat-creative',
    icon: 'layers',
    sort_order: 10,
    is_visible: true,
    is_featured: false,
    created_at: INITIAL_TIMESTAMP,
    updated_at: INITIAL_TIMESTAMP,
  },
  {
    id: 'link-mca-certificate',
    title: 'PG Rusher — MCA Certificate',
    url: 'https://mcacertificate.vercel.app/',
    description: 'MCA certification showcase and academic credential record.',
    category_id: 'cat-achievements',
    icon: 'award',
    sort_order: 10,
    is_visible: true,
    is_featured: false,
    created_at: INITIAL_TIMESTAMP,
    updated_at: INITIAL_TIMESTAMP,
  },
];

export const STORAGE_SCHEMA_VERSION = 2;

export function createDefaultDirectory(): DirectoryData {
  return {
    version: STORAGE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    links: DEFAULT_LINKS.map((link) => ({ ...link })),
  };
}
